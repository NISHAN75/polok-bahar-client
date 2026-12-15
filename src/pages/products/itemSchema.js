import { z } from 'zod';
import { MAX_POINTS, toPoints } from '../../utils/weight.js';

const part = (max) => z.string().trim().regex(/^\d{0,4}$/, 'pBadNumber')
  .transform((v) => (v === '' ? 0 : Number(v))).pipe(z.number().max(max, 'pBadNumber'));

// One piece of jewellery. Limits are the same as the server: vori 0-1000, ana 0-15, roti 0-5, point 0-9.
export const itemRow = z.object({
  purity: z.enum(['', '24K', '22K', '21K', '18K']),
  vori: part(1000), ana: part(15), roti: part(5), point: part(9),
  barcode: z.string().trim().refine((v) => v === '' || /^[A-Za-z0-9-]{4,40}$/.test(v), 'pBadBarcode'),
}).refine((v) => toPoints(v) > 0 && toPoints(v) <= MAX_POINTS, { path: ['vori'], message: 'iNeedWeight' });

export const itemList = z.array(itemRow).min(1, 'iNeedPiece').max(50, 'iTooMany');

export const noDuplicateBarcodes = (items) => {
  const codes = items.map((i) => i.barcode).filter(Boolean);
  return new Set(codes).size === codes.length;
};

export const blankItem = { purity: '', vori: '', ana: '', roti: '', point: '', barcode: '' };

// Form rows -> what the server expects.
export const toApiItems = (rows) => rows.map((r) => ({
  ...(r.purity && { purity: r.purity }),
  net: { vori: r.vori, ana: r.ana, roti: r.roti, point: r.point },
  barcode: r.barcode,
}));
