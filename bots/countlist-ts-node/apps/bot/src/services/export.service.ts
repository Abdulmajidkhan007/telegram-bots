import { PrismaClient, TransactionType } from '@prisma/client';

function typeLabel(type: TransactionType): string {
  return type === 'INCOME' ? 'Daromad' : 'Xarajat';
}

export class ExportService {
  constructor(private prisma: PrismaClient) {}

  private async getExpenses(groupId: string, range?: { from: Date | null; to: Date | null }) {
    const date = range && (range.from || range.to)
      ? { ...(range.from ? { gte: range.from } : {}), ...(range.to ? { lt: range.to } : {}) }
      : undefined;
    return this.prisma.expense.findMany({
      // Daromad ham eksportga tushadi — "Turi" ustuni ajratadi.
      where: { groupId, status: 'ACTIVE', ...(date ? { date } : {}) },
      include: { category: true, user: true, account: true },
      orderBy: { date: 'desc' },
      take: 5000,
    });
  }

  async generateCsv(groupId: string, range?: { from: Date | null; to: Date | null }): Promise<Buffer> {
    const expenses = await this.getExpenses(groupId, range);
    const lines = ['Sana,Turi,Miqdor,Valyuta,Tavsif,Kategoriya,Hisob,Foydalanuvchi'];

    for (const e of expenses) {
      const date = new Date(e.date).toISOString().split('T')[0];
      const desc = `"${e.description.replace(/"/g, '""')}"`;
      const cat = `"${(e.category?.name ?? 'Boshqa').replace(/"/g, '""')}"`;
      const user = `"${e.user.firstName.replace(/"/g, '""')}"`;
      const acc = `"${(e.account?.name ?? '').replace(/"/g, '""')}"`;
      lines.push(`${date},${typeLabel(e.type)},${Number(e.amount)},${e.currency},${desc},${cat},${acc},${user}`);
    }

    return Buffer.from('﻿' + lines.join('\n'), 'utf-8');
  }

  async generateExcel(groupId: string, range?: { from: Date | null; to: Date | null }): Promise<Buffer> {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ExcelJS = require('exceljs');
    const expenses = await this.getExpenses(groupId, range);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Expense Tracker Bot';
    const sheet = workbook.addWorksheet('Xarajatlar');

    sheet.columns = [
      { header: 'Sana', key: 'date', width: 14 },
      { header: 'Turi', key: 'type', width: 10 },
      { header: 'Miqdor', key: 'amount', width: 16, style: { numFmt: '#,##0' } },
      { header: 'Valyuta', key: 'currency', width: 10 },
      { header: 'Tavsif', key: 'description', width: 35 },
      { header: 'Kategoriya', key: 'category', width: 20 },
      { header: 'Hisob', key: 'account', width: 16 },
      { header: 'Foydalanuvchi', key: 'user', width: 20 },
    ];

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' },
    };

    for (const e of expenses) {
      sheet.addRow({
        date: new Date(e.date).toLocaleDateString('ru-RU'),
        type: typeLabel(e.type),
        amount: Number(e.amount),
        currency: e.currency,
        description: e.description,
        category: e.category?.name ?? 'Boshqa',
        account: e.account?.name ?? '',
        user: e.user.firstName,
      });
    }

    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: 8 } };

    const buf = await workbook.xlsx.writeBuffer();
    return Buffer.from(buf);
  }
}
