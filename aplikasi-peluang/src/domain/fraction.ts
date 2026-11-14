/**
 * Pecahan eksak (api.md §1.1). Semua peluang disimpan sebagai Fraction
 * agar tidak ada galat desimal. Desimal hanya untuk tampilan.
 */
function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export class Fraction {
  readonly num: number;
  readonly den: number;

  constructor(numerator: number, denominator: number) {
    if (!Number.isInteger(numerator) || !Number.isInteger(denominator)) {
      throw new Error('Pembilang dan penyebut harus bilangan bulat');
    }
    if (denominator === 0) throw new Error('Penyebut tidak boleh 0');
    const sign = denominator < 0 ? -1 : 1;
    this.num = numerator * sign;
    this.den = denominator * sign;
  }

  simplify(): Fraction {
    const g = gcd(this.num, this.den);
    return new Fraction(this.num / g, this.den / g);
  }

  isSimplest(): boolean {
    return gcd(this.num, this.den) === 1;
  }

  /** Sama berdasarkan nilai: 6/10 equals 3/5 → true */
  equals(other: Fraction): boolean {
    return this.num * other.den === other.num * this.den;
  }

  compare(other: Fraction): number {
    return this.num * other.den - other.num * this.den;
  }

  multiply(other: Fraction): Fraction {
    return new Fraction(this.num * other.num, this.den * other.den);
  }

  toDecimal(digits = 3): number {
    const f = 10 ** digits;
    return Math.round((this.num / this.den) * f) / f;
  }

  toPercent(digits = 1): number {
    const f = 10 ** digits;
    return Math.round((this.num / this.den) * 100 * f) / f;
  }

  toString(): string {
    return `${this.num}/${this.den}`;
  }

  /**
   * Menerima "6/10", "0,6", "0.6", "60%", "60,5%", "3".
   * Mengembalikan null jika format tidak dikenali atau penyebut 0.
   */
  static parse(input: string): Fraction | null {
    const s = input.trim().replace(/\s+/g, '');
    if (!s) return null;

    const frac = /^(-?\d+)\/(-?\d+)$/.exec(s);
    if (frac) {
      const d = Number(frac[2]);
      if (d === 0) return null;
      return new Fraction(Number(frac[1]), d);
    }

    const pct = /^(-?\d+(?:[.,]\d+)?)%$/.exec(s);
    if (pct) {
      const dec = Fraction.fromDecimalString(pct[1]!);
      return dec ? new Fraction(dec.num, dec.den * 100) : null;
    }

    return Fraction.fromDecimalString(s);
  }

  /** "0,6" atau "0.6" → 6/10 (eksak, tanpa pembulatan biner) */
  static fromDecimalString(s: string): Fraction | null {
    const m = /^(-?)(\d+)(?:[.,](\d+))?$/.exec(s);
    if (!m) return null;
    const frac = m[3] ?? '';
    const den = 10 ** frac.length;
    const num = Number(m[2] + frac) * (m[1] === '-' ? -1 : 1);
    return new Fraction(num, den);
  }
}

/** Format desimal Indonesia: 0.375 → "0,375" */
export function formatDecimal(x: number, digits = 3): string {
  const f = 10 ** digits;
  return String(Math.round(x * f) / f).replace('.', ',');
}
