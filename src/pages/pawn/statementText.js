import { money } from '../../utils/money.js';
import { dmy } from './pawnUtils.js';

const MAX_PAYMENTS = 12; // keeps the WhatsApp message short enough

const WORDS = {
  en: {
    ticket: 'Pawn ticket', loan: 'Loan', interest: 'Interest', perMonth: 'per month', payments: 'Payments', none: 'No payments yet.',
    interestWord: 'interest', principalWord: 'principal', older: 'Older payments are not shown.', balance: 'Balance as of',
    principal: 'Principal', due: 'Interest due', total: 'Total to pay', closed: 'This loan has been settled.',
  },
  bn: {
    ticket: 'বন্ধক টিকেট', loan: 'ঋণ', interest: 'সুদ', perMonth: 'মাসিক', payments: 'পেমেন্টসমূহ', none: 'এখনও কোনো পেমেন্ট নেই।',
    interestWord: 'সুদ', principalWord: 'আসল', older: 'আগের পেমেন্টগুলো এখানে দেখানো হয়নি।', balance: 'হিসাব তারিখ',
    principal: 'বাকি আসল', due: 'বাকি সুদ', total: 'মোট পরিশোধযোগ্য', closed: 'এই ঋণ পরিশোধ হয়ে গেছে।',
  },
};

// Plain-text payment history and balance for a pawn, ready to put in a WhatsApp message.
// ledger = the server's { pawn, summary, payments } for the pawn.
export function buildStatement(ledger, language) {
  const w = WORDS[language] ?? WORDS.en;
  const m = (value) => money(value, language);
  const { pawn, summary, payments } = ledger;
  const shown = payments.slice(-MAX_PAYMENTS);
  const offset = payments.length - shown.length;

  const lines = [
    'Polok Bahar Jewellers',
    `${w.ticket}: ${pawn.ticketNo}`,
    `${w.loan}: ${m(pawn.loanAmount)} | ${w.interest}: ${pawn.interestRate}% ${w.perMonth}`,
    '',
    `${w.payments}:`,
  ];
  if (!shown.length) lines.push(w.none);
  if (offset > 0) lines.push(w.older);
  shown.forEach((p, i) => lines.push(`${offset + i + 1}. ${dmy(p.date)}: ${m(p.amount)} (${w.interestWord} ${m(p.split.interestPaid)}, ${w.principalWord} ${m(p.split.principalPaid)})`));
  lines.push('', `${w.balance} ${dmy(summary.asOf)}:`, `${w.principal}: ${m(summary.principalOutstanding)}`, `${w.due}: ${m(summary.unpaidInterest)}`, `${w.total}: ${m(summary.totalOutstanding)}`);
  if (pawn.status !== 'active') lines.push('', w.closed);
  return lines.join('\n');
}