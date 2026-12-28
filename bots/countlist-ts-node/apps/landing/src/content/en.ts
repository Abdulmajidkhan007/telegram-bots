import type { Content } from './types';

export const en: Content = {
  lang: 'en',
  meta: {
    title: 'Countlist — a Telegram bot that tracks group expenses',
    description:
      'Write “50k taksi” in your group and the bot records the amount, category and date. Family budget, daily to monthly reports, limits and Excel export.',
    ogAlt: 'Countlist: an expense written in a Telegram group and the bot’s reply',
  },
  nav: { language: 'Language', theme: 'Dark or light theme', panel: 'Open dashboard' },
  hero: {
    title: 'Write the expense in your group, the bot keeps the books',
    lead: 'Just write “50k taksi”. The amount, category and date are picked out for you, and by month’s end you can see where the money went.',
    openBot: 'Open the bot',
    openPanel: 'Open dashboard',
    free: 'Free to start. No separate app to install.',
  },
  demo: {
    group: 'Family expenses',
    members: '4 members, bot is admin',
    author: 'Siz',
    inputLabel: 'Try writing an expense',
    send: 'Send',
    examples: ['6 marta 4 mingdan avtobusga', 'kecha 30k dori', '+2 mln oylik'],
    note: 'Try it: this is the bot’s own parser. It reads Uzbek and Russian and replies in Uzbek. Nothing is saved here.',
    failed: 'Not understood. Write an amount and what it was for, for example: 50k taksi',
    future: 'That date is in the future, so nothing was recorded.',
  },
  phrases: {
    title: 'It reads the way you already write',
    lead: 'No forms to fill in. Amounts and dates work in Uzbek and Russian.',
    written: 'You write',
    saved: 'The bot saves',
    expense: 'Expense',
    income: 'Income',
    rows: [
      { text: '50k taksi', note: 'Short form' },
      { text: '1,5 mln kvartira', note: 'Amount in words: 1.5 million' },
      { text: '+2 mln oylik', note: 'A leading + means income' },
      { text: 'kecha 30k non', note: '“kecha” is yesterday' },
      { text: '16.12 45k dori', note: 'An exact date' },
      { text: '16 dekabr 24 ming avtobusga', note: 'A date with the month’s name' },
      { text: '6 marta 4 mingdan avtobusga', note: 'Six rides at 4,000 each' },
      { text: '10$ kitob', note: 'Soums, dollars, euros, roubles' },
    ],
  },
  family: {
    title: 'One group and one set of books for the family',
    lead: 'Add the bot to your family group. Who spent what is visible right there.',
    points: [
      { title: 'You can see who wrote it', text: 'Every entry carries a name, so both the total and each person’s share are clear.' },
      { title: 'Fix mistakes with a button', text: 'Change the date, category or account under the entry. Its author can undo it within 24 hours.' },
      { title: 'Card and cash kept apart', text: 'Create accounts and set an opening balance. It updates after every entry.' },
      { title: 'Several purchases in one message', text: '“27000ga banan, 31000ga non” becomes two separate entries.' },
    ],
  },
  reports: {
    title: 'Know the total before the month is over',
    lead: 'The bot has /today, /week and /month. The dashboard in your browser has the detail.',
    points: [
      { title: 'Day, week, month', text: 'Today’s entries, the week day by day, and the month by category with income included.' },
      { title: 'Limits', text: 'Set a monthly limit per category in the dashboard and watch how much is left.' },
      { title: 'Excel and CSV', text: 'Download this month, last month, this year or everything from the bot. The dashboard adds PDF.' },
      { title: 'Daily reminder', text: 'At the hour you choose, the bot asks whether you have written down today’s expenses.' },
    ],
    chartTitle: 'December by category',
    sample: 'Sample data',
    limit: 'limit',
    bars: [
      { icon: '🍕', name: 'Food', amount: 2_400_000, limit: 3_000_000 },
      { icon: '🏠', name: 'Home', amount: 1_500_000 },
      { icon: '🚗', name: 'Transport', amount: 680_000, limit: 600_000 },
      { icon: '💊', name: 'Health', amount: 310_000 },
    ],
  },
  steps: {
    title: 'Three steps to your first entry',
    items: [
      { title: 'Create a group', text: 'With your family or just for yourself. An existing group works too.' },
      { title: 'Add the bot and make it admin', text: 'Without admin rights the bot cannot see messages in the group.' },
      { title: 'Write your first expense', text: 'Send “50k taksi”. Once the bot replies, you are set.' },
    ],
  },
  faq: {
    title: 'Common questions',
    items: [
      { q: 'Is it paid?', a: 'It is free to start. Text entries, reports and export cost nothing.' },
      { q: 'Which languages does the bot speak?', a: 'It understands amounts and dates in Uzbek and Russian. Its replies and menus are in Uzbek for now.' },
      { q: 'Can I use it alone?', a: 'Yes. Entries live in a group, so create one with just you and the bot.' },
      { q: 'Who can see my entries?', a: 'Members of your group. You sign in to the dashboard with Telegram, and it shows only the groups you belong to.' },
      { q: 'How do I open the dashboard?', a: 'Send /login to the bot in a private chat. It replies with a link that works for 10 minutes, no password needed.' },
      { q: 'Can I add yesterday’s expense?', a: 'Yes: “kecha 30k non”, “3 kun oldin 20k taksi” or “16.12 45k dori”. Future dates are not accepted.' },
    ],
  },
  final: { title: 'Start with today’s expenses', text: 'Add the bot to a group and write the first amount.' },
  footer: { madeBy: 'Countlist, a NafiSoft project', site: 'nafisoft.uz' },
};
