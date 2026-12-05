/**
 * Dược lâm sàng — màn như WinSoft (Dược › P.Tích VEN/ABC, ADR) theo TT 21/2013/TT-BYT:
 *  /duoc/lam-sang/:kind   frmPhanTichABC, frmPhanTichVenByTime, frmPhanTichMaTranABCVEN, frmPhanTichATC, frmPhanTichNABC,
 *                          frmPhanTichTyLeSuDungThuocNoiVaNgoai(+ByValue), frmPTABC*byChungLoai/ByValue, frmPhanTich (T1/T2),
 *                          frmPhanTichChiSoKeDon, frmPhanTichChiSoSuDungTrongBenhVien(+TungNgay), frmPhanTichChiSoToanDien, frmPhanTichChiSoGeneral
 *  /duoc/lam-sang/ven     phân loại VEN / generic / TT45 cho danh mục thuốc
 *  /duoc/chot-so-lieu     frmDuoc_ChotSoLieuKhoChiTiet
 *  /duoc/adr              frmPatientsADR + phiếu báo cáo ADR + rptTongKetADR
 */
import { Alert, Box, Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { listKho, listThuoc, type DmKho, type DmThuoc } from '../lib/danh-muc';
import {
  ADR_CAUSALITY,
  ADR_OUTCOME,
  ADR_SEVERITY,
  avg,
  chiSoKeDon,
  deleteAdr,
  getChot,
  listAdr,
  listChot,
  nhapHang,
  xuatVtth,
  pct,
  phanTich,
  reopenChot,
  saveAdr,
  saveChot,
  saveVen,
  sendAdr,
  soSanh,
  tongKetAdr,
  type AdrDrug,
  type AdrReport,
  type AdrTongKet,
  type ChiSo,
  type DlsType,
  type GroupRow,
  type KhoChot,
  type KhoChotLine,
  type NoiNgoaiRow,
  type PhanTich,
  type SoSanh,
} from '../lib/duoc-ls';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, width: '100%', boxSizing: 'border-box' };
const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const dmy = (s?: string | null): string => (s ? String(s).slice(0, 10).split('-').reverse().join('/') : '');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const iso = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const errMsg = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};
function useCode(): { code: string; siteName: string } {
  const { site } = useActiveSite();
  return { code: site?.cskcbCode || '', siteName: site?.organizationRef.display || '' };
}
function F(props: { label: string; children: React.ReactNode; w?: number }): React.JSX.Element {
  return (
    <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, width: props.w ?? 260 }}>
      <span style={{ whiteSpace: 'nowrap', minWidth: 92 }}>{props.label}</span>
      {props.children}
    </label>
  );
}
function printDoc(siteName: string, title: string, sub: string, body: string): void {
  openPrintHtml(
    `<html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%;margin:6px 0}td,th{border:1px solid #444;padding:2px 4px}h3{text-align:center;margin:4px}.c{text-align:center}.r{text-align:right}p{margin:3px 0}</style></head><body><b>${esc(siteName)}</b><br/>HỘI ĐỒNG THUỐC VÀ ĐIỀU TRỊ<h3>${esc(title)}</h3><div class="c"><i>${esc(sub)}</i></div>${body}</body></html>`
  );
}
/** Biểu đồ thanh ngang đơn giản (thay chart DevExpress). */
function Bars(props: { data: { label: string; value: number }[]; unit?: string }): React.JSX.Element {
  const max = Math.max(1, ...props.data.map((d) => d.value));
  return (
    <Box style={{ fontSize: 11 }}>
      {props.data.map((d) => (
        <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '2px 0' }}>
          <span style={{ width: 110, textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.label}</span>
          <span style={{ height: 14, width: `${(d.value / max) * 70}%`, background: '#5b8dd6' }} />
          <span>{d.value.toLocaleString('vi-VN')}{props.unit ?? ''}</span>
        </div>
      ))}
    </Box>
  );
}

// ======================= Phân tích =======================
const KINDS: { kind: string; label: string; title: string; pl: string }[] = [
  { kind: 'abc', label: 'Phân tích ABC', title: 'PHÂN TÍCH ABC', pl: 'Phụ lục 4 Thông tư 21/2013/TT-BYT' },
  { kind: 'ven', label: 'Phân tích VEN', title: 'PHÂN TÍCH VEN', pl: 'Phụ lục 3 Thông tư 21/2013/TT-BYT' },
  { kind: 'abc-ven', label: 'Ma trận ABC/VEN', title: 'PHÂN TÍCH MA TRẬN ABC/VEN', pl: 'Phụ lục 4 Thông tư 21/2013/TT-BYT' },
  { kind: 'nhom-n', label: 'Nhóm N theo ABC', title: 'PHÂN TÍCH NHÓM N THEO ABC/VEN', pl: 'Phụ lục 4 Thông tư 21/2013/TT-BYT' },
  { kind: 'atc', label: 'Nhóm điều trị (ATC)', title: 'PHÂN TÍCH NHÓM ĐIỀU TRỊ', pl: 'Phụ lục 3 Thông tư 21/2013/TT-BYT' },
  { kind: 'noi-ngoai', label: 'Thuốc nội / ngoại', title: 'PHÂN TÍCH TỶ LỆ SỬ DỤNG THUỐC NỘI VÀ THUỐC NGOẠI', pl: 'Theo ABC' },
  { kind: 'chung-loai', label: 'ABC theo chủng loại', title: 'PHÂN TÍCH ABC THEO CHỦNG LOẠI', pl: 'Phụ lục 4 Thông tư 21/2013/TT-BYT' },
  { kind: 'so-sanh', label: 'So sánh T1/T2 (chỉ số hiệu quả)', title: 'CHỈ SỐ HIỆU QUẢ — SO SÁNH ABC T1/T2', pl: 'Phụ lục 9 Thông tư 21/2013/TT-BYT' },
  { kind: 'chi-so-ke-don', label: 'Chỉ số kê đơn', title: 'CÁC CHỈ SỐ KÊ ĐƠN', pl: 'Phụ lục 6 Thông tư 21/2013/TT-BYT' },
  { kind: 'chi-so-su-dung', label: 'Chỉ số sử dụng trong BV', title: 'CÁC CHỈ SỐ LỰA CHỌN SỬ DỤNG TRONG BỆNH VIỆN', pl: 'Phụ lục 6 Thông tư 21/2013/TT-BYT' },
  { kind: 'toan-dien', label: 'Chỉ số sử dụng thuốc toàn diện', title: 'CÁC CHỈ SỐ SỬ DỤNG THUỐC TOÀN DIỆN', pl: 'Phụ lục 6 Thông tư 21/2013/TT-BYT' },
];

