export const money = (value, language) => (value == null ? '—' : `৳${new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`);
// Adds server prices in whole paisa. The server still calculates the invoice itself.
export const total = (items) => items.reduce((sum, item) => sum + Math.round((item.sellingPrice ?? 0) * 100), 0) / 100;
