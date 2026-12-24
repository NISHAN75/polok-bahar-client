import { POINT_SIZE } from '../../utils/weight.js';

// Whole points -> { vori, ana, roti, point }. 120 -> { vori: 0, ana: 2, roti: 0, point: 0 }.
export function pointsToWeight(points) {
  let left = points;
  const weight = {};
  for (const [unit, size] of Object.entries(POINT_SIZE)) {
    weight[unit] = Math.floor(left / size);
    left -= weight[unit] * size;
  }
  return weight;
}

// 2026-12-30 -> 30/12/2026
export const dmy = (date) => date.split('-').reverse().join('/');

export const PAWN_STATUS = { active: 'pawnActive', settled: 'pawnSettled', returned: 'pawnReturned' };