function chiSoRows(kind: string, c: ChiSo): [string, string][] {
  if (kind === 'chi-so-ke-don')
    return [
      ['Tổng số đơn thuốc', String(c.soDon)], ['Tổng số thuốc trong đơn', String(c.tongThuoc)],
      ['Số thuốc kê trung bình trong một đơn', avg(c.tongThuoc, c.soDon)],
      ['Tỷ lệ thuốc được kê tên Generic', pct(c.thuocGeneric, c.tongThuoc)], ['Tỷ lệ thuốc được kê tên biệt dược', pct(c.thuocBietDuoc, c.tongThuoc)],
      ['Tỷ lệ đơn kê có kháng sinh', pct(c.donKhangSinh, c.soDon)], ['Tỷ lệ đơn kê có thuốc tiêm', pct(c.donTiem, c.soDon)],
      ['Tỷ lệ đơn kê có Vitamin', pct(c.donVitamin, c.soDon)], ['Tỷ lệ đơn có thuốc trong danh mục TT45/BYT', pct(c.donTT45, c.soDon)],
    ];
  if (kind === 'chi-so-su-dung')
    return [
      ['Tổng số lượt', String(c.luot)], ['Tổng số thuốc', String(c.tongThuoc)], ['Tổng giá trị thuốc', money(c.giaTri)],
      ['Tổng số thuốc kháng sinh', String(c.tongKhangSinh)], ['Tổng số thuốc tiêm', String(c.tongTiem)], ['Tổng số ngày nằm viện', String(c.ngayNamVien)],
      ['Số ngày nằm viện trung bình', avg(c.ngayNamVien, c.luotNoiTru)], ['Số thuốc trung bình cho 1 bệnh nhân', avg(c.tongThuoc, c.luot)],
      ['Số thuốc kháng sinh trung bình cho 1 bệnh nhân', avg(c.tongKhangSinh, c.luot)], ['Số thuốc tiêm trung bình cho 1 bệnh nhân', avg(c.tongTiem, c.luot)],
      ['Giá trị thuốc trung bình cho 1 bệnh nhân', c.luot ? money(c.giaTri / c.luot) : '—'],
    ];
  return [
    ['Tổng số lượt', String(c.luot)], ['Tổng số lượt không có thuốc', String(c.luotKhongThuoc)], ['Tổng số đơn thuốc', String(c.soDon)],
    ['Tổng giá trị sử dụng', money(c.giaTri)], ['Tổng giá trị sử dụng thuốc kháng sinh', money(c.giaTriKhangSinh)],
    ['Tổng giá trị sử dụng thuốc tiêm', money(c.giaTriTiem)], ['Tổng giá trị sử dụng Vitamin', money(c.giaTriVitamin)],
    ['Số lượt bệnh nhân điều trị không dùng thuốc chiếm tỷ lệ', pct(c.luotKhongThuoc, c.luot)],
    ['Chi phí trung bình cho thuốc mỗi đơn', c.soDon ? money(c.giaTri / c.soDon) : '—'],
    ['Tỷ lệ (%) chi phí thuốc dành cho thuốc kháng sinh', pct(c.giaTriKhangSinh, c.giaTri)],
    ['Tỷ lệ (%) chi phí thuốc dành cho thuốc tiêm', pct(c.giaTriTiem, c.giaTri)], ['Tỷ lệ (%) chi phí thuốc dành cho Vitamin', pct(c.giaTriVitamin, c.giaTri)],
  ];
}

function nhanXet(d: PhanTich): string[] {
  const s = d.summary as GroupRow[];
  const out: string[] = [];
  if (!d.item_count) return ['Không có số liệu xuất dùng trong kỳ.'];
  if (d.type === 'abc' || d.type === 'nhom-n') {
    for (const g of s) out.push(`- Nhóm ${g.group}: ${g.items} thuốc (${g.item_pct}% số khoản), giá trị ${money(g.value)} đ (${g.value_pct}% tổng giá trị).`);
    if (d.type === 'nhom-n') out.push(`- Nhóm N (không thiết yếu) chiếm ${money(d.n_total)} đ — cần có biện pháp giảm sử dụng thuốc N, nhất là N thuộc hạng A.`);
  } else if (d.type === 'ven') {
    for (const g of s) out.push(`- Nhóm ${g.group}: ${g.items} thuốc (${g.item_pct}%), giá trị ${g.value_pct}%.`);
    if (d.unclassified) out.push(`- Còn ${d.unclassified} thuốc chưa phân loại VEN — phân loại ở "Phân loại VEN".`);
  } else if (d.type === 'abc-ven') {
    const g = Object.fromEntries(s.map((x) => [x.group, x]));
    out.push(`- Nhóm I (tối cần) chiếm ${g.I?.item_pct ?? 0}% số lượng thuốc, ${g.I?.value_pct ?? 0}% giá trị.`);
    out.push(`- Nhóm II chiếm ${g.II?.item_pct ?? 0}% số lượng thuốc, ${g.II?.value_pct ?? 0}% giá trị.`);
    out.push(`- Nhóm III chiếm ${g.III?.item_pct ?? 0}% số lượng thuốc, ${g.III?.value_pct ?? 0}% giá trị.`);
  } else if (d.type === 'atc' || d.type === 'chung-loai') {
    const top = [...s].sort((a, b) => b.value - a.value);
    if (top[0]) out.push(`- Nhóm ${top[0].group} ${top[0].name ?? ''} chiếm tỷ lệ lớn nhất (${top[0].value_pct}%).`);
    if (top.length > 1) out.push(`- Nhóm ${top[top.length - 1].group} ${top[top.length - 1].name ?? ''} chiếm tỷ lệ thấp nhất (${top[top.length - 1].value_pct}%).`);
    if (d.type === 'atc') out.push(`- Số lượng thuốc kháng sinh (J01) trong danh mục sử dụng gồm ${d.antibiotic_items} hoạt chất.`);
  } else if (d.type === 'noi-ngoai') {
    out.push(`- Tỷ lệ sử dụng thuốc nội về chủng loại: ${d.noi_item_pct}%; về giá trị: ${d.noi_value_pct}%.`);
    const a = (d.summary as NoiNgoaiRow[]).find((x) => x.group === 'A');
    if (a) out.push(`- Tỷ lệ sử dụng thuốc nội nhóm A về chủng loại: ${a.noi_item_pct}%; về giá trị: ${a.noi_value_pct}%.`);
  }
  return out;
}

