import { z } from 'zod';

const amount = z.string().trim().regex(/^\d{1,11}(\.\d{1,2})?$/, 'pawnBadAmount').refine((v) => Number(v) >= 0.01, 'pawnBadAmount').transform(Number);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'pawnBadDate');
const text = z.string().trim().max(300, 'pawnTooLong');

export const paymentSchema = z.object({ date, amount, note: text });
export const paymentEditSchema = z.object({ date, amount, reason: text });

// 1500 -> "1500.00", so a number can fill an input.
export const amountText = (value) => Number(value).toFixed(2);

// Taka with paisa: adds two amounts without floating point drift.
export const addTaka = (a, b) => Math.round((a + b) * 100) / 100;

// An edit row from the server -> readable old/new values.
export const editValue = (field, value, fmtMoney, fmtDate) => (field === 'amount' ? fmtMoney(Number(value)) : fmtDate(value));