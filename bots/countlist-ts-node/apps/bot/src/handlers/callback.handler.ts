import { Telegraf, Markup, Input } from 'telegraf';
import { PrismaClient } from '@prisma/client';
import { BotContext } from '../types/context';
import { ExpenseService } from '../services/expense.service';
import { ExportService } from '../services/export.service';
import { statsNavKeyboard, mainInlineKeyboard, exportKeyboard, exportPeriodKeyboard } from '../keyboards/main.keyboard';
import { EXPORT_PERIOD_LABELS, exportRange, isExportPeriod } from '../utils/export-period';
import { escapeMarkdownV2 } from '../commands/stats.command';
import { logger } from '../utils/logger';
import { groupTimeZone, todayIn } from '../utils/group-time';
import { sendCategoryList } from '../commands/categories.command';
import { sendUserList, sendGroupList } from '../commands/admin.command';
import { formatAmount } from '@expense-tracker/shared';
import { config } from '../config';
import { UNDO_CALLBACK_RE, UNDO_WINDOW_MS } from '../utils/quick-entry';

function isAdmin(ctx: BotContext): boolean {
  return !!config.bot.adminId && ctx.dbUser?.telegramId === config.bot.adminId;
}

function getWebUrl(): string {
  return process.env.WEB_URL || '';
}

