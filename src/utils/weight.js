// Same maths as the server (server/src/utils/weight.js).
// 1 vori = 16 ana = 96 roti = 960 points = 11.664 g, so 1 point = 0.01215 g.
export const POINT_SIZE = { vori: 960, ana: 60, roti: 10, point: 1 };
export const MAX_POINTS = 1000 * 960;

// { vori, ana, roti, point } (numbers or text) -> whole points.
export const toPoints = (weight = {}) =>
  Object.entries(POINT_SIZE).reduce((sum, [unit, size]) => sum + (Number(weight[unit]) || 0) * size, 0);

// Exact gram text, up to 5 decimals: 2195 points -> "26.66925".
export function gramsText(points) {
  const units = points * 1215;
  const fraction = String(units % 100000).padStart(5, '0').replace(/0+$/, '').padEnd(2, '0');
  return `${Math.floor(units / 100000)}.${fraction}`;
}

export const formatGrams = (text, language) =>
  new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 5 }).format(Number(text));
