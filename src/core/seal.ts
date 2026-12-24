import { sha256 as digest } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { nextSum, predictNext, type Turn } from './live.ts';
import { type Sum, sumText } from './types.ts';
export const sha256 = (text: string) => bytesToHex(digest(new TextEncoder().encode(text)));
export const sealOf = (sum: Sum, prediction: string, salt: string) =>
  sha256([sumText(sum), prediction, salt].join('|'));
// No playable turn exists until the synchronous seal is complete.
export function deal(turns: readonly Turn[], salt: string, skipped: readonly Sum[] = []) {
  const sum = nextSum(turns, skipped);
  if (!sum) throw new RangeError('No sums left');
  const prediction = predictNext(turns, sum);
  const seal = prediction ? sealOf(sum, prediction, salt) : null;
  return Object.freeze({ sum, prediction, salt, seal });
}