export function DlsPhanTichPage(): React.JSX.Element {
  const { kind = 'abc' } = useParams();
  const nav = useNavigate();
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { code, siteName } = useCode();
  const now = new Date();
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 1)));
  const [to, setTo] = useState(iso(now));
  const [t1, setT1] = useState({ from: iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)), to: iso(new Date(now.getFullYear(), now.getMonth(), 0)) });
  const [wh, setWh] = useState('');
  const [khos, setKhos] = useState<DmKho[]>([]);
  const [data, setData] = useState<PhanTich | null>(null);
  const [ss, setSs] = useState<SoSanh | null>(null);
  const [cs, setCs] = useState<ChiSo | null>(null);
  const [busy, setBusy] = useState(false);
  const meta = KINDS.find((k) => k.kind === kind) || KINDS[0];
  useEffect(() => {
    if (code) void listKho(code).then(setKhos).catch(() => setKhos([]));
  }, [code]);
  useEffect(() => {
    setData(null);
    setSs(null);
    setCs(null);
  }, [kind]);
  const run = async (): Promise<void> => {
    if (!code || !site) return;
    setBusy(true);
    try {
      if (kind === 'so-sanh') setSs(await soSanh(code, t1.from, t1.to, from, to));
      else if (kind.startsWith('chi-so') || kind === 'toan-dien') setCs(await chiSoKeDon(medplum, site, from, to, await listThuoc(code, { hidden: 'all' })));
      else setData(await phanTich(code, kind as DlsType, from, to, { warehouse: wh || undefined }));
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(false);
    }
  };
  const sub = kind === 'so-sanh' ? `(so sánh T1: ${dmy(t1.from)} - ${dmy(t1.to)}, T2: ${dmy(from)} - ${dmy(to)})` : `(${dmy(from)} - ${dmy(to)})`;
  const print = (): void => {
    let body = '';
    if (data) {
      const s = data.summary as (GroupRow & NoiNgoaiRow)[];
      body += kind === 'noi-ngoai'
        ? `<table><tr><th>Nhóm</th><th>SL thuốc nội</th><th>SL thuốc ngoại</th><th>Số lượng tổng</th><th>Tỷ lệ thuốc nội</th><th>Giá trị nội</th><th>Giá trị ngoại</th><th>Tỷ lệ GT nội</th></tr>${s.map((g) => `<tr><td class="c">${g.group}</td><td class="r">${g.noi_items}</td><td class="r">${g.ngoai_items}</td><td class="r">${g.items}</td><td class="r">${g.noi_item_pct}%</td><td class="r">${money(g.noi_value)}</td><td class="r">${money(g.ngoai_value)}</td><td class="r">${g.noi_value_pct}%</td></tr>`).join('')}</table>`
        : `<table><tr><th>Nhóm</th>${kind === 'atc' ? '<th>Tên nhóm</th>' : ''}<th>Số thuốc</th><th>Tỷ lệ (%)</th><th>Giá trị</th><th>Tỷ lệ (%)</th></tr>${s.map((g) => `<tr><td class="c">${esc(g.group)}</td>${kind === 'atc' ? `<td>${esc(g.name)}</td>` : ''}<td class="r">${g.items}</td><td class="r">${g.item_pct}</td><td class="r">${money(g.value)}</td><td class="r">${g.value_pct}</td></tr>`).join('')}<tr><td><b>Tổng</b></td>${kind === 'atc' ? '<td></td>' : ''}<td class="r"><b>${data.item_count}</b></td><td class="r">100</td><td class="r"><b>${money(data.total)}</b></td><td class="r">100</td></tr></table>`;
      body += `<p><b>Qua bảng phân tích trên ta nhận thấy:</b></p>${nhanXet(data).map((x) => `<p>${esc(x)}</p>`).join('')}`;
      body += `<table><tr><th>STT</th><th>Tên thuốc</th><th>Hoạt chất</th><th>ĐVT</th><th>SL</th><th>Giá trị</th><th>Tỷ lệ (%)</th><th>% tích lũy</th><th>ABC</th><th>VEN</th></tr>${data.rows.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.name)}</td><td>${esc(r.active_ingredient)}</td><td>${esc(r.unit)}</td><td class="r">${r.qty}</td><td class="r">${money(r.value)}</td><td class="r">${r.pct}</td><td class="r">${r.cum_pct}</td><td class="c">${r.abc}</td><td class="c">${r.ven ?? ''}</td></tr>`).join('')}</table>`;
    } else if (ss) {
      body += `<table><tr><th>Nhóm</th><th>Giá trị T1</th><th>Giá trị T2</th><th>Tỷ lệ (%)</th><th>Số thuốc T1</th><th>Số thuốc T2</th></tr>${ss.by_value.map((g, i) => `<tr><td class="c">${g.group}</td><td class="r">${money(g.t1)}</td><td class="r">${money(g.t2)}</td><td class="r">${g.change_pct ?? '—'}</td><td class="r">${ss.by_items[i].t1}</td><td class="r">${ss.by_items[i].t2}</td></tr>`).join('')}</table>`;
      body += `<p>- Tổng tỷ lệ giá trị thuốc thời điểm T2 so với T1: ${ss.total_change_pct ?? '—'}%.</p><p>- Tổng số thuốc tăng bậc gồm ${ss.tang_bac.items} thuốc; tổng giá trị sử dụng thuốc tăng bậc ${money(ss.tang_bac.value_t2)} đ.</p><p>- Tổng số thuốc giảm bậc gồm ${ss.giam_bac.items} thuốc; tổng giá trị sử dụng thuốc giảm bậc ${money(ss.giam_bac.value_t2)} đ.</p>`;
      body += `<table><tr>${ss.transitions.map((x) => `<th>${x.change}</th>`).join('')}</tr><tr>${ss.transitions.map((x) => `<td class="c">${x.items}</td>`).join('')}</tr></table>`;
    } else if (cs) {
      body += `<table>${chiSoRows(kind, cs).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="r">${esc(v)}</td></tr>`).join('')}</table>`;
    }
    printDoc(siteName, meta.title, `${sub} (${meta.pl})`, body);
  };
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="P.Tích VEN/ABC" style={{ width: 230 }}>
        {KINDS.map((k) => (
          <div key={k.kind} onClick={() => nav(`/duoc/lam-sang/${k.kind}`)} style={{ padding: '3px 6px', cursor: 'pointer', background: k.kind === kind ? '#dbe8f8' : undefined, borderBottom: '1px solid #eef2f7' }}>
            {k.label}
          </div>
        ))}
        <div onClick={() => nav('/duoc/lam-sang/ven')} style={{ padding: '3px 6px', cursor: 'pointer', borderTop: '1px solid #9db4d6', marginTop: 4 }}>Phân loại VEN / Generic / TT45</div>
        <div onClick={() => nav('/duoc/adr')} style={{ padding: '3px 6px', cursor: 'pointer' }}>Báo cáo ADR</div>
      </WsGroup>
      <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <WsGroup
          title={`${meta.title} (${meta.pl})`}
          right={
            <Group gap={6}>
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void run()}>{busy ? 'Đang phân tích…' : 'Phân tích'}</button>
              <button type="button" style={BTN} disabled={!data && !ss && !cs} onClick={print}>In</button>
            </Group>
          }
        >
          <Group gap={10}>
            {kind === 'so-sanh' ? (
              <>
                <F label="T1 từ" w={190}><input type="date" value={t1.from} onChange={(e) => setT1({ ...t1, from: e.target.value })} style={IN} /></F>
                <F label="đến" w={150}><input type="date" value={t1.to} onChange={(e) => setT1({ ...t1, to: e.target.value })} style={IN} /></F>
              </>
            ) : null}
            <F label={kind === 'so-sanh' ? 'T2 từ' : 'Từ ngày'} w={190}><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={IN} /></F>
            <F label="Đến ngày" w={190}><input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={IN} /></F>
            {!kind.startsWith('chi-so') && kind !== 'toan-dien' && kind !== 'so-sanh' ? (
              <F label="Kho" w={220}>
                <select value={wh} onChange={(e) => setWh(e.target.value)} style={IN}>
                  <option value="">Tất cả kho</option>
                  {khos.map((k) => <option key={k.code} value={k.code}>{k.code} — {k.name}</option>)}
                </select>
              </F>
            ) : null}
          </Group>
          <Text size="xs" c="dimmed" mt={4}>
            {kind.startsWith('chi-so') || kind === 'toan-dien'
              ? 'Số liệu từ đơn thuốc kê trên HIS mới (gom theo lượt khám); kháng sinh/tiêm/vitamin nhận theo mã ATC, đường dùng, dạng bào chế trong danh mục thuốc.'
              : 'Số liệu xuất dùng của HIS mới: cấp phát toa, bán lẻ, xuất hao phí, xuất nội bộ (trừ hoàn trả). Giá trị theo giá mua có VAT trong danh mục.'}
          </Text>
        </WsGroup>
        {data ? (
          <Box style={{ display: 'flex', gap: 6 }}>
            <WsGroup title={`Bảng phân tích — ${data.item_count} thuốc, tổng ${money(data.total)} đ`} style={{ flex: 1 }}>
              <WsGrid
                height={200}
                rows={data.summary as unknown as Record<string, unknown>[]}
                rowKey={(r) => String(r.group)}
                columns={
                  kind === 'noi-ngoai'
                    ? [
                        { field: 'group', caption: 'Nhóm', width: 50 },
                        { field: 'noi_items', caption: 'SL thuốc nội', width: 80, align: 'right' },
                        { field: 'ngoai_items', caption: 'SL thuốc ngoại', width: 90, align: 'right' },
                        { field: 'items', caption: 'Số lượng tổng', width: 85, align: 'right' },
                        { field: 'noi_item_pct', caption: 'Tỷ lệ thuốc nội', width: 90, align: 'right' },
                        { field: 'noi_value_pct', caption: 'Tỷ lệ GT nội', width: 85, align: 'right' },
                      ]
                    : [
                        { field: 'group', caption: 'Nhóm', width: kind === 'atc' || kind === 'chung-loai' ? 90 : 60 },
                        ...(kind === 'atc' ? [{ field: 'name', caption: 'Tên nhóm', width: 200 }] : []),
                        { field: 'items', caption: 'Số thuốc', width: 70, align: 'right' as const },
                        { field: 'item_pct', caption: 'Tỷ lệ (%)', width: 70, align: 'right' as const },
                        { field: 'value', caption: 'Giá trị', width: 110, align: 'right' as const, render: (r: Record<string, unknown>) => money(r.value) },
                        { field: 'value_pct', caption: 'Tỷ lệ (%)', width: 70, align: 'right' as const },
                      ]
                }
              />
              <Box mt={6}>
                <Text size="xs" fw={700}>Qua bảng phân tích trên ta nhận thấy:</Text>
                {nhanXet(data).map((x) => <Text key={x} size="xs">{x}</Text>)}
              </Box>
            </WsGroup>
            <WsGroup title="Biểu đồ" style={{ width: 360 }}>
              <Bars data={(data.summary as GroupRow[]).map((g) => ({ label: String(g.group), value: Number((g as GroupRow).value_pct ?? (g as unknown as NoiNgoaiRow).noi_value_pct) }))} unit="%" />
            </WsGroup>
          </Box>
        ) : null}
        {data ? (
          <WsGroup title="Chi tiết thuốc">
            <WsGrid
              height={300}
              rows={data.rows as unknown as Record<string, unknown>[]}
              rowKey={(r) => String(r.code)}
              columns={[
                { field: 'code', caption: 'Mã', width: 80 },
                { field: 'name', caption: 'Sản phẩm', width: 220 },
                { field: 'active_ingredient', caption: 'Hoạt chất', width: 150 },
                { field: 'unit', caption: 'ĐVT', width: 50 },
                { field: 'qty', caption: 'Số lượng', width: 70, align: 'right' },
                { field: 'value', caption: 'Thành tiền', width: 100, align: 'right', render: (r) => money(r.value) },
                { field: 'pct', caption: 'Tỷ lệ (%)', width: 65, align: 'right' },
                { field: 'cum_pct', caption: '% tích lũy', width: 70, align: 'right' },
                { field: 'abc', caption: 'ABC', width: 40, align: 'center' },
                { field: 'ven', caption: 'VEN', width: 40, align: 'center' },
                ...(kind === 'abc-ven' ? [{ field: 'matrix', caption: 'Nhóm', width: 60 }] : []),
                ...(kind === 'atc' ? [{ field: 'atc_code', caption: 'Mã ATC', width: 80 }] : []),
                ...(kind === 'noi-ngoai' ? [{ field: 'country', caption: 'Nước SX', width: 90 }] : []),
              ]}
            />
          </WsGroup>
        ) : null}
        {ss ? (
          <WsGroup title={`So sánh: T1 ${money(ss.total_t1)} đ → T2 ${money(ss.total_t2)} đ (${ss.total_change_pct ?? '—'}%)`}>
            <Box style={{ display: 'flex', gap: 10 }}>
              <Box style={{ width: 420 }}>
                <WsGrid height={110} rows={ss.by_value.map((g, i) => ({ ...g, n1: ss.by_items[i].t1, n2: ss.by_items[i].t2 })) as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.group)}
                  columns={[{ field: 'group', caption: 'Nhóm', width: 50 }, { field: 't1', caption: 'Giá trị T1', width: 100, align: 'right', render: (r) => money(r.t1) }, { field: 't2', caption: 'Giá trị T2', width: 100, align: 'right', render: (r) => money(r.t2) }, { field: 'change_pct', caption: 'Tỷ lệ (%)', width: 70, align: 'right' }, { field: 'n1', caption: 'SL T1', width: 50, align: 'right' }, { field: 'n2', caption: 'SL T2', width: 50, align: 'right' }]} />
                <Text size="xs" mt={4}>- Tăng bậc: {ss.tang_bac.items} thuốc · giá trị T2 {money(ss.tang_bac.value_t2)} đ</Text>
                <Text size="xs">- Giảm bậc: {ss.giam_bac.items} thuốc · giá trị T2 {money(ss.giam_bac.value_t2)} đ</Text>
                <Group gap={8} mt={4}>{ss.transitions.map((x) => <Text key={x.change} size="xs">{x.change}: <b>{x.items}</b></Text>)}</Group>
              </Box>
              <Box style={{ flex: 1 }}>
                <WsGrid height={260} rows={ss.rows as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.code)} groupBy={['move']} groupLabel={{ move: 'Thay đổi' }}
                  columns={[{ field: 'name', caption: 'Thuốc', width: 220 }, { field: 'change', caption: 'Hạng T1 → T2', width: 90 }, { field: 'value_t1', caption: 'Giá trị T1', width: 100, align: 'right', render: (r) => money(r.value_t1) }, { field: 'value_t2', caption: 'Giá trị T2', width: 100, align: 'right', render: (r) => money(r.value_t2) }]} />
              </Box>
            </Box>
          </WsGroup>
        ) : null}
        {cs ? (
          <WsGroup title={`Bảng ${meta.title.toLowerCase()}`} style={{ width: 620 }}>
            <WsGrid height={330} rows={chiSoRows(kind, cs).map(([k, v]) => ({ k, v }))} rowKey={(r) => String(r.k)} columns={[{ field: 'k', caption: 'Chỉ số', width: 420 }, { field: 'v', caption: 'Giá trị', width: 140, align: 'right' }]} />
          </WsGroup>
        ) : null}
      </Box>
    </Box>
  );
}

