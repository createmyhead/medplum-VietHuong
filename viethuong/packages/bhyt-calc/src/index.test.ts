import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  benefitRateFromCard,
  calcBhytShare,
  formatVnd,
  lookupRateBhyt,
  splitBangKe,
} from './index.ts';

describe('benefitRateFromCard', () => {
  it('defaults dung tuyen 80%', () => {
    assert.equal(benefitRateFromCard(undefined, true), 0.8);
  });

  it('uses WinSoft RateBHYT for DN4 = 80%', () => {
    assert.equal(lookupRateBhyt('DN4012345678901')?.rateTrue, 80);
    assert.equal(benefitRateFromCard('DN4012345678901', true), 0.8);
  });

  it('TE1 = 100% đúng tuyến', () => {
    assert.equal(benefitRateFromCard('TE1234567890123', true), 1);
  });

  it('trai tuyen lower when RateFalse=0', () => {
    assert.ok(benefitRateFromCard('DN401', false) < benefitRateFromCard('DN401', true));
  });
});

describe('calcBhytShare', () => {
  it('splits amounts', () => {
    const r = calcBhytShare({ totalAmount: 100000, benefitRate: 0.8, patientCopayRate: 0 });
    assert.equal(r.bhytPaid, 80000);
    assert.equal(r.patientSelfPay, 20000);
    assert.equal(r.patientCopay, 0);
  });
});

describe('splitBangKe', () => {
  it('separates out-of-catalog as self-pay', () => {
    const r = splitBangKe({
      maThe: 'DN4012345678901',
      dungTuyen: true,
      lines: [
        { code: 'A', name: 'Trong DM', amount: 100000, inCatalog: true },
        { code: 'B', name: 'Ngoài DM', amount: 20000, inCatalog: false },
      ],
    });
    assert.equal(r.catalogTotal, 100000);
    assert.equal(r.outOfCatalog, 20000);
    assert.equal(r.bhytPaid, 80000);
    assert.equal(r.patientSelfPay, 20000 + 20000);
    assert.equal(r.lines[1].bhytPaid, 0);
  });
});

describe('formatVnd', () => {
  it('formats', () => {
    assert.match(formatVnd(38500), /38\.500/);
  });
});
