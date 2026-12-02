import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { sha256Hex } from '../../src/app/lock';

describe('cadangan SHA-256 (untuk HP lewat Wi-Fi tanpa HTTPS)', () => {
  it('sama persis dengan SHA-256 standar Node untuk berbagai panjang', () => {
    for (const s of ['', 'abc', 'PeluangKu:123456', 'x'.repeat(55), 'y'.repeat(56), 'z'.repeat(64), 'q'.repeat(200)]) {
      const expected = createHash('sha256').update(s).digest('hex');
      expect(sha256Hex(new TextEncoder().encode(s)), `panjang ${s.length}`).toBe(expected);
    }
  });
});