// ======================= Phân loại VEN =======================
export function DlsVenPage(): React.JSX.Element {
  const { code } = useCode();
  const [list, setList] = useState<DmThuoc[]>([]);
  const [q, setQ] = useState('');
  const [only, setOnly] = useState(false);
  const [dirty, setDirty] = useState<Map<string, { ven: string | null; isGeneric: boolean; inEssentialList: boolean }>>(new Map());
  const reload = useCallback(async () => {
    if (code) setList(await listThuoc(code, { hidden: '0' }).catch(() => []));
  }, [code]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const cur = (r: DmThuoc): { ven: string | null; isGeneric: boolean; inEssentialList: boolean } => dirty.get(r.code) || { ven: r.ven, isGeneric: r.is_generic, inEssentialList: r.in_essential_list };
  const set = (r: DmThuoc, patch: Partial<{ ven: string | null; isGeneric: boolean; inEssentialList: boolean }>): void => {
    const m = new Map(dirty);
    m.set(r.code, { ...cur(r), ...patch });
    setDirty(m);
  };
  const shown = useMemo(() => {
    const f = q.toLowerCase();
    return list.filter((r) => (!only || !r.ven) && (!f || `${r.code} ${r.name} ${r.active_ingredient ?? ''}`.toLowerCase().includes(f)));
  }, [list, q, only]);
  const save = async (): Promise<void> => {
    try {
      const r = await saveVen(code, [...dirty.entries()].map(([c, v]) => ({ code: c, ...v })));
      showNotification({ color: 'teal', message: `Đã cập nhật ${r.updated} thuốc` });
      setDirty(new Map());
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  return (
    <WsGroup
      title={`Phân loại VEN / Generic / TT45 — ${list.filter((r) => !r.ven).length} thuốc chưa phân loại VEN`}
      right={
        <Group gap={8}>
          <label style={{ fontSize: 11 }}><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Chỉ thuốc chưa phân loại</label>
          <input placeholder="Tìm…" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, width: 200 }} />
          <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!dirty.size} onClick={() => void save()}>Lưu ({dirty.size})</button>
        </Group>
      }
    >
      <WsGrid
        height={560}
        rows={shown as unknown as Record<string, unknown>[]}
        rowKey={(r) => String(r.code)}
        columns={[
          { field: 'code', caption: 'Mã', width: 90 },
          { field: 'name', caption: 'Tên thuốc', width: 260 },
          { field: 'active_ingredient', caption: 'Hoạt chất', width: 180 },
          { field: 'atc_code', caption: 'Mã ATC', width: 80 },
          {
            field: 'ven', caption: 'VEN', width: 140,
            render: (r) => {
              const x = r as unknown as DmThuoc;
              return (
                <Group gap={6}>
                  {(['V', 'E', 'N'] as const).map((v) => (
                    <label key={v} style={{ fontSize: 12 }}><input type="radio" name={`ven-${x.code}`} checked={cur(x).ven === v} onChange={() => set(x, { ven: v })} />{v}</label>
                  ))}
                </Group>
              );
            },
          },
          { field: 'is_generic', caption: 'Generic', width: 60, align: 'center', render: (r) => <input type="checkbox" checked={cur(r as unknown as DmThuoc).isGeneric} onChange={(e) => set(r as unknown as DmThuoc, { isGeneric: e.target.checked })} /> },
          { field: 'in_essential_list', caption: 'DM TT45', width: 60, align: 'center', render: (r) => <input type="checkbox" checked={cur(r as unknown as DmThuoc).inEssentialList} onChange={(e) => set(r as unknown as DmThuoc, { inEssentialList: e.target.checked })} /> },
        ]}
      />
    </WsGroup>
  );
}

