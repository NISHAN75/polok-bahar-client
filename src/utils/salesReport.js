// Pure helpers for the sales reports. Dates are 'YYYY-MM-DD' Bangladesh days.
const shift = (day, days) => new Date(Date.parse(day) + days * 86400000).toISOString().slice(0, 10);

export const PRESETS = ['today', 'yesterday', 'week', 'month', 'lastMonth', 'year', 'custom'];

export function presetRange(preset, today) {
  const first = `${today.slice(0, 7)}-01`;
  if (preset === 'yesterday') return { from: shift(today, -1), to: shift(today, -1) };
  // The week starts on Saturday, as in Bangladesh.
  if (preset === 'week') return { from: shift(today, -((new Date(today).getUTCDay() + 1) % 7)), to: today };
  if (preset === 'month') return { from: first, to: today };
  if (preset === 'lastMonth') return { from: `${shift(first, -1).slice(0, 7)}-01`, to: shift(first, -1) };
  if (preset === 'year') return { from: `${today.slice(0, 4)}-01-01`, to: today };
  return { from: today, to: today };
}

// A text that starts like a formula is prefixed, so a spreadsheet does not run it.
export function toCsv(lines) {
  const cell = (value) => {
    let text = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  return `\uFEFF${lines.map((line) => line.map(cell).join(',')).join('\r\n')}`;
}

export function downloadCsv(name, lines) {
  const url = URL.createObjectURL(new Blob([toCsv(lines)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
