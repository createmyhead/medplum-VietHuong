import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  benefitRateFromCard,
  calcBhytShare,
  formatVnd,
  lookupRateBhyt,
  splitBangKe,
  winsoftRate,
} from './index.ts';

describe('benefitRateFromCard', () => {
  it('mã đầu thẻ không có trong RateBHYT → 0 (WinSoft chặn)', () => {
    assert.equal(benefitRateFromCard(undefined, true), 0);
    assert.equal(benefitRateFromCard('ZZ9012345678901', true), 0);
  });

  it('uses WinSoft RateBHYT for DN4 = 80%', () => {
    assert.equal(lookupRateBhyt('DN4012345678901')?.rateTrue, 80);
    assert.equal(benefitRateFromCard('DN4012345678901', true), 0.8);
  });

  it('TE1 = 100% đúng tuyến', () => {
    assert.equal(benefitRateFromCard('TE1234567890123', true), 1);
  });

  it('trái tuyến không giấy = RateFalse (WinSoft)', () => {
    const row = lookupRateBhyt('DN4012345678901')!;
    assert.equal(benefitRateFromCard('DN401', false), row.rateFalse / 100);
  });
});

describe('winsoftRate (GetCardInfo)', () => {
  it('đúng tuyến tại nơi ĐKBĐ: RateTrue + SYT_TT, nhãn Đ.Tuyến', () => {
    const row = lookupRateBhyt('DN4')!;
    const r = winsoftRate({ maThe: 'DN4012345678901', maKcbbd: '75-461', maKcbbdCoSo: '75461' });
    assert.deepEqual(r, { found: true, bhytPct: row.rateTrue, sytPct: row.sytTt, nhan: 'Đ.Tuyến' });
  });
  it('khác nơi ĐKBĐ: nhãn Th.Tuyến', () => {
    assert.equal(winsoftRate({ maThe: 'DN4012345678901', maKcbbd: '01065', maKcbbdCoSo: '75461' }).nhan, 'Th.Tuyến');
  });
  it('trái tuyến có giấy chuyển viện: RateTrue, SYT 0', () => {
    const row = lookupRateBhyt('DN4')!;
    const r = winsoftRate({ maThe: 'DN4012345678901', traiTuyen: true, giayChuyenVien: true });
    assert.equal(r.bhytPct, row.rateTrue);
    assert.equal(r.sytPct, 0);
  });
  it('trái tuyến không giấy/cấp cứu: RateFalse, nhãn Tr.Tuyến', () => {
    const row = lookupRateBhyt('DN4')!;
    const r = winsoftRate({ maThe: 'DN4012345678901', traiTuyen: true });
    assert.equal(r.bhytPct, row.rateFalse);
    assert.equal(r.nhan, 'Tr.Tuyến');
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
