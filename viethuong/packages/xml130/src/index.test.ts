import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildXml130,
  summarizeBhytReport,
  validateXml130Input,
  ymd,
  type Xml130Input,
} from './index.ts';

const base = (): Xml130Input => ({
  maLk: '75440-20261122-ABC',
  maCskcb: '75440',
  ngayVao: '2026-11-22T08:00:00Z',
  ngayRa: '2026-11-22T10:00:00Z',
  maBenh: 'J06.9',
  tenBenh: 'Nhiễm trùng hô hấp trên',
  patient: {
    hoTen: 'Nguyen Van A',
    ngaySinh: '1990-01-15',
    gioiTinh: '1',
    maThe: 'DN4012345678901',
    maDkbd: '75440',
  },
  chiPhi: [
    { maDichVu: 'K01', tenDichVu: 'Công khám', soLuong: 1, donGia: 38500, thanhTien: 38500, loai: 'kham' },
    { maDichVu: 'PARA', tenDichVu: 'Paracetamol', soLuong: 10, donGia: 500, thanhTien: 5000, loai: 'thuoc' },
  ],
  cls: [{ maChiSo: 'WBC', giaTri: '6.5', donVi: '10^9/L' }],
  dienBien: 'Ổn',
  t_tongchi: 43500,
  t_bhtt: 34800,
  t_bncct: 0,
  t_bntt: 8700,
});

describe('ymd', () => {
  it('formats ISO to compact', () => {
    assert.equal(ymd('2026-11-22T08:30:00Z').slice(0, 8), '20261122');
  });
});

describe('validateXml130Input', () => {
  it('errors on missing required', () => {
    const issues = validateXml130Input({
      maLk: '',
      maCskcb: '',
      patient: { hoTen: '', maThe: '' },
      chiPhi: [],
    });
    assert.ok(issues.some((i) => i.level === 'error' && i.path === 'MA_LK'));
    assert.ok(issues.some((i) => i.level === 'error' && i.path === 'MA_THE'));
  });

  it('warns on ICD / totals', () => {
    const issues = validateXml130Input({
      ...base(),
      maBenh: 'BAD',
      t_tongchi: 99999,
    });
    assert.ok(issues.some((i) => i.path === 'MA_BENH'));
    assert.ok(issues.some((i) => i.path === 'T_TONGCHI'));
  });
});

describe('buildXml130', () => {
  it('builds XML1–5 by default', () => {
    const r = buildXml130(base());
    assert.deepEqual(
      r.files.map((f) => f.table),
      ['XML1', 'XML2', 'XML3', 'XML4', 'XML5']
    );
    assert.match(r.combinedXml, /TONG_HOP/);
    assert.match(r.files.find((f) => f.table === 'XML1')!.xml, /MA_BENH_CHINH/);
    assert.match(r.files.find((f) => f.table === 'XML1')!.xml, /MA_THE_BHYT/);
    assert.match(r.files.find((f) => f.table === 'XML2')!.xml, /Paracetamol/);
    assert.match(r.files.find((f) => f.table === 'XML2')!.xml, /THANH_TIEN_BH/);
    assert.match(r.files.find((f) => f.table === 'XML4')!.xml, /DON_VI_DO/);
    assert.match(r.files.find((f) => f.table === 'XML5')!.xml, /DIEN_BIEN_LS/);
  });

  it('includes check-in and optional tables when requested', () => {
    const r = buildXml130(
      {
        ...base(),
        optional: {
          raVien: { chanDoanRv: 'Đỡ' },
          chuyenTuyen: { maCskcbDen: '79001', maLydoCt: '1' },
          henKham: { ngayHenKl: '2026-12-01' },
          nghiBhxh: { soNgayNghi: 3, tuNgay: '2026-11-22', denNgay: '2026-11-24' },
        },
      },
      { includeCheckIn: true }
    );
    const tables = r.files.map((f) => f.table);
    assert.ok(tables.includes('XML0'));
    assert.ok(tables.includes('XML7'));
    assert.ok(tables.includes('XML11'));
    assert.ok(tables.includes('XML13'));
    assert.ok(tables.includes('XML14'));
    assert.ok(!tables.includes('XML12'));
    assert.match(r.files.find((f) => f.table === 'XML13')!.xml, /MA_CSKCB_DEN/);
    assert.match(r.files.find((f) => f.table === 'XML11')!.xml, /SO_NGAY_NGHI/);
  });
});

describe('summarizeBhytReport', () => {
  it('aggregates rows', () => {
    const s = summarizeBhytReport('79a', '2026-11', '75440', [
      {
        maLk: 'a',
        hoTen: 'A',
        t_tongchi: 100,
        t_bhtt: 80,
        t_bncct: 0,
        t_bntt: 20,
      },
      {
        maLk: 'b',
        hoTen: 'B',
        t_tongchi: 50,
        t_bhtt: 40,
        t_bncct: 0,
        t_bntt: 10,
      },
    ]);
    assert.equal(s.soHoSo, 2);
    assert.equal(s.tongChi, 150);
    assert.equal(s.bhTt, 120);
  });
});
