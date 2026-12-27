// What each report shows: [key, kind]. The same list drives the table, the CSV and the print page.
export const REPORTS = {
  daily: [['period', 'date'], ['invoices', 'number'], ['items', 'number'], ['weight', 'weight'], ['silverWeight', 'weight'], ['amount', 'money']],
  monthly: [['period', 'month'], ['invoices', 'number'], ['items', 'number'], ['weight', 'weight'], ['silverWeight', 'weight'], ['amount', 'money']],
  products: [['name', 'name'], ['sku', 'text'], ['category', 'name'], ['metal', 'metal'], ['purity', 'text'], ['pieces', 'number'], ['weight', 'weight'], ['amount', 'money']],
  categories: [['category', 'name'], ['metal', 'metal'], ['pieces', 'number'], ['weight', 'weight'], ['amount', 'money']],
  purities: [['metal', 'metal'], ['purity', 'text'], ['pieces', 'number'], ['weight', 'weight'], ['goldValue', 'money'], ['amount', 'money']],
  cancelled: [['invoiceNo', 'invoice'], ['customer', 'text'], ['createdAt', 'time'], ['cancelledAt', 'time'], ['reason', 'text'], ['amount', 'money']],
};
