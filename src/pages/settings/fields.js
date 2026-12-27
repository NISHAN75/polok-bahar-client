import { z } from 'zod';

const MOBILE = /^\+?[0-9০-৯][0-9০-৯ ()-]{5,29}$/;
const text = z.string().trim();
const optional = (test, message) => text.refine((v) => !v || test.test(v), message);
const required = text.min(1, 'setRequired');

// name, label, type, extra (maxLength, options) and the check for it. The server checks again.
export const SECTIONS = {
  general: [
    ['shopNameEn', 'setShopEn', 'text', { maxLength: 120 }, required],
    ['shopNameBn', 'setShopBn', 'text', { maxLength: 120 }, required],
    ['mobile', 'setMobile', 'text', { maxLength: 30 }, optional(MOBILE, 'setBadMobile')],
    ['email', 'setEmail', 'email', { maxLength: 254 }, optional(/^\S+@\S+\.\S+$/, 'setBadEmail')],
    ['website', 'setWebsite', 'text', { maxLength: 200, placeholder: 'https://' }, optional(/^https?:\/\/[^\s]+\.[^\s]+$/, 'setBadWebsite')],
    ['address', 'setAddress', 'textarea', { maxLength: 300 }, text],
    ['description', 'setDescription', 'textarea', { maxLength: 500 }, text],
  ],
  invoice: [
    ['prefix', 'setPrefix', 'text', { maxLength: 6 }, text.regex(/^[A-Z0-9]{1,6}$/, 'setBadPrefix')],
    ['yearStyle', 'setYearStyle', 'select', { options: [['long', '2026'], ['short', '26']] }, text],
    ['digits', 'setDigits', 'number', { min: 4, max: 8 }, z.coerce.number().int('setBadNumber').min(4, 'setBadNumber').max(8, 'setBadNumber')],
    ['paperSize', 'setPaper', 'select', { options: [['a4', 'A4'], ['thermal', '80mm']] }, text],
    ['footerEn', 'setFooterEn', 'textarea', { maxLength: 300 }, text],
    ['footerBn', 'setFooterBn', 'textarea', { maxLength: 300 }, text],
    ['showLogo', 'setShowLogo', 'checkbox', {}, z.boolean()],
    ['showAddress', 'setShowAddress', 'checkbox', {}, z.boolean()],
    ['showPhone', 'setShowPhone', 'checkbox', {}, z.boolean()],
    ['showCustomer', 'setShowCustomer', 'checkbox', {}, z.boolean()],
  ],
  regional: [
    ['defaultLanguage', 'setLanguage', 'select', { options: [['en', 'English'], ['bn', 'বাংলা']] }, text],
    ['dateFormat', 'setDateFormat', 'select', { options: [['DD/MM/YYYY', 'DD/MM/YYYY'], ['DD-MM-YYYY', 'DD-MM-YYYY'], ['YYYY-MM-DD', 'YYYY-MM-DD']] }, text],
  ],
  display: [['showGrams', 'setShowGrams', 'checkbox', {}, z.boolean()]],
  inventory: [
    ['lowStockEnabled', 'setLowStockOn', 'checkbox', {}, z.boolean()],
    ['lowStockThreshold', 'setThreshold', 'number', { min: 0, max: 10000 }, z.coerce.number().int('setBadNumber').min(0, 'setBadNumber').max(10000, 'setBadNumber')],
    ['showBreakdown', 'setShowBreakdown', 'checkbox', {}, z.boolean()],
  ],
};