// ======================= Chốt số liệu kho =======================
export function KhoChotPage(): React.JSX.Element {
  const { code, siteName } = useCode();
  const [khos, setKhos] = useState<DmKho[]>([]);
  const [wh, setWh] = useState('');
  const [end, setEnd] = useState(iso(new Date(new Date().getFullYear(), new Date().getMonth(), 0)));
  const [list, setList] = useState<KhoChot[]>([]);
  const [sel, setSel] = useState<(KhoChot & { lines: KhoChotLine[] }) | null>(null);
  const reload = useCallback(async () => {
    if (code) setList(await listChot(code, wh || undefined).catch(() => []));
  }, [code, wh]);
  useEffect(() => {
    if (code) void listKho(code).then((k) => { setKhos(k); if (!wh && k[0]) setWh(k[0].code); }).catch(() => undefined);
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    void reload();
  }, [reload]);
  const close = async (): Promise<void> => {
    if (!wh || !window.confirm(`Chốt số liệu kho ${wh} đến ngày ${dmy(end)}? Sau khi chốt không ghi sổ/hủy ghi sổ được phiếu trong kỳ.`)) return;
    try {
      const r = await saveChot(code, wh, end);
      showNotification({ color: 'teal', message: `Đã chốt số liệu — giá trị tồn cuối ${money(r.total_value)} đ` });
      void reload();
      setSel(await getChot(code, r.id));
    } catch (e) {
      errMsg(e);
    }
  };
  const reopen = async (): Promise<void> => {
    if (!sel) return;
    const reason = window.prompt('Lý do mở lại kỳ chốt số liệu:') || '';
    if (!reason.trim()) return;
    try {
      await reopenChot(code, sel.id, reason);
      showNotification({ color: 'teal', message: 'Đã mở lại kỳ chốt' });
      void reload();
      setSel(await getChot(code, sel.id));
    } catch (e) {
      errMsg(e);
    }
  };
  const print = (): void => {
    if (!sel) return;
    printDoc(siteName, 'CHI TIẾT SỐ LIỆU CHUYỂN TỒN ĐẦU KỲ', `Kho ${sel.warehouse_code} — đến ngày ${dmy(sel.period_end)}`,
      `<table><tr><th>STT</th><th>Mã</th><th>Tên thuốc</th><th>ĐVT</th><th>Số lô</th><th>Hạn dùng</th><th>Tồn đầu</th><th>Nhập</th><th>Xuất</th><th>Tồn cuối</th><th>Đơn giá</th><th>Thành tiền</th></tr>${sel.lines.map((l, i) => `<tr><td class="c">${i + 1}</td><td>${esc(l.medication_code)}</td><td>${esc(l.medication_name)}</td><td>${esc(l.unit)}</td><td>${esc(l.lot_number)}</td><td>${dmy(l.expiry_date)}</td><td class="r">${Number(l.qty_open)}</td><td class="r">${Number(l.qty_in)}</td><td class="r">${Number(l.qty_out)}</td><td class="r">${Number(l.qty_close)}</td><td class="r">${money(l.unit_cost)}</td><td class="r">${money(l.value_close)}</td></tr>`).join('')}<tr><td colspan="11" class="r"><b>Tổng giá trị tồn</b></td><td class="r"><b>${money(sel.total_value)}</b></td></tr></table>`);
  };
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Chốt số liệu kho" style={{ width: 430 }}>
        <Group gap={8} mb={6}>
          <F label="Kho" w={200}>
            <select value={wh} onChange={(e) => setWh(e.target.value)} style={IN}>
              <option value="">(chọn kho)</option>
              {khos.map((k) => <option key={k.code} value={k.code}>{k.code} — {k.name}</option>)}
            </select>
          </F>
          <F label="Chốt đến" w={190}><input type="date" value={end} onChange={(e) => setEnd(e.target.value)} style={IN} /></F>
          <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void close()}>Chốt số liệu</button>
        </Group>
        {!khos.length ? <Alert color="yellow" p={6} mb={6}>Chưa khai báo kho — vào Dược › Danh mục kho.</Alert> : null}
        <WsGrid
          height={460}
          rows={list as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={sel?.id}
          onRowClick={(r) => void getChot(code, String(r.id)).then(setSel).catch(errMsg)}
          columns={[
            { field: 'warehouse_code', caption: 'Kho', width: 55 },
            { field: 'period_start', caption: 'Từ ngày', width: 80, render: (r) => dmy(r.period_start as string) },
            { field: 'period_end', caption: 'Đến ngày', width: 80, render: (r) => dmy(r.period_end as string) },
            { field: 'total_value', caption: 'Giá trị tồn', width: 100, align: 'right', render: (r) => money(r.total_value) },
            { field: 'status', caption: 'Trạng thái', width: 70, render: (r) => (r.status === 'chot' ? 'Đã chốt' : 'Đã mở lại') },
          ]}
        />
      </WsGroup>
      <WsGroup
        title={sel ? `Chi tiết số liệu chuyển tồn đầu kỳ — kho ${sel.warehouse_code} đến ${dmy(sel.period_end)}` : 'Chi tiết số liệu chuyển tồn đầu kỳ'}
        style={{ flex: 1 }}
        right={sel ? (
          <Group gap={6}>
            <button type="button" style={BTN} onClick={print}>In</button>
            {sel.status === 'chot' ? <button type="button" style={BTN} onClick={() => void reopen()}>Mở lại kỳ</button> : null}
          </Group>
        ) : null}
      >
        {sel?.status === 'mo' ? <Alert color="gray" p={6} mb={6}>Đã mở lại bởi {sel.reopened_by} — lý do: {sel.reopen_reason}</Alert> : null}
        <WsGrid
          height={500}
          rows={(sel?.lines || []) as unknown as Record<string, unknown>[]}
          rowKey={(r) => `${String(r.medication_code)}|${String(r.lot_number)}`}
          columns={[
            { field: 'medication_code', caption: 'Mã', width: 80 },
            { field: 'medication_name', caption: 'Tên thuốc', width: 200 },
            { field: 'unit', caption: 'ĐVT', width: 50 },
            { field: 'lot_number', caption: 'Số lô', width: 80 },
            { field: 'expiry_date', caption: 'Hạn dùng', width: 80, render: (r) => dmy(r.expiry_date as string) },
            { field: 'qty_open', caption: 'Tồn đầu', width: 65, align: 'right', render: (r) => Number(r.qty_open) },
            { field: 'qty_in', caption: 'Nhập', width: 60, align: 'right', render: (r) => Number(r.qty_in) },
            { field: 'qty_out', caption: 'Xuất', width: 60, align: 'right', render: (r) => Number(r.qty_out) },
            { field: 'qty_close', caption: 'Tồn cuối', width: 65, align: 'right', render: (r) => Number(r.qty_close) },
            { field: 'value_close', caption: 'Thành tiền', width: 95, align: 'right', render: (r) => money(r.value_close) },
          ]}
        />
      </WsGroup>
    </Box>
  );
}

