import { money } from '../../utils/money.js';
import { dmy } from './pawnUtils.js';

export const CALL_US = 'Call us';
const MAX_PAYMENTS = 12; // keeps the WhatsApp message short enough

const WORDS = {
  en: {
    ticket: 'Pawn ticket', loan: 'Loan', interest: 'Interest', perMonth: 'per month', payments: 'Payments', none: 'No payments yet.',
    interestWord: 'interest', principalWord: 'principal', older: 'Older payments are not shown.', balance: 'Balance as of',
    principal: 'Principal', due: 'Interest due', total: 'Total to pay', closed: 'This loan has been settled.',
    monthPayments: 'Payments in', monthNone: 'No payment received in this month.', monthTotal: 'Paid in this month',
  },
  bn: {
    ticket: 'বন্ধক টিকেট', loan: 'ঋণ', interest: 'সুদ', perMonth: 'মাসিক', payments: 'পেমেন্টসমূহ', none: 'এখনও কোনো পেমেন্ট নেই।',
    interestWord: 'সুদ', principalWord: 'আসল', older: 'আগের পেমেন্টগুলো এখানে দেখানো হয়নি।', balance: 'হিসাব তারিখ',
    principal: 'বাকি আসল', due: 'বাকি সুদ', total: 'মোট পরিশোধযোগ্য', closed: 'এই ঋণ পরিশোধ হয়ে গেছে।',
    monthPayments: 'যে মাসের পেমেন্ট', monthNone: 'এই মাসে কোনো পেমেন্ট পাওয়া যায়নি।', monthTotal: 'এই মাসে মোট জমা',
  },
};

// Plain-text payment history and balance for a pawn, ready to put in a WhatsApp message.
// ledger = the server's { pawn, summary, payments } for the pawn.
// month = 'YYYY-MM' lists only that month's payments; leave it empty for the full history.
// The balance is always the latest one (summary.asOf), also for an earlier month.
export function buildStatement(ledger, language, month = '') {
  const w = WORDS[language] ?? WORDS.en;
  const m = (value) => money(value, language);
  const { pawn, summary, payments } = ledger;
  // Keep each payment's number from the full history.
  const chosen = payments.map((p, i) => ({ ...p, no: i + 1 })).filter((p) => !month || p.date.startsWith(month));
  const shown = chosen.slice(-MAX_PAYMENTS);

  const lines = [
    'Polok Bahar Jewellers',
    `${w.ticket}: ${pawn.ticketNo}`,
    `${w.loan}: ${m(pawn.loanAmount)} | ${w.interest}: ${pawn.interestRate}% ${w.perMonth}`,
    '',
    month ? `${w.monthPayments} ${month.split('-').reverse().join('/')}:` : `${w.payments}:`,
  ];
  if (!shown.length) lines.push(month ? w.monthNone : w.none);
  if (chosen.length > shown.length) lines.push(w.older);
  shown.forEach((p) => lines.push(`${p.no}. ${dmy(p.date)}: ${m(p.amount)} (${w.interestWord} ${m(p.split.interestPaid)}, ${w.principalWord} ${m(p.split.principalPaid)})`));
  if (month && chosen.length) {
    const paid = chosen.reduce((sum, p) => sum + Math.round(p.amount * 100), 0) / 100;
    lines.push(`${w.monthTotal}: ${m(paid)}`);
  }
  lines.push('', `${w.balance} ${dmy(summary.asOf)}:`, `${w.principal}: ${m(summary.principalOutstanding)}`, `${w.due}: ${m(summary.unpaidInterest)}`, `${w.total}: ${m(summary.totalOutstanding)}`);
  if (pawn.status !== 'active') lines.push('', w.closed);
  return lines.join('\n');
}