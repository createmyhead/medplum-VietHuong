import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildGiamDinhHs,
  buildXml130,
  hoSoFromInput,
  parseGiamDinhHs,
  QD130_SPEC,
  serializeQd130Table,
  validateQd130HoSo,
  vn12,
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
    assert.match(r.combinedXml, /<GIAMDINHHS>/);
    assert.match(parseGiamDinhHs(r.combinedXml).hoSo[0][0].xml, /<TONG_HOP>/);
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

describe('QĐ 130 — cấu trúc như WinSoft', () => {
  it('XML2 có gốc / danh sách / dòng và đủ trường theo thứ tự', () => {
    const xml = serializeQd130Table('XML2', [{ MA_LK: 'L', STT: 1, TEN_THUOC: 'A & B', THANH_TIEN_BV: 5000, DON_GIA: 500 }]);
    assert.match(xml, /^<CHITIEU_CHITIET_THUOC>\n  <DSACH_CHI_TIET_THUOC>\n    <CHI_TIET_THUOC>/);
    assert.match(xml, /<TEN_THUOC>A &amp; B<\/TEN_THUOC>/);
    assert.match(xml, /<THANH_TIEN_BV>5000.00<\/THANH_TIEN_BV>/);
    assert.match(xml, /<DON_GIA>500.000<\/DON_GIA>/);
    const tags = [...xml.matchAll(/<([A-Z_0-9]+)[ >\/]/g)].map((m) => m[1]).filter((t) => !['CHITIEU_CHITIET_THUOC', 'DSACH_CHI_TIET_THUOC', 'CHI_TIET_THUOC'].includes(t));
    // Đúng thứ tự spec; trường số nguyên để trống thì bỏ (như XmlSerializer với int?)
    const spec = QD130_SPEC.XML2.fields.map((f) => f[0]);
    assert.deepEqual(tags, spec.filter((f) => tags.includes(f)));
    assert.deepEqual(spec.filter((f) => !tags.includes(f)), QD130_SPEC.XML2.fields.filter((f) => f[1] === 'int').map((f) => f[0]));
  });

  it('XML1 một dòng, gốc TONG_HOP, 66 trường', () => {
    const xml = serializeQd130Table('XML1', [{ MA_LK: 'L' }]);
    assert.match(xml, /^<TONG_HOP>/);
    assert.equal(QD130_SPEC.XML1.fields.length, 66);
  });

  it('ngày giờ theo giờ Việt Nam', () => {
    assert.equal(vn12('2026-11-22T01:05:00Z'), '202611220805');
    assert.equal(vn12('2026-11-22T20:00:00Z'), '202611230300');
    assert.equal(vn12('20261122'), '202611220000');
  });

  it('tổng XML1 khớp chi tiết và mức hưởng', () => {
    const hs = hoSoFromInput({
      ...base(),
      patient: { ...base().patient, maBn: 'BN1', gtTheTu: '2026-01-01', gtTheDen: '2026-12-31' },
      chiPhi: [
        { maDichVu: 'K01', tenDichVu: 'Khám', soLuong: 1, donGia: 38500, thanhTien: 38500, loai: 'kham', mucHuong: 80 },
        { maDichVu: 'P', tenDichVu: 'Para', soLuong: 10, donGia: 500, thanhTien: 5000, loai: 'thuoc', mucHuong: 80 },
        { maDichVu: 'VT', tenDichVu: 'Bơm tiêm', soLuong: 2, donGia: 1000, thanhTien: 2000, loai: 'vtyt', mucHuong: 80 },
      ],
    });
    const x1 = hs.tables.XML1![0];
    assert.equal(x1.T_TONGCHI_BV, 45500);
    assert.equal(x1.T_BHTT, 36400);
    assert.equal(x1.T_BNCCT, 9100);
    assert.equal(x1.T_THUOC, 5000);
    assert.equal(x1.T_VTYT, 2000);
    assert.equal(hs.tables.XML3!.length, 2);
    assert.deepEqual(validateQd130HoSo(hs).filter((i) => i.level === 'error'), []);
  });

  it('kiểm tra phát hiện tổng lệch và thiếu trường', () => {
    const hs = hoSoFromInput(base());
    hs.tables.XML1![0].T_TONGCHI_BV = 1;
    hs.tables.XML1![0].MA_BENH_CHINH = '';
    const errs = validateQd130HoSo(hs).filter((i) => i.level === 'error').map((i) => i.field);
    assert.ok(errs.includes('T_TONGCHI_BV'));
    assert.ok(errs.includes('MA_BENH_CHINH'));
  });

  it('gói GIAMDINHHS nhiều hồ sơ, giải mã lại đúng', () => {
    const a = hoSoFromInput(base());
    const b = hoSoFromInput({ ...base(), maLk: 'L2' });
    const xml = buildGiamDinhHs({ maCskcb: '75461', ngayLap: '20261201', hoSo: [a, b] });
    const p = parseGiamDinhHs(xml);
    assert.equal(p.maCskcb, '75461');
    assert.equal(p.hoSo.length, 2);
    assert.match(xml, /<SOLUONGHOSO>2<\/SOLUONGHOSO>/);
    assert.match(p.hoSo[1][0].xml, /<MA_LK>L2<\/MA_LK>/);
    assert.match(p.hoSo[0][1].xml, /Paracetamol/);
  });
});