export function registerCallbackHandlers(
  bot: Telegraf<BotContext>,
  expenseService: ExpenseService,
  exportService: ExportService,
  prisma: PrismaClient,
): void {
  // ── Stats ──────────────────────────────────────────────────────
  bot.action('stats:today', async (ctx) => {
    if (!ctx.dbGroup) return;
    await ctx.answerCbQuery();
    await ctx.sendChatAction('typing');
    const msg = await expenseService.getTodayStats(ctx.dbGroup.id);
    await ctx.editMessageText(escapeMarkdownV2(msg), { parse_mode: 'MarkdownV2', ...statsNavKeyboard('today') });
  });

  bot.action('stats:week', async (ctx) => {
    if (!ctx.dbGroup) return;
    await ctx.answerCbQuery();
    await ctx.sendChatAction('typing');
    const msg = await expenseService.getWeekStats(ctx.dbGroup.id);
    await ctx.editMessageText(escapeMarkdownV2(msg), { parse_mode: 'MarkdownV2', ...statsNavKeyboard('week') });
  });

  bot.action('stats:month', async (ctx) => {
    if (!ctx.dbGroup) return;
    await ctx.answerCbQuery();
    await ctx.sendChatAction('typing');
    const msg = await expenseService.getMonthStats(ctx.dbGroup.id);
    await ctx.editMessageText(escapeMarkdownV2(msg), { parse_mode: 'MarkdownV2', ...statsNavKeyboard('month') });
  });

  bot.action('stats:categories', async (ctx) => {
    if (!ctx.dbGroup) return;
    await ctx.answerCbQuery();
    const msg = await expenseService.getTopCategories(ctx.dbGroup.id);
    await ctx.editMessageText(escapeMarkdownV2(msg), { parse_mode: 'MarkdownV2', ...mainInlineKeyboard() });
  });

  bot.action('stats:top', async (ctx) => {
    if (!ctx.dbGroup) return;
    await ctx.answerCbQuery();
    const msg = await expenseService.getTopCategories(ctx.dbGroup.id);
    await ctx.editMessageText(escapeMarkdownV2(msg), { parse_mode: 'MarkdownV2', ...mainInlineKeyboard() });
  });

  // ── Export ─────────────────────────────────────────────────────
  bot.action('export:menu', async (ctx) => {
    if (!ctx.dbGroup) return;
    await ctx.answerCbQuery();
    await ctx.editMessageText(
      escapeMarkdownV2(`📤 *Export — Ma'lumotlarni yuklash*\n\nQaysi formatda yuklamoqchisiz?`),
      { parse_mode: 'MarkdownV2', ...exportKeyboard(ctx.dbGroup.id) },
    );
  });

  // export:<format> — davr menyusi; export:<format>:<davr> — fayl. Eski tugmalar (export:csv:<groupId>,
  // export:pdf:...) ham davr menyusiga tushadi.
  bot.action(/^export:(pdf|csv|excel)(?::([A-Za-z0-9_-]{1,40}))?$/, async (ctx) => {
    if (!ctx.dbGroup) return ctx.answerCbQuery('Bu faqat guruhda ishlaydi.');
    const format = ctx.match[1] === 'csv' ? 'csv' : 'excel';
    const period = ctx.match[2];

    if (!isExportPeriod(period)) {
      await ctx.answerCbQuery();
      await ctx.editMessageText('📤 Qaysi davr uchun yuklaymiz?', exportPeriodKeyboard(format))
        .catch(() => ctx.reply('📤 Qaysi davr uchun yuklaymiz?', exportPeriodKeyboard(format)));
      return;
    }

    await ctx.answerCbQuery(`⏳ ${EXPORT_PERIOD_LABELS[period]} tayyorlanmoqda...`);
    const groupId = ctx.dbGroup.id;
    const range = exportRange(period, todayIn(groupTimeZone(ctx.dbGroup.timezone)));
    const progressMsg = await ctx.reply(`⏳ ${format.toUpperCase()} fayli tayyorlanmoqda...`);
    const dropProgress = () => ctx.telegram.deleteMessage(ctx.chat!.id, progressMsg.message_id)
      .catch((e) => logger.warn(`Progress xabari o'chmadi: ${e?.message ?? e}`));

    try {
      const buf = format === 'csv'
        ? await exportService.generateCsv(groupId, range)
        : await exportService.generateExcel(groupId, range);
      const ext = format === 'csv' ? 'csv' : 'xlsx';
      await ctx.replyWithDocument(Input.fromBuffer(buf, `xarajatlar_${range.tag}.${ext}`));
      await dropProgress();
    } catch (err) {
      logger.error('Export error:', err);
      await dropProgress();
      await ctx.reply(`❌ Export xatosi: ${err instanceof Error ? err.message : String(err)}`);
    }
  });

  // ── Categories ─────────────────────────────────────────────────
  bot.action('cat:noop', (ctx) => ctx.answerCbQuery());

  bot.action('cat:add', async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session = { step: 'cat:add' };
    await ctx.reply(
      '➕ Yangi kategoriya qo\'shish\n\n' +
      'Kategoriya nomini yuboring. Formatlar:\n' +
      '  🍕 Restoran  (emoji + nom)\n' +
      '  Restoran     (faqat nom — 📦 icon qo\'yiladi)'
    );
  });

  bot.action(/^cat:edit:(.+)$/, async (ctx) => {
    const categoryId = ctx.match[1];
    await ctx.answerCbQuery();
    ctx.session = { step: 'cat:edit', editingCategoryId: categoryId };
    await ctx.reply(
      '✏️ Kategoriyani tahrirlash\n\n' +
      'Yangi nomni yuboring. Formatlar:\n' +
      '  🍕 Restoran  (emoji + nom)\n' +
      '  Restoran     (faqat nom)'
    );
  });

  bot.action(/^cat:del:(.+)$/, async (ctx) => {
    const categoryId = ctx.match[1];
    await ctx.answerCbQuery();
    const cat = await prisma.category.findUnique({ where: { id: categoryId } });
    await ctx.reply(
      `🗑️ "${cat?.icon || ''} ${cat?.name || '?'}" kategoriyasini o\'chirishni tasdiqlaysizmi?`,
      Markup.inlineKeyboard([
        [Markup.button.callback('✅ Ha, o\'chir', `cat:delok:${categoryId}`)],
        [Markup.button.callback('❌ Bekor', 'cancel')],
      ]),
    );
  });

  bot.action(/^cat:delok:(.+)$/, async (ctx) => {
    const categoryId = ctx.match[1];
    await ctx.answerCbQuery('✅ O\'chirildi');
    await prisma.category.update({ where: { id: categoryId }, data: { deletedAt: new Date() } });
    await ctx.deleteMessage().catch(() => {});
    await ctx.reply('✅ Kategoriya o\'chirildi.');
    if (ctx.dbGroup) await sendCategoryList(ctx, prisma);
  });

  // ── Navigation ─────────────────────────────────────────────────
  bot.action('back:main', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText(
      escapeMarkdownV2(`🏠 *Bosh Menyu*\n\nQuyidagi tugmalardan foydalaning:`),
      { parse_mode: 'MarkdownV2', ...mainInlineKeyboard() },
    );
  });

  // ── Tezkor kiritish: "↩️ Bekor qilish" ────────────────────────
  bot.action(UNDO_CALLBACK_RE, async (ctx) => {
    if (!ctx.dbGroup || !ctx.dbUser) return ctx.answerCbQuery();
    const expenseId = ctx.match[1];
    try {
      const ok = await expenseService.cancelByAuthor({
        expenseId,
        userId: ctx.dbUser.id,
        groupId: ctx.dbGroup.id,
        notBefore: new Date(Date.now() - UNDO_WINDOW_MS),
      });
      if (!ok) {
        // Sababini aytamiz: boshqa odam bosgan, allaqachon bekor qilingan yoki muddati o'tgan.
        return ctx.answerCbQuery(
          "Bekor qilib bo'lmadi: faqat yozgan odam, 24 soat ichida va bir marta bekor qila oladi.",
          { show_alert: true },
        );
      }
      await ctx.answerCbQuery('Bekor qilindi');
      const old = ctx.callbackQuery.message && 'text' in ctx.callbackQuery.message
        ? ctx.callbackQuery.message.text : '';
      await ctx.editMessageText(`❌ Bekor qilindi\n\n${old}`).catch((err) =>
        logger.warn(`Bekor qilish xabarini yangilab bo'lmadi: ${err?.message ?? err}`));
    } catch (err) {
      logger.error('Expense undo error:', err);
      await ctx.answerCbQuery("❌ Bekor qilishda xato. Qayta urinib ko'ring.", { show_alert: true });
    }
  });

  bot.action('cancel', async (ctx) => {
    ctx.session = {};
    await ctx.answerCbQuery('Bekor qilindi');
    await ctx.deleteMessage().catch(() => {});
  });

  // Limit, takroriy to'lov va sozlamalar dashboard'da boshqariladi —
  // bu tugmalar avval javobsiz edi (handler yo'q edi).
  async function replyDashboard(ctx: BotContext, title: string, path: string) {
    await ctx.answerCbQuery();
    const webUrl = getWebUrl();
    if (!webUrl) {
      await ctx.reply(
        `${title}\n\n` +
        'Veb-dashboard uchun Railway BOT servisiga quyidagini qo\'shing:\n' +
        'WEB_URL = https://sizning-web-url.railway.app',
      );
      return;
    }
    await ctx.reply(
      `${title}\n\nBu bo'lim veb-dashboardda boshqariladi. ` +
      'Kirish uchun botga shaxsiy chatda /login yozing.',
      Markup.inlineKeyboard([
        [Markup.button.url('🌐 Dashboard ochish', webUrl.replace(/\/+$/, '') + path)],
        [Markup.button.callback('⬅️ Orqaga', 'back:main')],
      ]),
    );
  }

  bot.action('settings:menu', (ctx) => replyDashboard(ctx, '⚙️ Sozlamalar', '/settings'));
  bot.action('limits:view', (ctx) => replyDashboard(ctx, '💰 Limitlar', '/limits'));
  bot.action('recurring:list', (ctx) => replyDashboard(ctx, '🔄 Takroriy xarajatlar', '/recurring'));

  // ── Admin callbacks ────────────────────────────────────────────
  bot.action(/^admin:users:(\d+)$/, async (ctx) => {
    if (!isAdmin(ctx)) return ctx.answerCbQuery('❌ Ruxsat yo\'q');
    await ctx.answerCbQuery();
    await sendUserList(ctx, prisma, parseInt(ctx.match[1]));
  });

  bot.action(/^admin:groups:(\d+)$/, async (ctx) => {
    if (!isAdmin(ctx)) return ctx.answerCbQuery('❌ Ruxsat yo\'q');
    await ctx.answerCbQuery();
    await sendGroupList(ctx, prisma, parseInt(ctx.match[1]));
  });

  bot.action('admin:topusers', async (ctx) => {
    if (!isAdmin(ctx)) return ctx.answerCbQuery('❌ Ruxsat yo\'q');
    await ctx.answerCbQuery();

    const topUsers = await prisma.expense.groupBy({
      by: ['userId'],
      where: { type: 'EXPENSE', status: 'ACTIVE' },
      _sum: { amount: true },
      _count: true,
      orderBy: { _sum: { amount: 'desc' } },
      take: 10,
    });

    const userIds = topUsers.map((u) => u.userId);
    const users = await prisma.user.findMany({ where: { id: { in: userIds } } });
    const userMap = new Map(users.map((u) => [u.id, u]));

    const medals = ['🥇','🥈','🥉','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟'];
    let text = '📊 Top 10 sarflovchi (barcha guruhlar)\n\n';
    topUsers.forEach((u, i) => {
      const user = userMap.get(u.userId);
      const handle = user?.username ? `@${user.username}` : `#${user?.telegramId}`;
      text += `${medals[i]} ${user?.firstName || 'Noma\'lum'} (${handle})\n`;
      text += `   💰 ${formatAmount(Number(u._sum.amount || 0))} • ${u._count} ta\n\n`;
    });

    await ctx.reply(text);
  });
}
