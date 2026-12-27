import { z } from 'zod';
import { MAX_POINTS, toPoints } from '../../utils/weight.js';

// Same limits as the server: vori 0-1000, ana 0-15, roti 0-5, point 0-9.
const part = (max) => z.string().trim().regex(/^\d{0,4}$/, 'pawnBadNumber')
  .transform((v) => (v === '' ? 0 : Number(v))).pipe(z.number().max(max, 'pawnBadNumber'));
const text = (max) => z.string().trim().max(max, 'pawnTooLong');

export const PURITY_OPTIONS = ['24K', '22K', '21K', '18K'];

const item = z.object({
  _id: z.string().optional(), // set for an item that is already saved
  uid: z.string(), // local id, links a row to its chosen image file
  name: z.string().trim().min(1, 'pawnNeedItemName').max(120, 'pawnTooLong'),
  description: text(500),
  metal: z.enum(['gold', 'silver']),
  purity: z.enum(['', ...PURITY_OPTIONS]),
  vori: part(1000), ana: part(15), roti: part(5), point: part(9),
}).refine((v) => toPoints(v) > 0 && toPoints(v) <= MAX_POINTS, { path: ['vori'], message: 'pawnNeedWeight' });

export const pawnSchema = z.object({
  pawnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'pawnBadDate'),
  loanAmount: z.string().trim().regex(/^\d{1,11}(\.\d{1,2})?$/, 'pawnBadLoan').refine((v) => Number(v) >= 1, 'pawnBadLoan').transform(Number),
  interestRate: z.string().trim().regex(/^\d{1,3}(\.\d{1,2})?$/, 'pawnBadRate').refine((v) => Number(v) <= 100, 'pawnBadRate').transform(Number),
  notes: text(500),
  items: z.array(item).min(1, 'pawnNeedItem').max(20, 'pawnTooManyItems'),
});

export const newPawnItem = () => ({ uid: crypto.randomUUID(), name: '', description: '', metal: 'gold', purity: '22K', vori: '', ana: '', roti: '', point: '' });

// Today in Bangladesh, as YYYY-MM-DD.
export const todayDhaka = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());

// Form values -> what the server expects.
export const toApiPawn = (customerId, values) => ({
  customerId,
  pawnDate: values.pawnDate,
  loanAmount: values.loanAmount,
  interestRate: values.interestRate,
  notes: values.notes,
  items: values.items.map(({ _id, name, description, metal, purity, vori, ana, roti, point }) => ({ ...(_id && { _id }), name, description, metal, purity, weight: { vori, ana, roti, point } })),
});