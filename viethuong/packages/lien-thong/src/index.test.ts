import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  gatewayConfigFromEnv,
  isDuocQgMapped,
  mapMaDuocQg,
  registerDuocQgMap,
  reprocessSyncPayload,
  stubSubmitChuyenTuyen,
  stubSubmitDonThuocQg,
  stubSubmitDuocQg,
  stubSubmitNghiBhxh,
  stubSubmitSkbmte,
} from './index.ts';

describe('don-thuoc-qg', () => {
  it('returns remote mã đơn', () => {
    const r = stubSubmitDonThuocQg({
      maCskcb: '75440',
      hoTen: 'Nguyen A',
      ngayKe: '2026-11-22',
      tenBacSi: 'BS Test',
      lines: [{ tenThuoc: 'Paracetamol', soLuong: 10 }],
    });
    assert.equal(r.ok, true);
    assert.match(r.remoteId, /^DTQG-/);
  });

  it('rejects empty toa', () => {
    const r = stubSubmitDonThuocQg({
      maCskcb: '75440',
      hoTen: 'A',
      ngayKe: '2026-11-22',
      lines: [],
    });
    assert.equal(r.ok, false);
  });
});

describe('duoc-qg', () => {
  it('maps known codes', () => {
    assert.equal(mapMaDuocQg('PARACETAMOL-500MG-FAKE'), 'DQG-PARA-500');
    assert.equal(isDuocQgMapped('PARACETAMOL-500MG-FAKE'), true);
  });

  it('runtime register overrides', () => {
    registerDuocQgMap('CUSTOM-MED', 'DQG-CUSTOM-1');
    assert.equal(mapMaDuocQg('CUSTOM-MED'), 'DQG-CUSTOM-1');
  });

  it('submits phiếu nhập', () => {
    const r = stubSubmitDuocQg({
      maCskcb: '75440',
      loai: 'nhap',
      soPhieu: 'NK-1',
      ngay: '2026-11-22',
      lines: [{ medicationCode: 'PARACETAMOL-500MG-FAKE', qty: 100 }],
    });
    assert.equal(r.ok, true);
    assert.match(r.remoteId, /^DQG-NHAP-/);
  });
});

describe('skbmte / nghi / chuyen', () => {
  it('skbmte stub', () => {
    const r = stubSubmitSkbmte({
      maCskcb: '75440',
      hoTen: 'B',
      loai: 'skss',
      ngay: '2026-11-22',
    });
    assert.equal(r.ok, true);
  });

  it('nghi bhxh signs', () => {
    const r = stubSubmitNghiBhxh({
      maCskcb: '75440',
      hoTen: 'C',
      soNgay: 3,
      tuNgay: '2026-11-22',
      denNgay: '2026-11-24',
      tenBacSi: 'BS',
    });
    assert.equal(r.ok, true);
    assert.ok(r.kySo.signature.startsWith('STUB-SIG-'));
  });

  it('chuyen tuyen', () => {
    const r = stubSubmitChuyenTuyen({
      maCskcb: '75440',
      hoTen: 'D',
      maNoiDen: '79001',
      lyDo: 'CK',
    });
    assert.equal(r.ok, true);
    assert.match(r.xml, /GIAY_CHUYEN_TUYEN/);
  });
});

describe('reprocess + config', () => {
  it('retries from stored input', () => {
    const input = {
      maCskcb: '75440',
      loai: 'xuat' as const,
      soPhieu: 'XK-1',
      ngay: '2026-11-22',
      lines: [{ medicationCode: 'PARACETAMOL', qty: 1 }],
    };
    const r = reprocessSyncPayload('duoc-qg', { input });
    assert.equal(r.ok, true);
  });

  it('gateway defaults stub', () => {
    assert.equal(gatewayConfigFromEnv({}).mode, 'stub');
  });
});
