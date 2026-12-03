import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lookupRateBhyt } from './index.ts';
import { luongCoSo, nguong15, reconcileHoSo, summarize } from './reconcile130.ts';

// Lấy 1 mã đầu thẻ có thật trong bảng RateBHYT (mức 80%) để test không phụ thuộc dữ liệu cụ thể
const the80 = ['GD4', 'HC4', 'DN4', 'HN4'].find((k) => lookupRateBhyt(`${k}7575000000001`)?.rateTrue === 80) || 'GD4';

const hs = (over: { muc?: number; bhtt?: number; bh?: number; bv?: number; ngay?: string } = {}) => {
  const bh = over.bh ?? 1_000_000;
  const bv = over.bv ?? bh;
  const muc = over.muc ?? 80;
  const bhtt = over.bhtt ?? (bh * muc) / 100;
  return {
    XML1: [{ MA_LK: 'LK1', MA_THE_BHYT: `${the80}7575000000001`, MA_DOITUONG_KCB: '1.1', NGAY_RA: over.ngay ?? '202612011000', T_TONGCHI_BV: bv, T_TONGCHI_BH: bh, T_BHTT: bhtt, T_BNCCT: bh - bhtt, T_BNTT: bv - bh }],
    XML3: [{ MA_LK: 'LK1', STT: 1, MA_DICH_VU: 'DV1', TEN_DICH_VU: 'Khám', THANH_TIEN_BV: bv, THANH_TIEN_BH: bh, MUC_HUONG: muc, T_BHTT: bhtt, T_BNCCT: bh - bhtt, T_BNTT: bv - bh }],
  };
};

describe('ngưỡng 15% lương cơ sở', () => {
  it('theo ngày', () => {
    assert.equal(luongCoSo('20260630'), 2_340_000);
    assert.equal(luongCoSo('202607010800'), 2_530_000);
    assert.equal(nguong15('20261201'), 379_500);
    assert.equal(nguong15('20250101'), 351_000);
  });
});

describe('reconcileHoSo', () => {
  it('khớp khi WinSoft tính đúng quy tắc', () => {
    const r = reconcileHoSo('LK1', hs());
    assert.equal(r.status, 'khop', JSON.stringify(r));
    assert.equal(r.mucHuong.his, 80);
  });
  it('dưới ngưỡng 15% → 100%', () => {
    const r = reconcileHoSo('LK1', hs({ bh: 300_000, muc: 100 }));
    assert.equal(r.mucHuong.his, 100);
    assert.equal(r.status, 'khop');
  });
  it('ngưỡng cũ trước 01/7/2026: 360.000 ≥ 351.000 → mức thẻ', () => {
    const r = reconcileHoSo('LK1', hs({ bh: 360_000, muc: 100, ngay: '202606151000' }));
    assert.equal(r.mucHuong.his, 80);
    assert.equal(r.status, 'lech');
    assert.ok(r.reasons.some((x) => x.includes('Mức hưởng')));
  });
  it('lệch tiền dòng > 1đ', () => {
    const r = reconcileHoSo('LK1', hs({ bhtt: 790_000 }));
    assert.equal(r.status, 'lech');
    assert.ok(r.lines.some((d) => d.field === 'T_BHTT' && !d.rounding));
  });
  it('lệch làm tròn ≤ 1đ', () => {
    const r = reconcileHoSo('LK1', hs({ bh: 1_000_001, bhtt: 800_000 }));
    assert.equal(r.status, 'lam-tron', JSON.stringify(r.lines));
  });
  it('tổng hợp', () => {
    const s = summarize([reconcileHoSo('a', hs()), reconcileHoSo('b', hs({ bhtt: 1 }))]);
    assert.equal(s.tong, 2);
    assert.equal(s.khop, 1);
    assert.equal(s.lech, 1);
    assert.ok(s.truongLech['XML3.T_BHTT'] >= 1);
  });
});