// ======================= ADR =======================
type AdrForm = Record<string, unknown> & { drugs: AdrDrug[] };
const EMPTY_ADR = (): AdrForm => ({ patientName: '', gender: '', birthDate: '', age: '', weightKg: '', onsetDate: iso(new Date()), description: '', relatedTests: '', history: '', handling: '', severity: 'khong_nt', outcome: 'khong_ro', causality: '', reporter: '', reporterTitle: '', reporterPhone: '', drugs: [{ name: '' }] });
const toForm = (a: AdrReport): AdrForm => ({
  id: a.id, patientName: a.patient_name, gender: a.gender ?? '', birthDate: a.birth_date?.slice(0, 10) ?? '', age: a.age ?? '', weightKg: a.weight_kg ?? '',
  onsetDate: a.onset_date.slice(0, 10), onsetAfter: a.onset_after ?? '', description: a.description, relatedTests: a.related_tests ?? '', history: a.history ?? '',
  handling: a.handling ?? '', severity: a.severity, outcome: a.outcome, causality: a.causality ?? '', reporter: a.reporter ?? '', reporterTitle: a.reporter_title ?? '',
  reporterPhone: a.reporter_phone ?? '', drugs: a.drugs?.length ? a.drugs : [{ name: '' }],
});

export function AdrPage(): React.JSX.Element {
  const { code, siteName } = useCode();
  const now = new Date();
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), 0, 1)));
  const [to, setTo] = useState(iso(now));
  const [list, setList] = useState<AdrReport[]>([]);
  const [f, setF] = useState<AdrForm>(EMPTY_ADR());
  const sel = list.find((x) => x.id === f.id);
  const locked = sel?.status === 'da_gui';
  const reload = useCallback(async () => {
    if (code) setList(await listAdr(code, from, to).catch(() => []));
  }, [code, from, to]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const set = (k: string, v: unknown): void => setF({ ...f, [k]: v });
  const setDrug = (i: number, k: keyof AdrDrug, v: string): void => setF({ ...f, drugs: f.drugs.map((d, j) => (j === i ? { ...d, [k]: v } : d)) });
  const save = async (): Promise<void> => {
    try {
      const r = await saveAdr(code, f);
      showNotification({ color: 'teal', message: r.report_code ? `Đã lập báo cáo ${r.report_code}` : 'Đã cập nhật báo cáo ADR' });
      setF({ ...f, id: r.id });
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const act = async (fn: () => Promise<unknown>, msg: string): Promise<void> => {
    try {
      await fn();
      showNotification({ color: 'teal', message: msg });
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const printPhieu = (): void => {
    const a = sel;
    if (!a) return;
    printDoc(siteName, 'BÁO CÁO PHẢN ỨNG CÓ HẠI CỦA THUỐC', `Mã số báo cáo: ${a.report_code} · ${a.report_kind === 'bo_sung' ? 'Báo cáo bổ sung' : 'Báo cáo lần đầu'}`,
      `<p><b>A. THÔNG TIN VỀ BỆNH NHÂN</b></p><p>Họ tên: ${esc(a.patient_name)} — Ngày sinh: ${dmy(a.birth_date)} (tuổi: ${a.age ?? ''}) — Giới tính: ${a.gender === 'nam' ? 'Nam' : a.gender === 'nu' ? 'Nữ' : ''} — Cân nặng: ${esc(a.weight_kg)} kg</p>
       <p><b>B. THÔNG TIN VỀ PHẢN ỨNG CÓ HẠI (ADR)</b></p><p>Ngày xuất hiện phản ứng: ${dmy(a.onset_date)} ${a.onset_after ? `· xuất hiện sau ${esc(a.onset_after)}` : ''}</p><p>Mô tả biểu hiện ADR: ${esc(a.description)}</p>
       <p>Các xét nghiệm liên quan: ${esc(a.related_tests)}</p><p>Tiền sử: ${esc(a.history)}</p><p>Cách xử trí: ${esc(a.handling)}</p>
       <p>Mức độ nghiêm trọng: ${esc(ADR_SEVERITY[a.severity])} — Kết quả sau xử trí: ${esc(ADR_OUTCOME[a.outcome])}</p>
       <p><b>C. THÔNG TIN VỀ THUỐC NGHI NGỜ GÂY ADR</b></p><table><tr><th>STT</th><th>Tên thuốc (hàm lượng)</th><th>Dạng/ Đường dùng</th><th>Liều dùng</th><th>Số lô</th><th>NSX</th><th>Ngày điều trị</th><th>Lý do dùng thuốc</th><th>Cải thiện khi ngừng</th><th>Tái xuất hiện khi dùng lại</th></tr>${a.drugs.map((d, i) => `<tr><td class="c">${i + 1}</td><td>${esc(d.name)} ${esc(d.content)}</td><td>${esc(d.route)}</td><td>${esc(d.dose)}</td><td>${esc(d.lot)}</td><td>${esc(d.maker)}</td><td>${dmy(d.startDate)} – ${dmy(d.endDate)}</td><td>${esc(d.reason)}</td><td>${esc(d.improvedOnStop)}</td><td>${esc(d.recurredOnRechallenge)}</td></tr>`).join('')}</table>
       <p><b>D. PHẦN THẨM ĐỊNH ADR CỦA ĐƠN VỊ</b></p><p>Đánh giá mối liên quan giữa thuốc và ADR: ${esc(a.causality ? ADR_CAUSALITY[a.causality] : '')}</p>
       <p><b>E. THÔNG TIN VỀ NGƯỜI BÁO CÁO</b></p><p>Họ tên: ${esc(a.reporter)} — Nghề nghiệp/Chức vụ: ${esc(a.reporter_title)} — Điện thoại: ${esc(a.reporter_phone)}</p><p>Ngày báo cáo: ${dmy(a.report_date)}</p>`);
  };
  const printTongKet = async (): Promise<void> => {
    try {
      const k: AdrTongKet = await tongKetAdr(code, from, to);
      const tbl = (title: string, head: string, rows: { group: string; count: number; pct: number }[]): string =>
        `<p><b>${esc(title)}</b></p><table><tr><th>STT</th><th>${esc(head)}</th><th>Số lượng</th><th>Tỷ lệ (%)</th></tr>${rows.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.group)}</td><td class="r">${r.count}</td><td class="r">${r.pct}</td></tr>`).join('')}</table>`;
      const top = (rows: { group: string; pct: number }[], prefix: string): string => (rows[0] ? `<p><i>Nhận thấy, ${prefix} ${esc(rows[0].group)} chiếm ${rows[0].pct}%.</i></p>` : '');
      printDoc(siteName, 'TỔNG KẾT BÁO CÁO PHẢN ỨNG CÓ HẠI CỦA THUỐC (ADR)', `Từ ${dmy(from)} đến ${dmy(to)} — tổng số ${k.total} báo cáo · TIỂU BAN GIÁM SÁT ADR`,
        tbl('1. Bảng 1: Số lượng báo cáo ADR theo từng tháng', 'Tháng', k.by_month) +
        tbl('2.1 Bảng 2: Thông tin về tuổi bệnh nhân trong các báo cáo ADR', 'Tuổi', k.by_age) + top(k.by_age, 'ADR thường được ghi nhận nhiều nhất ở nhóm đối tượng') +
        tbl('2.2 Bảng 3: Thông tin về giới tính của bệnh nhân', 'Giới tính', k.by_gender) + top(k.by_gender, 'ADR thường được ghi nhận nhiều nhất ở giới') +
        tbl('3.1 Bảng 4: Phân loại báo cáo ADR theo đường dùng thuốc', 'Đường dùng', k.by_route) + top(k.by_route, 'phản ứng có hại xảy ra nhiều nhất khi dùng thuốc bằng đường') +
        tbl('3.2 Bảng 5: Phân loại các nhóm thuốc nghi ngờ gây ADR theo ATC', 'Mã phân loại ATC', k.by_atc) +
        tbl('3.3 Bảng 6: Thuốc nghi ngờ gây ADR ghi nhận nhiều nhất', 'Tên thuốc', k.top_drugs) +
        `<p style="text-align:right;margin-top:20px">.............., ngày ... tháng ... năm ....<br/><b>TIỂU BAN GIÁM SÁT ADR</b></p>`);
    } catch (e) {
      errMsg(e);
    }
  };
  const txt = (k: string, label: string, w = 260, area = false): React.JSX.Element => (
    <F label={label} w={w}>
      {area ? <textarea value={String(f[k] ?? '')} disabled={locked} onChange={(e) => set(k, e.target.value)} style={{ ...IN, height: 40 }} /> : <input value={String(f[k] ?? '')} disabled={locked} onChange={(e) => set(k, e.target.value)} style={IN} />}
    </F>
  );
  const sel2 = (k: string, label: string, opts: Record<string, string>, w = 330): React.JSX.Element => (
    <F label={label} w={w}>
      <select value={String(f[k] ?? '')} disabled={locked} onChange={(e) => set(k, e.target.value)} style={IN}>
        {k === 'causality' ? <option value="">(chưa thẩm định)</option> : null}
        {Object.entries(opts).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </F>
  );
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Danh sách báo cáo ADR" style={{ width: 400 }} right={<button type="button" style={BTN} onClick={() => void printTongKet()}>Tổng kết ADR</button>}>
        <Group gap={6} mb={6}>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ ...IN, width: 130 }} />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ ...IN, width: 130 }} />
        </Group>
        <WsGrid
          height={520}
          rows={list as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={String(f.id ?? '')}
          onRowClick={(r) => setF(toForm(r as unknown as AdrReport))}
          columns={[
            { field: 'report_code', caption: 'Mã báo cáo', width: 100 },
            { field: 'onset_date', caption: 'Ngày x.hiện', width: 75, render: (r) => dmy(r.onset_date as string) },
            { field: 'patient_name', caption: 'Họ tên', width: 130 },
            { field: 'status', caption: 'TT', width: 50, render: (r) => (r.status === 'da_gui' ? 'Đã gửi' : 'Nháp') },
          ]}
        />
      </WsGroup>
      <WsGroup
        title={`Phiếu báo cáo phản ứng có hại của thuốc ${sel ? `— ${sel.report_code}` : '(mới)'}`}
        style={{ flex: 1 }}
        right={
          <Group gap={6}>
            <button type="button" style={BTN} onClick={() => setF(EMPTY_ADR())}>Mới</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={locked} onClick={() => void save()}>Lưu</button>
            {sel && !locked ? <button type="button" style={BTN} onClick={() => window.confirm('Đánh dấu đã gửi báo cáo? Sau đó không sửa được.') && void act(() => sendAdr(code, sel.id), 'Đã đánh dấu gửi')}>Đã gửi</button> : null}
            {sel && !locked ? <button type="button" style={BTN} onClick={() => window.confirm('Xóa báo cáo nháp này?') && void act(async () => { await deleteAdr(code, sel.id); setF(EMPTY_ADR()); }, 'Đã xóa')}>Xóa</button> : null}
            {sel ? <button type="button" style={BTN} onClick={printPhieu}>In phiếu</button> : null}
          </Group>
        }
      >
        {locked ? <Alert color="gray" p={6} mb={6}>Báo cáo đã gửi — chỉ xem / in.</Alert> : null}
        <Text size="xs" fw={700}>Thông tin bệnh nhân</Text>
        <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
          {txt('patientName', 'Họ tên:', 300)}
          <F label="Ngày sinh:" w={210}><input type="date" value={String(f.birthDate ?? '')} disabled={locked} onChange={(e) => set('birthDate', e.target.value)} style={IN} /></F>
          {txt('age', 'Tuổi:', 140)}
          {sel2('gender', 'Giới tính:', { '': '', nam: 'Nam', nu: 'Nữ' }, 180)}
          {txt('weightKg', 'Cân nặng:', 160)}
        </Box>
        <Text size="xs" fw={700} mt={6}>Thông tin về phản ứng có hại</Text>
        <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
          <F label="Ngày x.hiện phản ứng:" w={260}><input type="date" value={String(f.onsetDate ?? '')} disabled={locked} onChange={(e) => set('onsetDate', e.target.value)} style={IN} /></F>
          {txt('onsetAfter', 'Xuất hiện sau:', 300)}
          {txt('description', 'Mô tả biểu hiện:', 640, true)}
          {txt('relatedTests', 'Xét nghiệm liên quan:', 640, true)}
          {txt('history', 'Tiền sử:', 640, true)}
          {txt('handling', 'Cách xử trí:', 640, true)}
          {sel2('severity', 'Mức độ:', ADR_SEVERITY)}
          {sel2('outcome', 'Kết quả sau xử trí:', ADR_OUTCOME)}
          {sel2('causality', 'Thẩm định (WHO):', ADR_CAUSALITY)}
        </Box>
        <Text size="xs" fw={700} mt={6}>Thuốc nghi ngờ gây ADR</Text>
        <WsGrid
          height={150}
          rows={f.drugs.map((d, i) => ({ ...d, __i: i })) as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.__i)}
          columns={(
            [['name', 'Tên thuốc', 180], ['content', 'Hàm lượng', 70], ['route', 'Đường dùng', 90], ['dose', 'Liều dùng', 90], ['lot', 'Số lô', 70], ['startDate', 'Từ ngày', 105], ['endDate', 'Đến ngày', 105], ['improvedOnStop', 'Cải thiện khi ngừng', 90]] as [keyof AdrDrug, string, number][]
          ).map(([k, c, w]) => ({
            field: k, caption: c, width: w,
            render: (r: Record<string, unknown>) => (
              <input type={k.endsWith('Date') ? 'date' : 'text'} value={String(r[k] ?? '')} disabled={locked} onChange={(e) => setDrug(Number(r.__i), k, e.target.value)} style={IN} />
            ),
          }))}
        />
        {!locked ? <button type="button" style={{ ...BTN, marginTop: 4 }} onClick={() => set('drugs', [...f.drugs, { name: '' }])}>+ Thêm thuốc</button> : null}
        <Text size="xs" fw={700} mt={6}>Người báo cáo</Text>
        <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
          {txt('reporter', 'Họ tên:', 260)}
          {txt('reporterTitle', 'Chức vụ:', 220)}
          {txt('reporterPhone', 'Điện thoại:', 200)}
        </Box>
      </WsGroup>
    </Box>
  );
}

// ======================= Thống kê Dược =======================
const TK: Record<string, { title: string; winsoft: string }> = {
  'nhap-hang': { title: 'THỐNG KÊ SỔ NHẬP HÀNG', winsoft: 'frmDuoc_ThongKeSoNhapHang' },
  'su-dung': { title: 'BÁO CÁO & THỐNG KÊ TÌNH HÌNH SỬ DỤNG THUỐC', winsoft: 'frmBaoCao_ThongKeThuocSuDung' },
  'xuat-vtth': { title: 'DANH SÁCH XUẤT VẬT TƯ TIÊU HAO TỦ TRỰC', winsoft: 'frmLab_DS_XuatVTTH_TuTruc' },
};
export function DuocThongKePage(): React.JSX.Element {
  const { kind = 'nhap-hang' } = useParams();
  const { code, siteName } = useCode();
  const now = new Date();
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 1)));
  const [to, setTo] = useState(iso(now));
  const [filter, setFilter] = useState('');
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const meta = TK[kind] || TK['nhap-hang'];
  useEffect(() => {
    setRows([]);
    setTotal(0);
  }, [kind]);
  const run = async (): Promise<void> => {
    try {
      if (kind === 'nhap-hang') {
        const r = await nhapHang(code, from, to, { supplier: filter || undefined });
        setRows(r.rows as unknown as Record<string, unknown>[]);
        setTotal(r.total);
      } else if (kind === 'xuat-vtth') {
        const r = await xuatVtth(code, from, to, filter || undefined);
        setRows(r.rows as unknown as Record<string, unknown>[]);
        setTotal(r.total);
      } else {
        const r = await phanTich(code, 'abc', from, to, { warehouse: filter || undefined });
        setRows([...r.rows].sort((a, b) => a.name.localeCompare(b.name)) as unknown as Record<string, unknown>[]);
        setTotal(r.total);
      }
    } catch (e) {
      errMsg(e);
    }
  };
  const cols: { field: string; caption: string; width: number; align?: 'right'; money?: boolean; date?: boolean }[] =
    kind === 'nhap-hang'
      ? [
          { field: 'doc_date', caption: 'Ngày nhập', width: 80, date: true }, { field: 'doc_number', caption: 'Số phiếu', width: 100 }, { field: 'invoice_no', caption: 'Số HĐ', width: 80 },
          { field: 'supplier', caption: 'Nhà cung cấp', width: 160 }, { field: 'medication_name', caption: 'Tên thuốc', width: 200 }, { field: 'unit', caption: 'ĐVT', width: 50 },
          { field: 'lot_number', caption: 'Số lô', width: 70 }, { field: 'expiry_date', caption: 'Hạn dùng', width: 80, date: true }, { field: 'qty', caption: 'SL', width: 60, align: 'right' },
          { field: 'unit_cost', caption: 'Đơn giá', width: 80, align: 'right', money: true }, { field: 'vat_pct', caption: 'VAT', width: 45, align: 'right' }, { field: 'amount', caption: 'Thành tiền', width: 100, align: 'right', money: true },
        ]
      : kind === 'xuat-vtth'
        ? [
            { field: 'doc_date', caption: 'Ngày xuất', width: 80, date: true }, { field: 'doc_number', caption: 'Số phiếu', width: 100 }, { field: 'warehouse_code', caption: 'Tủ trực', width: 70 },
            { field: 'department_code', caption: 'Khoa', width: 80 }, { field: 'medication_name', caption: 'Vật tư', width: 220 }, { field: 'unit', caption: 'ĐVT', width: 50 },
            { field: 'qty', caption: 'SL', width: 60, align: 'right' }, { field: 'amount', caption: 'Thành tiền', width: 100, align: 'right', money: true }, { field: 'reason', caption: 'Lý do', width: 160 },
          ]
        : [
            { field: 'code', caption: 'Mã', width: 80 }, { field: 'name', caption: 'Tên thuốc', width: 230 }, { field: 'active_ingredient', caption: 'Hoạt chất', width: 160 },
            { field: 'unit', caption: 'ĐVT', width: 50 }, { field: 'qty', caption: 'SL sử dụng', width: 80, align: 'right' }, { field: 'value', caption: 'Giá trị', width: 100, align: 'right', money: true },
            { field: 'pct', caption: 'Tỷ lệ (%)', width: 70, align: 'right' }, { field: 'abc', caption: 'ABC', width: 40 }, { field: 'ven', caption: 'VEN', width: 40 },
          ];
  const cell = (c: (typeof cols)[number], r: Record<string, unknown>): string => (c.money ? money(r[c.field]) : c.date ? dmy(r[c.field] as string) : String(r[c.field] ?? ''));
  const print = (): void =>
    printDoc(siteName, meta.title, `Từ ngày ${dmy(from)} đến ngày ${dmy(to)}`,
      `<table><tr><th>STT</th>${cols.map((c) => `<th>${esc(c.caption)}</th>`).join('')}</tr>${rows.map((r, i) => `<tr><td class="c">${i + 1}</td>${cols.map((c) => `<td${c.align ? ' class="r"' : ''}>${esc(cell(c, r))}</td>`).join('')}</tr>`).join('')}<tr><td colspan="${cols.length}" class="r"><b>Tổng cộng</b></td><td class="r"><b>${money(total)}</b></td></tr></table>`);
  return (
    <WsGroup
      title={`${meta.title} — ${rows.length} dòng · tổng ${money(total)} đ`}
      right={
        <Group gap={6}>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ ...IN, width: 130 }} />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ ...IN, width: 130 }} />
          <input placeholder={kind === 'nhap-hang' ? 'Nhà cung cấp' : kind === 'xuat-vtth' ? 'Mã khoa' : 'Mã kho'} value={filter} onChange={(e) => setFilter(e.target.value)} style={{ ...IN, width: 140 }} />
          <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void run()}>Xem</button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={print}>In</button>
        </Group>
      }
    >
      <WsGrid
        height={560}
        rows={rows}
        rowKey={(_r, i) => String(i)}
        groupBy={kind === 'nhap-hang' ? ['supplier'] : kind === 'xuat-vtth' ? ['department_code'] : undefined}
        columns={cols.map((c) => ({ field: c.field, caption: c.caption, width: c.width, align: c.align, render: (r: Record<string, unknown>) => cell(c, r) }))}
      />
    </WsGroup>
  );
}
