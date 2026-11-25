import fs from 'node:fs';

const lines = fs.readFileSync(new URL('./schema/dm-RateBHYT.csv', import.meta.url), 'utf8').trim().split(/\r?\n/);
const rows = lines
  .slice(1)
  .map((l) => {
    const [rateCard, rateTrue, rateFalse] = l.split(',');
    return {
      rateCard,
      rateTrue: Number(rateTrue),
      rateFalse: Number(rateFalse),
    };
  })
  .filter((r) => r.rateCard && !Number.isNaN(r.rateTrue));

const out = new URL('../../packages/bhyt-calc/src/rate-bhyt-catalog.ts', import.meta.url);
const body = `/** Auto from WinSoft RateBHYT (Định Quán iHIS) — read-only dump 2026-11-23. */
export type RateBhytRow = { rateCard: string; rateTrue: number; rateFalse: number };

export const RATE_BHYT_CATALOG: RateBhytRow[] = ${JSON.stringify(rows, null, 2)};

/** Khớp 3 ký tự đầu mã thẻ (VD DN4…). */
export function lookupRateBhyt(maThe?: string): RateBhytRow | undefined {
  if (!maThe || maThe.trim().length < 3) return undefined;
  const key = maThe.trim().toUpperCase().slice(0, 3);
  return RATE_BHYT_CATALOG.find((r) => r.rateCard.toUpperCase() === key);
}
`;
fs.writeFileSync(out, body);
console.log('Wrote', rows.length, 'rates →', out.pathname);
