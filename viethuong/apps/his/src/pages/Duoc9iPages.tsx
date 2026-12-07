/**
 * Đợt 9i — Dược (lib/duoc-9i, core /dkb /blt /sst):
 *   LoHanDungPage        /duoc/lo-han                 Cập nhật số lô, hạn dùng (frmDuoc_ShipmentDateEnd)
 *   CapNhatPhieuNhapPage /duoc/cap-nhat-phieu-nhap    Cập nhật phiếu nhập kho đã ghi sổ (frmUpdateInventory)
 *   KeToaBanLePage       /duoc/ke-toa-ban-le/:loai    Kê toa bán lẻ tân dược / đông y (+ phiếu thu) (frmDuoc_XuatBanLe_KeToa*, _DongY_PhieuThu)
 *   DsToaBanLePage       /duoc/toa-ban-le             DS toa bán lẻ, cập nhật thông tin toa (frmDuoc_CapNhatToaThuocBanLe), thu tiền, hủy, in
 *   SaiSotThuocPage      /duoc/sai-sot-thuoc          Phiếu sai sót thuốc + tổng kết (frmPhanTichSST, rptTongKetSST)
 */
import { Alert, Group, Modal, Select, Tabs, Text, Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { coreReq, postCashReceipt } from '../lib/core-api';
import {
  conHan,
  docSstCsv,
  HINH_THUC_SST,
  loHanDs,
  loHanNhatKy,
  loHanSave,
  loHanThayDoi,
  MUC_DO_SST,
  phieuNhapCapNhat,
  phieuNhapDs,
  phieuNhapGet,
  phieuNhapNhatKy,
  SST_CSV_COLS,
  sstDs,
  sstSave,
  sstTongKet,
  sstXoa,
  tamTinhToa,
  tienDongNhap,
  toaCapNhat,
  toaDs,
  toaGet,
  toaHuy,
  toaSave,
  toSstIn,
  type LoaiToa,
  type LoHanLog,
  type LoHanRow,
  type PhieuNhap,
  type PnHeader,
  type PnLine,
  type SstIn,
  type SstRow,
  type SstTongKet,
  type Toa,
  type ToaHeader,
  type ToaLineIn,
} from '../lib/duoc-9i';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
const CELL: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #c3c8cf', width: '100%', boxSizing: 'border-box', padding: '0 3px' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const firstOfMonth = (): string => `${today().slice(0, 8)}01`;
const dmy = (s?: string | null): string => (s ? s.slice(0, 10).split('-').reverse().join('/') : '');
const vn = (iso?: string | null): string => (iso ? new Date(iso).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const money = (v: number | string | null | undefined): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const err = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};
const ok = (m: string): void => {
  showNotification({ color: 'teal', message: m });
};
const doc = (title: string, body: string, landscape = false): string =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4${landscape ? ' landscape' : ''};margin:10mm}body{font:13px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px;vertical-align:top}h3{text-align:center;margin:6px 0}.r{text-align:right}.nb td{border:none;padding:1px 2px}</style><title>${esc(title)}</title></head><body>${body}</body></html>`;

// ============================== Lô / hạn dùng ==============================
export function LoHanDungPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const c = site?.cskcbCode || '';
  const [q, setQ] = useState('');
  const [canHan, setCanHan] = useState<string>('');
  const [rows, setRows] = useState<LoHanRow[]>([]);
  const [edits, setEdits] = useState<Record<string, { lot?: string; exp?: string; mfg?: string }>>({});
  const [lyDo, setLyDo] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<string | null>('lo');
  const [log, setLog] = useState<LoHanLog[]>([]);
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const load = async (): Promise<void> => {
    if (!c) return;
    setBusy(true);
    try {
      setRows(await loHanDs(c, { q: q.trim() || undefined, canHan: canHan ? Number(canHan) : undefined }));
      setEdits({});
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const loadLog = async (): Promise<void> => {
    if (!c) return;
    try {
      setLog(await loHanNhatKy(c, from, to));
    } catch (e) {
      err(e);
    }
  };
  const { list, loi } = useMemo(() => loHanThayDoi(rows, edits), [edits, rows]);
  const save = async (): Promise<void> => {
    if (loi.length) return void showNotification({ color: 'red', message: loi.join('; ') });
    if (!list.length) return void showNotification({ color: 'yellow', message: 'Chưa sửa lô / hạn dùng nào' });
    setBusy(true);
    try {
      const r = await loHanSave(c, list, lyDo.trim());
      ok(`Đã cập nhật ${r.so_lo} lô (${r.so_kho} dòng tồn kho)`);
      setLyDo('');
      await load();
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const t0 = today();
  const set = (r: LoHanRow, k: 'lot' | 'exp' | 'mfg', v: string): void => setEdits((e) => ({ ...e, [`${r.medication_code}|${r.lot_number}`]: { ...e[`${r.medication_code}|${r.lot_number}`], [k]: v } }));
  const view = rows.map((r, i) => {
    const key = `${r.medication_code}|${r.lot_number}`;
    const e = edits[key] || {};
    const ch = conHan(r.expiry_date, t0);
    return {
      _key: key,
      stt: i + 1,
      ma: r.medication_code,
      ten: r.medication_name || '',
      dvt: r.unit || '',
      sodk: r.reg_no || '',
      lo: r.lot_number,
      han: dmy(r.expiry_date),
      con: ch == null ? '' : ch < 0 ? `Hết hạn ${-ch} ngày` : `${ch} ngày`,
      ton: r.qty,
      kho: r.khos.join(', '),
      phieu: r.nhap ? `${r.nhap.doc_number} (${dmy(r.nhap.doc_date)})` : '',
      hd: r.nhap?.invoice_no || '',
      lo_moi: <input style={CELL} value={e.lot ?? r.lot_number} onChange={(x) => set(r, 'lot', x.target.value)} />,
      han_moi: <input type="date" style={CELL} value={e.exp ?? (r.expiry_date || '').slice(0, 10)} onChange={(x) => set(r, 'exp', x.target.value)} />,
      nsx_moi: <input type="date" style={CELL} value={e.mfg ?? (r.mfg_date || '').slice(0, 10)} onChange={(x) => set(r, 'mfg', x.target.value)} />,
      _han: ch,
    };
  });
  return (
    <div style={{ padding: 8 }}>
      <Tabs value={tab} onChange={(v) => { setTab(v); if (v === 'log') void loadLog(); }}>
        <Tabs.List>
          <Tabs.Tab value="lo">Cập nhật lô, hạn dùng</Tabs.Tab>
          <Tabs.Tab value="log">Nhật ký cập nhật</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="lo" pt={6}>
          <WsGroup
            title="Khai báo danh sách thuốc, vật tư y tế — cập nhật số lô, hạn dùng"
            right={
              <Group gap={4}>
                <span style={{ fontSize: 12 }}>Thuốc - VTTH:</span>
                <input style={{ ...INP, width: 200 }} placeholder="Mã / tên thuốc / số lô" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void load()} />
                <select style={INP} value={canHan} onChange={(e) => setCanHan(e.target.value)}>
                  <option value="">— Tất cả hạn —</option>
                  <option value="0">Đã hết hạn</option>
                  <option value="30">Cận hạn ≤ 30 ngày</option>
                  <option value="90">Cận hạn ≤ 90 ngày</option>
                  <option value="180">Cận hạn ≤ 180 ngày</option>
                </select>
                <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>Xem</button>
              </Group>
            }
          >
            <WsGrid
              height="calc(100dvh - 290px)"
              rows={view}
              rowKey={(r) => String(r._key)}
              emptyText="Nhập thuốc / số lô hoặc chọn cận hạn rồi bấm Xem"
              columns={[
                { field: 'stt', caption: 'STT', width: 40, align: 'right' },
                { field: 'ma', caption: 'Mã thuốc', width: 80 },
                { field: 'ten', caption: 'Tên - nội dung', width: 200 },
                { field: 'dvt', caption: 'ĐVT', width: 50 },
                { field: 'sodk', caption: 'Số ĐK', width: 90 },
                { field: 'lo', caption: 'Lô', width: 80 },
                { field: 'han', caption: 'Hạn dùng', width: 80 },
                { field: 'con', caption: 'Còn hạn', width: 100, render: (r) => <span style={{ color: r._han != null && (r._han as number) < 0 ? '#c00' : r._han != null && (r._han as number) <= 90 ? '#b45309' : undefined }}>{String(r.con)}</span> },
                { field: 'ton', caption: 'Tồn', width: 60, align: 'right' },
                { field: 'kho', caption: 'Kho', width: 70 },
                { field: 'phieu', caption: 'Mã Ph. Nhập (Ng. nhập)', width: 170 },
                { field: 'hd', caption: 'Số HĐ', width: 70 },
                { field: 'lo_moi', caption: 'Lô mới', width: 100, render: (r) => r.lo_moi as React.ReactNode },
                { field: 'han_moi', caption: 'Hạn dùng mới', width: 120, render: (r) => r.han_moi as React.ReactNode },
                { field: 'nsx_moi', caption: 'Ngày SX', width: 120, render: (r) => r.nsx_moi as React.ReactNode },
              ]}
            />
            <Group gap={6} mt={6}>
              <Text size="xs">{rows.length} lô · đang sửa {list.length}</Text>
              {loi.length > 0 && <Text size="xs" c="red">{loi[0]}</Text>}
              <input style={{ ...INP, width: 260 }} placeholder="Lý do (in nhầm nhãn, NCC đổi lô…)" value={lyDo} onChange={(e) => setLyDo(e.target.value)} />
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy || !list.length} onClick={() => void save()}>Cập nhật</button>
              <Text size="xs" c="dimmed">Đổi lô áp dụng cho mọi kho của cơ sở, thẻ kho và dòng phiếu nhập; đổi sang lô đã có thì gộp tồn.</Text>
            </Group>
          </WsGroup>
        </Tabs.Panel>
        <Tabs.Panel value="log" pt={6}>
          <WsGroup
            title="Nhật ký cập nhật lô, hạn dùng"
            right={
              <Group gap={4}>
                <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
                <span style={{ fontSize: 12 }}>~</span>
                <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
                <button type="button" style={BTN} onClick={() => void loadLog()}>Xem</button>
              </Group>
            }
          >
            <WsGrid
              height="calc(100dvh - 240px)"
              rows={log.map((r) => ({ _key: String(r.id), luc: vn(r.created_at), ma: r.medication_code, ten: r.medication_name || '', lo: r.lot_old === r.lot_new ? r.lot_old : `${r.lot_old} → ${r.lot_new}`, han: `${dmy(r.exp_old)} → ${dmy(r.exp_new)}`, kho: r.so_kho, ly_do: r.ly_do || '', nguoi: r.created_by || '' }))}
              rowKey={(r) => String(r._key)}
              columns={[
                { field: 'luc', caption: 'Thời điểm', width: 120 },
                { field: 'ma', caption: 'Mã thuốc', width: 80 },
                { field: 'ten', caption: 'Tên thuốc', width: 200 },
                { field: 'lo', caption: 'Lô', width: 140 },
                { field: 'han', caption: 'Hạn dùng', width: 170 },
                { field: 'kho', caption: 'Số kho', width: 60, align: 'right' },
                { field: 'ly_do', caption: 'Lý do', width: 200 },
                { field: 'nguoi', caption: 'Người cập nhật', width: 120 },
              ]}
            />
          </WsGroup>
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}

// ============================== Cập nhật phiếu nhập ==============================
const HDR_FIELDS: [keyof PnHeader, string, keyof PhieuNhap][] = [
  ['invoiceNo', 'Số hóa đơn', 'invoice_no'],
  ['invoiceSymbol', 'Ký hiệu', 'invoice_symbol'],
  ['invoiceForm', 'Mẫu số', 'invoice_form'],
  ['invoiceDate', 'Ngày HĐ', 'invoice_date'],
  ['supplierCode', 'Mã NCC', 'supplier_code'],
  ['supplierName', 'Nhà cung cấp', 'supplier_name'],
  ['shipper', 'Người giao', 'shipper'],
  ['note', 'Ghi chú', 'note'],
];
const LINE_FIELDS: [keyof PnLine, string, string][] = [
  ['unitCost', 'Giá mua', 'unit_cost'],
  ['discountPct', 'CK %', 'discount_pct'],
  ['vatPct', '% VAT', 'vat_pct'],
  ['sellPrice', 'Giá DV', 'sell_price'],
  ['bhytPrice', 'Giá BHYT', 'bhyt_price'],
  ['regNo', 'Số ĐK GP', 'reg_no'],
];

export function CapNhatPhieuNhapPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const c = site?.cskcbCode || '';
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [list, setList] = useState<PhieuNhap[]>([]);
  const [sel, setSel] = useState<PhieuNhap>();
  const [hdr, setHdr] = useState<PnHeader>({});
  const [ln, setLn] = useState<Record<string, PnLine>>({});
  const [lyDo, setLyDo] = useState('');
  const [log, setLog] = useState<Awaited<ReturnType<typeof phieuNhapNhatKy>>>([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!c) return;
    try {
      setList(await phieuNhapDs(c, from, to));
    } catch (e) {
      err(e);
    }
  }, [c, from, to]);
  useEffect(() => {
    void load();
  }, [load]);
  const open = async (id: string): Promise<void> => {
    try {
      const [p, l] = await Promise.all([phieuNhapGet(c, id), phieuNhapNhatKy(c, id)]);
      setSel(p);
      setHdr(Object.fromEntries(HDR_FIELDS.map(([k, , col]) => [k, String(p[col] ?? '').slice(0, k === 'invoiceDate' ? 10 : undefined)])));
      setLn({});
      setLog(l);
    } catch (e) {
      err(e);
    }
  };
  const save = async (): Promise<void> => {
    if (!sel) return;
    if (!lyDo.trim()) return void showNotification({ color: 'red', message: 'Nhập lý do cập nhật' });
    setBusy(true);
    try {
      const header: PnHeader = {};
      for (const [k, , col] of HDR_FIELDS) if ((hdr[k] ?? '') !== String(sel[col] ?? '').slice(0, k === 'invoiceDate' ? 10 : undefined)) header[k] = hdr[k] ?? '';
      const r = await phieuNhapCapNhat(c, sel.id, header, Object.values(ln), lyDo.trim());
      ok(`Đã cập nhật ${r.doi} mục`);
      setLyDo('');
      await open(sel.id);
      await load();
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const lines = (sel?.lines || []).map((l) => {
    const e = ln[l.id] || { id: l.id };
    const cur = { ...l, unit_cost: e.unitCost ?? l.unit_cost, vat_pct: e.vatPct ?? l.vat_pct, discount_pct: e.discountPct ?? l.discount_pct };
    return { l, e, t: tienDongNhap(cur) };
  });
  const tong = lines.reduce((a, x) => ({ truoc: a.truoc + x.t.truoc, ck: a.ck + x.t.ck, vat: a.vat + x.t.vat, sau: a.sau + x.t.sau }), { truoc: 0, ck: 0, vat: 0, sau: 0 });
  const setLine = (id: string, k: keyof PnLine, v: string): void =>
    setLn((m) => ({ ...m, [id]: { ...(m[id] || { id }), [k]: k === 'regNo' ? v : v === '' ? 0 : Number(v) } }));
  return (
    <div style={{ padding: 8, display: 'grid', gridTemplateColumns: '360px 1fr', gap: 8 }}>
      <WsGroup
        title="Phiếu nhập kho đã ghi sổ"
        right={
          <Group gap={4}>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
          </Group>
        }
      >
        <WsGrid
          height="calc(100dvh - 150px)"
          rows={list.map((p) => ({ _key: p.id, so: p.doc_number, ngay: dmy(p.doc_date), kho: p.warehouse_code, ncc: p.supplier_name || '', hd: p.invoice_no || '', tien: money(p.amount) }))}
          rowKey={(r) => String(r._key)}
          selectedKey={sel?.id}
          onRowClick={(r) => void open(String(r._key))}
          columns={[
            { field: 'so', caption: 'Số phiếu', width: 110 },
            { field: 'ngay', caption: 'Ngày nhập', width: 75 },
            { field: 'kho', caption: 'Kho', width: 45 },
            { field: 'ncc', caption: 'Nhà CC', width: 110 },
            { field: 'hd', caption: 'Hóa đơn', width: 70 },
            { field: 'tien', caption: 'Tiền', width: 80, align: 'right' },
          ]}
        />
      </WsGroup>
      <WsGroup title={sel ? `Cập nhật phiếu nhập ${sel.doc_number} — ngày ${dmy(sel.doc_date)} — kho ${sel.warehouse_code}` : 'Cập nhật phiếu nhập kho'}>
        {!sel ? (
          <Text size="xs">Chọn phiếu bên trái. Sửa hóa đơn, nhà cung cấp, giá mua / CK / VAT / giá bán / giá BHYT / số ĐK — giá vốn và giá bán của lô cập nhật theo. Không sửa số lượng (dùng phiếu điều chỉnh / hoàn trả); không sửa phiếu thuộc kỳ kho đã chốt.</Text>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 6 }}>
              {HDR_FIELDS.map(([k, label]) => (
                <label key={k} style={{ fontSize: 12 }}>
                  {label}
                  <input type={k === 'invoiceDate' ? 'date' : 'text'} style={{ ...CELL, height: 24 }} value={hdr[k] ?? ''} onChange={(e) => setHdr((h) => ({ ...h, [k]: e.target.value }))} />
                </label>
              ))}
            </div>
            <div style={{ maxHeight: 'calc(100dvh - 330px)', overflow: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', fontSize: 12, width: '100%' }}>
                <thead style={{ position: 'sticky', top: 0, background: '#dfe8f6' }}>
                  <tr>
                    {['#', 'Mã', 'Tên thuốc', 'Lô', 'Hạn', 'SL', ...LINE_FIELDS.map((f) => f[1]), 'T.T trước thuế', 'TT CK', 'Tiền VAT', 'T.T sau thuế', 'Giá vốn'].map((h) => (
                      <th key={h} style={{ border: '1px solid #c3c8cf', padding: '2px 4px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lines.map(({ l, e, t }) => (
                    <tr key={l.id}>
                      <td style={{ border: '1px solid #e2e5e9' }}>{l.line_no}</td>
                      <td style={{ border: '1px solid #e2e5e9' }}>{l.medication_code}</td>
                      <td style={{ border: '1px solid #e2e5e9' }}>{l.medication_name}</td>
                      <td style={{ border: '1px solid #e2e5e9' }}>{l.lot_number}</td>
                      <td style={{ border: '1px solid #e2e5e9' }}>{dmy(l.expiry_date)}</td>
                      <td style={{ border: '1px solid #e2e5e9', textAlign: 'right' }}>{Number(l.qty)}</td>
                      {LINE_FIELDS.map(([k, , col]) => (
                        <td key={k} style={{ border: '1px solid #e2e5e9', width: k === 'regNo' ? 90 : 70 }}>
                          <input
                            style={{ ...CELL, textAlign: k === 'regNo' ? 'left' : 'right' }}
                            type={k === 'regNo' ? 'text' : 'number'}
                            value={String(e[k] ?? (l as unknown as Record<string, unknown>)[col] ?? '')}
                            onChange={(x) => setLine(l.id, k, x.target.value)}
                          />
                        </td>
                      ))}
                      <td style={{ border: '1px solid #e2e5e9', textAlign: 'right' }}>{money(t.truoc)}</td>
                      <td style={{ border: '1px solid #e2e5e9', textAlign: 'right' }}>{money(t.ck)}</td>
                      <td style={{ border: '1px solid #e2e5e9', textAlign: 'right' }}>{money(t.vat)}</td>
                      <td style={{ border: '1px solid #e2e5e9', textAlign: 'right' }}>{money(t.sau)}</td>
                      <td style={{ border: '1px solid #e2e5e9', textAlign: 'right' }}>{t.giaVon.toLocaleString('vi-VN')}</td>
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 600 }}>
                    <td colSpan={12} style={{ textAlign: 'right' }}>Tổng</td>
                    <td style={{ textAlign: 'right' }}>{money(tong.truoc)}</td>
                    <td style={{ textAlign: 'right' }}>{money(tong.ck)}</td>
                    <td style={{ textAlign: 'right' }}>{money(tong.vat)}</td>
                    <td style={{ textAlign: 'right' }}>{money(tong.sau)}</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
            <Group gap={6} mt={6}>
              <input style={{ ...INP, width: 300 }} placeholder="Lý do cập nhật (bắt buộc)" value={lyDo} onChange={(e) => setLyDo(e.target.value)} />
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void save()}>Lưu cập nhật</button>
            </Group>
            {log.length > 0 && (
              <div style={{ marginTop: 6, fontSize: 12 }}>
                <b>Lịch sử cập nhật</b>
                {log.map((g) => (
                  <div key={g.id}>
                    {vn(g.created_at)} · {g.created_by || ''} · {g.ly_do}: {Object.entries(g.sau).map(([k, v]) => `${k} ${JSON.stringify(g.truoc[k])} → ${JSON.stringify(v)}`).join('; ')}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </WsGroup>
    </div>
  );
}

// ============================== Kê toa bán lẻ ==============================
type ThuocKho = { code: string; name: string; unit: string; ton: number; gia: number };
type LineDraft = ToaLineIn & { _k: number; giaBan?: number };

function printToa(t: Toa, siteName: string): string {
  const dy = t.loai === 'dong-y';
  const rows = (t.lines || [])
    .map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.medication_name)}</td><td>${esc(l.unit)}</td>${dy ? `<td class="r">${Number(l.luong_thang)}</td>` : ''}<td class="r">${Number(l.qty)}</td><td class="r">${money(l.don_gia)}</td><td class="r">${money(l.thanh_tien)}</td><td>${esc(l.cach_dung)}</td></tr>`)
    .join('');
  return doc(
    `Toa ${t.so_phieu}`,
    `<b>${esc(siteName)}</b><h3>${dy ? 'TOA THUỐC ĐÔNG Y (BÁN LẺ)' : 'TOA THUỐC BÁN LẺ'}</h3><div style="text-align:center">Số phiếu: ${esc(t.so_phieu)}${t.so_hd ? ` · Số HĐ: ${esc(t.so_hd)}` : ''}${t.so_hieu ? ` · Số hiệu: ${esc(t.so_hieu)}` : ''}</div>
<table class="nb"><tr><td>Họ tên: <b>${esc(t.ho_ten)}</b></td><td>Năm sinh: ${esc(t.nam_sinh)}</td><td>Giới: ${t.gioi === 'nam' ? 'Nam' : t.gioi === 'nu' ? 'Nữ' : ''}</td></tr><tr><td colspan="2">Địa chỉ: ${esc(t.dia_chi)}</td><td>ĐT: ${esc(t.sdt)}</td></tr><tr><td colspan="3">Chẩn đoán: ${esc(t.chan_doan)}</td></tr></table>
<table><tr><th>STT</th><th>Tên thuốc</th><th>ĐVT</th>${dy ? '<th>Lượng / thang</th>' : ''}<th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th>Cách dùng</th></tr>${rows}<tr><td colspan="${dy ? 6 : 5}" class="r"><b>Tổng cộng</b></td><td class="r"><b>${money(t.tong_tien)}</b></td><td></td></tr></table>
${dy ? `<p>Số thang: <b>${t.so_thang}</b>${t.cach_sac ? ` · Cách sắc / uống: ${esc(t.cach_sac)}` : ''}</p>` : ''}${t.ghi_chu ? `<p>Ghi chú: ${esc(t.ghi_chu)}</p>` : ''}
<table class="nb" style="margin-top:12px"><tr><td style="text-align:center;width:50%">Người mua</td><td style="text-align:center">Ngày ${dmy(t.created_at.slice(0, 10))}<br>${t.bac_si ? 'Bác sĩ / người bán' : 'Người bán'}<br><br><br>${esc(t.bac_si || '')}</td></tr></table>`
  );
}

async function thuTienToa(c: string, t: Toa): Promise<Toa> {
  const r = await postCashReceipt({
    cskcbCode: c,
    amount: t.tong_tien,
    method: 'tien-mat',
    patientDisplay: t.ho_ten,
    bookType: 'thu',
    symbol: 'PT',
    lines: (t.lines || []).map((l) => ({ name: l.medication_name || l.medication_code, qty: l.qty, amount: l.thanh_tien, patient: l.thanh_tien })),
  });
  return toaCapNhat(c, t.id, { receiptNo: r.receiptNo });
}

export function KeToaBanLePage(): React.JSX.Element {
  const { site } = useActiveSite();
  const navigate = useNavigate();
  const c = site?.cskcbCode || '';
  const loai = (useParams().loai === 'dong-y' ? 'dong-y' : 'tan-duoc') as LoaiToa;
  const dy = loai === 'dong-y';
  const [kho, setKho] = useState('le');
  const [thuoc, setThuoc] = useState<ThuocKho[]>([]);
  const [h, setH] = useState<ToaHeader>({ loai, soThang: 1 });
  const [lines, setLines] = useState<LineDraft[]>([{ _k: 1, medicationCode: '' }]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    setH({ loai, soThang: dy ? 7 : 1 });
    setLines([{ _k: Date.now(), medicationCode: '' }]);
  }, [dy, loai]);
  useEffect(() => {
    if (!c) return;
    void (async () => {
      try {
        const lots = await coreReq<{ medication_code: string; medication_name: string | null; unit: string | null; qty_on_hand: string | number; sell_price: string | number; expiry_date: string | null }[]>('GET', `/duoc/lots?${new URLSearchParams({ cskcbCode: c, warehouse: kho })}`);
        const t0 = today();
        const m = new Map<string, ThuocKho & { exp: string }>();
        for (const l of lots) {
          if (l.expiry_date && l.expiry_date.slice(0, 10) < t0) continue;
          const o = m.get(l.medication_code);
          const exp = (l.expiry_date || '9999').slice(0, 10);
          if (!o) m.set(l.medication_code, { code: l.medication_code, name: l.medication_name || l.medication_code, unit: l.unit || '', ton: Number(l.qty_on_hand), gia: Number(l.sell_price), exp });
          else {
            o.ton += Number(l.qty_on_hand);
            if (exp < o.exp) Object.assign(o, { exp, gia: Number(l.sell_price) });
          }
        }
        setThuoc([...m.values()].sort((a, b) => a.name.localeCompare(b.name, 'vi')));
      } catch (e) {
        err(e);
      }
    })();
  }, [c, kho]);
  const byCode = useMemo(() => new Map(thuoc.map((t) => [t.code, t])), [thuoc]);
  const opts = useMemo(() => thuoc.map((t) => ({ value: t.code, label: `${t.name} — tồn ${t.ton} ${t.unit} — ${money(t.gia)}đ` })), [thuoc]);
  const tt = tamTinhToa(loai, Number(h.soThang) || 0, lines.map((l) => ({ ...l, giaBan: byCode.get(l.medicationCode)?.gia })));
  const setLine = (k: number, patch: Partial<LineDraft>): void => setLines((ls) => {
    const next = ls.map((l) => (l._k === k ? { ...l, ...patch } : l));
    return next[next.length - 1].medicationCode ? [...next, { _k: Date.now(), medicationCode: '' }] : next;
  });
  const submit = async (thu: boolean): Promise<void> => {
    if (tt.loi.length) return void showNotification({ color: 'red', message: tt.loi.join('; ') });
    for (const r of tt.rows) {
      const t = byCode.get(r.code);
      if (t && r.qty > t.ton) return void showNotification({ color: 'red', message: `${t.name}: tồn ${t.ton} < ${r.qty}` });
    }
    setBusy(true);
    try {
      let toa = await toaSave(c, { ...h, loai, warehouseCode: kho }, lines.filter((l) => l.medicationCode).map(({ _k, giaBan, ...l }) => ({ ...l, name: byCode.get(l.medicationCode)?.name, unit: byCode.get(l.medicationCode)?.unit })));
      if (thu && toa.tong_tien > 0) toa = await thuTienToa(c, toa);
      ok(`Đã lưu toa ${toa.so_phieu}${toa.receipt_no ? ` · phiếu thu ${toa.receipt_no}` : ''} · ${money(toa.tong_tien)}đ`);
      setPreview(printToa(toa, site?.organizationRef.display || ''));
      setLines([{ _k: Date.now(), medicationCode: '' }]);
      setH({ loai, soThang: dy ? 7 : 1 });
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const F = (k: keyof ToaHeader, label: string, w = 1, type = 'text'): React.JSX.Element => (
    <label style={{ fontSize: 12, gridColumn: `span ${w}` }}>
      {label}
      <input type={type} style={{ ...CELL, height: 24 }} value={String(h[k] ?? '')} onChange={(e) => setH((x) => ({ ...x, [k]: type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value }))} />
    </label>
  );
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title={dy ? 'NT | Kê toa đông y (bán lẻ)' : 'NT | Kê toa bán lẻ'}
        right={
          <Group gap={4}>
            <button type="button" style={BTN} onClick={() => navigate(`/duoc/ke-toa-ban-le/${dy ? 'tan-duoc' : 'dong-y'}`)}>{dy ? '→ Toa tân dược' : '→ Toa đông y'}</button>
            <button type="button" style={BTN} onClick={() => navigate('/duoc/toa-ban-le')}>DS toa bán lẻ</button>
            <span style={{ fontSize: 12 }}>Kho:</span>
            <input style={{ ...INP, width: 70 }} value={kho} onChange={(e) => setKho(e.target.value.trim())} />
          </Group>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4, marginBottom: 6 }}>
          {F('hoTen', 'Họ & tên', 2)}
          {F('namSinh', 'N.Sinh', 1, 'number')}
          <label style={{ fontSize: 12 }}>
            Giới tính
            <select style={{ ...CELL, height: 24 }} value={h.gioi || ''} onChange={(e) => setH((x) => ({ ...x, gioi: e.target.value as ToaHeader['gioi'] }))}>
              <option value="" />
              <option value="nam">Nam</option>
              <option value="nu">Nữ</option>
            </select>
          </label>
          {F('sdt', 'Điện thoại')}
          {F('bacSi', 'Bác sỹ')}
          {F('diaChi', 'Địa chỉ', 3)}
          {F('chanDoan', 'Chẩn đoán', 3)}
          {dy && F('soThang', 'Số thang', 1, 'number')}
          {dy && F('cachSac', 'Cách sắc / uống', 3)}
          {F('soHd', 'Số HĐ')}
          {F('soHieu', 'Số hiệu')}
          {F('ghiChu', 'Ghi chú', dy ? 6 : 4)}
        </div>
        <table style={{ borderCollapse: 'collapse', fontSize: 12, width: '100%' }}>
          <thead style={{ background: '#dfe8f6' }}>
            <tr>
              {['#', 'Thuốc (tồn còn hạn, giá FEFO)', 'ĐVT', dy ? 'Lượng / thang' : 'Số lượng', dy ? 'Tổng lượng' : '', 'Đơn giá (trống = giá lô)', 'Thành tiền', 'Cách dùng', ''].filter((x, i) => x || i === 8).map((x, i) => (
                <th key={`${x}${i}`} style={{ border: '1px solid #c3c8cf', padding: '2px 4px' }}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => {
              const t = byCode.get(l.medicationCode);
              const r = tt.rows.find((x) => x.code === l.medicationCode);
              return (
                <tr key={l._k}>
                  <td style={{ width: 24 }}>{i + 1}</td>
                  <td style={{ width: 420 }}>
                    <Select size="xs" searchable data={opts} value={l.medicationCode || null} onChange={(v) => setLine(l._k, { medicationCode: v || '' })} placeholder="Gõ tên thuốc…" nothingFoundMessage="Không có tồn" />
                  </td>
                  <td style={{ width: 50 }}>{t?.unit}</td>
                  <td style={{ width: 80 }}>
                    <input type="number" style={{ ...CELL, textAlign: 'right' }} value={String((dy ? l.luongThang : l.qty) ?? '')} onChange={(e) => setLine(l._k, dy ? { luongThang: Number(e.target.value) } : { qty: Number(e.target.value) })} />
                  </td>
                  {dy && <td style={{ width: 70, textAlign: 'right' }}>{r?.qty || ''}</td>}
                  <td style={{ width: 110 }}>
                    <input type="number" style={{ ...CELL, textAlign: 'right' }} placeholder={t ? String(t.gia) : ''} value={String(l.donGia ?? '')} onChange={(e) => setLine(l._k, { donGia: e.target.value === '' ? '' : Number(e.target.value) })} />
                  </td>
                  <td style={{ width: 90, textAlign: 'right' }}>{r ? money(r.tien) : ''}</td>
                  <td>
                    <input style={CELL} value={l.cachDung || ''} onChange={(e) => setLine(l._k, { cachDung: e.target.value })} placeholder={dy ? '' : 'Ngày uống … lần, mỗi lần …'} />
                  </td>
                  <td style={{ width: 24 }}>
                    {l.medicationCode && (
                      <button type="button" style={{ ...BTN, padding: '0 6px' }} onClick={() => setLines((ls) => ls.filter((x) => x._k !== l._k))}>×</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Group gap={6} mt={8}>
          <Text size="sm" fw={700}>Tổng tiền: {money(tt.tong)}đ</Text>
          {tt.loi.length > 0 && lines.some((l) => l.medicationCode) && <Text size="xs" c="red">{tt.loi[0]}</Text>}
          <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void submit(false)}>Lưu toa (xuất kho)</button>
          <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void submit(true)}>Lưu toa &amp;&amp; Xuất phiếu thu</button>
        </Group>
        <Text size="xs" c="dimmed" mt={4}>Xuất kho theo lô hết hạn trước (bỏ lô đã hết hạn); toa chưa thu tiền thu sau ở “DS toa bán lẻ”.</Text>
      </WsGroup>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title="Toa thuốc bán lẻ" html={preview || ''} fileName="ToaBanLe" />
    </div>
  );
}

export function DsToaBanLePage(): React.JSX.Element {
  const { site } = useActiveSite();
  const navigate = useNavigate();
  const c = site?.cskcbCode || '';
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [q, setQ] = useState('');
  const [chuaThu, setChuaThu] = useState(false);
  const [rows, setRows] = useState<Toa[]>([]);
  const [sel, setSel] = useState<Toa>();
  const [edit, setEdit] = useState<Toa>();
  const [huy, setHuy] = useState<Toa>();
  const [lyDo, setLyDo] = useState('');
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!c) return;
    try {
      setRows(await toaDs(c, from, to, { q: q.trim() || undefined, chuaThu }));
    } catch (e) {
      err(e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, chuaThu, from, to]);
  useEffect(() => {
    void load();
  }, [load]);
  const pick = async (id: string): Promise<void> => {
    try {
      setSel(await toaGet(c, id));
    } catch (e) {
      err(e);
    }
  };
  const act = async (f: () => Promise<unknown>, msg: string): Promise<void> => {
    setBusy(true);
    try {
      await f();
      ok(msg);
      await load();
      if (sel) await pick(sel.id);
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const tong = rows.filter((r) => r.status === 'da-ban').reduce((a, r) => a + Number(r.tong_tien), 0);
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="Danh sách toa xuất bán lẻ"
        right={
          <Group gap={4}>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            <input style={{ ...INP, width: 160 }} placeholder="Số phiếu / tên / SĐT" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void load()} />
            <label style={{ fontSize: 12 }}><input type="checkbox" checked={chuaThu} onChange={(e) => setChuaThu(e.target.checked)} /> Chưa thu tiền</label>
            <button type="button" style={BTN} onClick={() => void load()}>Xem</button>
            <button type="button" style={BTN} onClick={() => navigate('/duoc/ke-toa-ban-le/tan-duoc')}>+ Toa tân dược</button>
            <button type="button" style={BTN} onClick={() => navigate('/duoc/ke-toa-ban-le/dong-y')}>+ Toa đông y</button>
            <button type="button" style={BTN} onClick={() => downloadCsv(`ToaBanLe_${from}_${to}.csv`, toCsv(['Số phiếu', 'Ngày', 'Loại', 'Họ tên', 'Năm sinh', 'SĐT', 'Bác sĩ', 'Chẩn đoán', 'Số thuốc', 'Tổng tiền', 'Phiếu thu', 'Trạng thái'], rows.map((r) => [r.so_phieu, vn(r.created_at), r.loai === 'dong-y' ? 'Đông y' : 'Tân dược', r.ho_ten, r.nam_sinh ?? '', r.sdt || '', r.bac_si || '', r.chan_doan || '', r.so_thuoc ?? 0, Number(r.tong_tien), r.receipt_no || '', r.status === 'huy' ? 'Đã hủy' : 'Đã bán'])))}>Xuất Excel</button>
          </Group>
        }
      >
        <WsGrid
          height="calc(100dvh - 330px)"
          rows={rows.map((r) => ({ _key: r.id, so: r.so_phieu, luc: vn(r.created_at), loai: r.loai === 'dong-y' ? `Đông y (${r.so_thang} thang)` : 'Tân dược', ten: r.ho_ten, ns: r.nam_sinh ?? '', sdt: r.sdt || '', bs: r.bac_si || '', cd: r.chan_doan || '', n: r.so_thuoc ?? 0, tien: money(r.tong_tien), pt: r.receipt_no || '', tt: r.status === 'huy' ? `Đã hủy: ${r.ly_do_huy || ''}` : r.receipt_no ? 'Đã thu' : 'Chưa thu' }))}
          rowKey={(r) => String(r._key)}
          selectedKey={sel?.id}
          onRowClick={(r) => void pick(String(r._key))}
          columns={[
            { field: 'so', caption: 'Số phiếu', width: 90 },
            { field: 'luc', caption: 'Ngày', width: 110 },
            { field: 'loai', caption: 'Loại toa', width: 110 },
            { field: 'ten', caption: 'Họ tên', width: 150 },
            { field: 'ns', caption: 'N.Sinh', width: 50 },
            { field: 'sdt', caption: 'SĐT', width: 90 },
            { field: 'bs', caption: 'Bác sỹ', width: 100 },
            { field: 'cd', caption: 'Chẩn đoán', width: 160 },
            { field: 'n', caption: 'Số thuốc', width: 55, align: 'right' },
            { field: 'tien', caption: 'Tổng tiền', width: 80, align: 'right' },
            { field: 'pt', caption: 'Phiếu thu', width: 100 },
            { field: 'tt', caption: 'Trạng thái', width: 120 },
          ]}
        />
        <Group gap={6} mt={6}>
          <Text size="xs">{rows.length} toa · doanh thu {money(tong)}đ</Text>
          <button type="button" style={BTN} disabled={!sel} onClick={() => sel && setPreview(printToa(sel, site?.organizationRef.display || ''))}>In toa</button>
          <button type="button" style={BTN} disabled={!sel || sel.status === 'huy'} onClick={() => sel && setEdit(sel)}>Cập nhật thông tin toa</button>
          <button type="button" style={BTN} disabled={busy || !sel || sel.status === 'huy' || !!sel.receipt_no || !(sel.tong_tien > 0)} onClick={() => sel && void act(() => thuTienToa(c, sel), `Đã thu tiền toa ${sel.so_phieu}`)}>Thu tiền (xuất phiếu thu)</button>
          <button type="button" style={{ ...BTN, color: '#b91c1c' }} disabled={!sel || sel.status === 'huy' || !!sel.receipt_no} onClick={() => { setLyDo(''); setHuy(sel); }}>Hủy toa</button>
        </Group>
        {sel && (
          <div style={{ fontSize: 12, marginTop: 6 }}>
            <b>{sel.so_phieu}</b> · {sel.ho_ten} · {(sel.lines || []).map((l) => `${l.medication_name} ${Number(l.qty)} ${l.unit || ''} (${l.allocations.map((a) => `lô ${a.lot}: ${a.qty}`).join(', ')})`).join(' · ')}
          </div>
        )}
      </WsGroup>
      <Modal opened={!!edit} onClose={() => setEdit(undefined)} title={`Cập nhật thông tin toa xuất bán lẻ — ${edit?.so_phieu || ''}`} size="lg">
        {edit && <ToaInfoForm toa={edit} busy={busy} onSave={(t) => void act(async () => { await toaCapNhat(c, edit.id, { toa: t }); setEdit(undefined); }, 'Đã lưu thông tin toa')} />}
      </Modal>
      <Modal opened={!!huy} onClose={() => setHuy(undefined)} title={`Hủy toa ${huy?.so_phieu || ''}`}>
        <Text size="xs" mb={4}>Thuốc trả lại đúng lô đã xuất. Toa đã thu tiền phải hủy / hoàn phiếu thu trước.</Text>
        <Textarea label="Lý do hủy" value={lyDo} onChange={(e) => setLyDo(e.currentTarget.value)} autosize minRows={2} />
        <Group justify="flex-end" mt={8}>
          <button type="button" style={{ ...BTN, color: '#b91c1c' }} disabled={busy || !lyDo.trim()} onClick={() => huy && void act(async () => { await toaHuy(c, huy.id, lyDo.trim()); setHuy(undefined); }, 'Đã hủy toa, trả tồn kho')}>Xác nhận hủy</button>
        </Group>
      </Modal>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title="Toa thuốc bán lẻ" html={preview || ''} fileName="ToaBanLe" />
    </div>
  );
}

function ToaInfoForm(props: { toa: Toa; busy: boolean; onSave: (t: Partial<ToaHeader>) => void }): React.JSX.Element {
  const t = props.toa;
  const [f, setF] = useState<Partial<ToaHeader>>({ hoTen: t.ho_ten, namSinh: t.nam_sinh ?? '', gioi: (t.gioi as ToaHeader['gioi']) || '', diaChi: t.dia_chi || '', sdt: t.sdt || '', bacSi: t.bac_si || '', chanDoan: t.chan_doan || '', ghiChu: t.ghi_chu || '', soHd: t.so_hd || '', soHieu: t.so_hieu || '', ...(t.loai === 'dong-y' ? { cachSac: t.cach_sac || '' } : {}) });
  const T = (k: keyof ToaHeader, label: string): React.JSX.Element => <TextInput size="xs" label={label} value={String(f[k] ?? '')} onChange={(e) => setF((x) => ({ ...x, [k]: e.currentTarget.value }))} />;
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {T('soHieu', 'Số hiệu')}
        {T('soHd', 'Số HĐ')}
        {T('hoTen', 'Họ & tên')}
        <TextInput size="xs" label="N.Sinh" value={String(f.namSinh ?? '')} onChange={(e) => setF((x) => ({ ...x, namSinh: e.currentTarget.value === '' ? '' : Number(e.currentTarget.value) }))} />
        <Select size="xs" label="Giới tính" data={[{ value: 'nam', label: 'Nam' }, { value: 'nu', label: 'Nữ' }]} value={f.gioi || null} onChange={(v) => setF((x) => ({ ...x, gioi: (v || '') as ToaHeader['gioi'] }))} clearable />
        {T('sdt', 'Điện thoại')}
        {T('diaChi', 'Địa chỉ')}
        {T('bacSi', 'Bác sỹ')}
        {T('chanDoan', 'Chẩn đoán')}
        {t.loai === 'dong-y' && T('cachSac', 'Cách sắc / uống')}
        {T('ghiChu', 'Ghi chú')}
      </div>
      <Alert mt={8} color="gray" p={6}><Text size="xs">Chỉ sửa thông tin hành chính của toa; thuốc, số lượng, tiền giữ nguyên.</Text></Alert>
      <Group justify="flex-end" mt={8}>
        <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={props.busy} onClick={() => props.onSave(f)}>Lưu thông tin</button>
      </Group>
    </>
  );
}

// ============================== Sai sót thuốc ==============================
const SST_EMPTY = (): SstIn => ({ ngayBaoCao: today(), hinhThuc: 'ke-don', mucDo: 'B', capBaoCao: 'tu-nguyen' });

function printTongKetSst(tk: SstTongKet, siteName: string): string {
  const tbl = (title: string, head: string, rows: { group: string; count: number; pct: number }[]): string =>
    `<p><b>${title}</b></p><table><tr><th>STT</th><th>${head}</th><th>Số trường hợp</th><th>Tỷ lệ (%)</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.group)}</td><td class="r">${r.count}</td><td class="r">${r.pct}</td></tr>`).join('')}<tr><td></td><td><b>Tổng</b></td><td class="r"><b>${tk.total}</b></td><td class="r">${tk.total ? 100 : 0}</td></tr></table>`;
  return doc(
    'Tổng kết sai sót thuốc',
    `<table class="nb"><tr><td><b>HỘI ĐỒNG THUỐC VÀ ĐIỀU TRỊ</b><br>${esc(siteName)}</td></tr></table><h3>TỔNG KẾT HOẠT ĐỘNG BÁO CÁO SAI SÓT LIÊN QUAN ĐẾN THUỐC</h3><div style="text-align:center"><i>Từ ngày ${dmy(tk.from)} đến ngày ${dmy(tk.to)}</i></div>
<p>Trong thời gian trên, Hội đồng thuốc và điều trị đã giám sát và giải quyết <b>${tk.total}</b> trường hợp sai sót liên quan đến thuốc${tk.tong_luot_kham ? `, chiếm tỷ lệ <b>${tk.ty_le}%</b> trong tổng số <b>${tk.tong_luot_kham}</b> lượt khám chữa bệnh` : ''}.</p>
${tbl('1. Sai sót liên quan đến thuốc tại các khoa phòng — Bảng 1', 'Khoa/Phòng', tk.by_khoa)}
${tbl('2. Hình thức sai sót liên quan đến thuốc — Bảng 2', 'Hình thức sai sót liên quan đến thuốc', tk.by_hinh_thuc)}
<p><b>3. Phân loại sai sót theo mức độ nghiêm trọng của hậu quả lâm sàng trên người bệnh — Bảng 3</b></p><table><tr><th>Nhóm</th><th>Phân loại</th><th>Số trường hợp</th><th>Tỷ lệ (%)</th></tr>${tk.by_muc_do.map((r) => `<tr><td>${r.nhom}</td><td>${esc(MUC_DO_SST[r.key] || r.key)}</td><td class="r">${r.count}</td><td class="r">${r.pct}</td></tr>`).join('')}</table>
<p><b>KẾT LUẬN</b></p>${tk.ket_luan.map((k) => `<p>Nhận thấy, ${esc(k.charAt(0).toLowerCase() + k.slice(1))}</p>`).join('')}
<table class="nb" style="margin-top:16px"><tr><td style="width:50%"></td><td style="text-align:center">.............., ngày ... tháng ... năm ....<br><b>TIỂU BAN GIÁM SÁT ADR</b></td></tr></table>`
  );
}

export function SaiSotThuocPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const c = site?.cskcbCode || '';
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [loc, setLoc] = useState<{ khoa?: string; hinhThuc?: string; mucDo?: string }>({});
  const [rows, setRows] = useState<SstRow[]>([]);
  const [form, setForm] = useState<SstIn>();
  const [tab, setTab] = useState<string | null>('ds');
  const [tlk, setTlk] = useState('');
  const [tk, setTk] = useState<SstTongKet>();
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!c) return;
    try {
      setRows(await sstDs(c, from, to, loc));
    } catch (e) {
      err(e);
    }
  }, [c, from, loc, to]);
  useEffect(() => {
    void load();
  }, [load]);
  const loadTk = async (): Promise<void> => {
    try {
      setTk(await sstTongKet(c, from, to, Number(tlk) || 0));
    } catch (e) {
      err(e);
    }
  };
  const khoaList = useMemo(() => [...new Set(rows.map((r) => r.khoa))].sort(), [rows]);
  const save = async (): Promise<void> => {
    if (!form) return;
    setBusy(true);
    try {
      await sstSave(c, [form]);
      ok('Đã lưu phiếu sai sót');
      setForm(undefined);
      await load();
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const importCsv = async (file: File): Promise<void> => {
    const { rows: list, loi } = docSstCsv(await file.text());
    if (!list.length) return void showNotification({ color: 'red', message: loi.join('; ') || 'Tệp không có dữ liệu' });
    setBusy(true);
    try {
      const r = await sstSave(c, list);
      ok(`Đã thêm ${r.ids.length} phiếu${loi.length ? ` · bỏ qua ${loi.length} dòng` : ''}`);
      await load();
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const F = (k: keyof SstIn, label: string, span = 1, type = 'text'): React.JSX.Element => (
    <label style={{ fontSize: 12, gridColumn: `span ${span}` }}>
      {label}
      <input type={type} style={{ ...CELL, height: 24 }} value={form?.[k] || ''} onChange={(e) => setForm((x) => ({ ...x, [k]: e.target.value }))} />
    </label>
  );
  const A = (k: keyof SstIn, label: string): React.JSX.Element => (
    <label style={{ fontSize: 12, gridColumn: 'span 2' }}>
      {label}
      <textarea style={{ ...CELL, height: 44 }} value={form?.[k] || ''} onChange={(e) => setForm((x) => ({ ...x, [k]: e.target.value }))} />
    </label>
  );
  return (
    <div style={{ padding: 8 }}>
      <Group gap={4} mb={6}>
        <span style={{ fontSize: 12 }}>Từ ngày:</span>
        <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
        <span style={{ fontSize: 12 }}>đến ngày:</span>
        <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
      </Group>
      <Tabs value={tab} onChange={(v) => { setTab(v); if (v === 'tk') void loadTk(); }}>
        <Tabs.List>
          <Tabs.Tab value="ds">Danh sách phiếu</Tabs.Tab>
          <Tabs.Tab value="tk">Tổng kết báo cáo sai sót liên quan đến thuốc</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="ds" pt={6}>
          <WsGroup
            title="Sai sót liên quan đến thuốc"
            right={
              <Group gap={4}>
                <select style={INP} value={loc.khoa || ''} onChange={(e) => setLoc((l) => ({ ...l, khoa: e.target.value || undefined }))}>
                  <option value="">— Khoa/Phòng —</option>
                  {khoaList.map((k) => <option key={k}>{k}</option>)}
                </select>
                <select style={INP} value={loc.hinhThuc || ''} onChange={(e) => setLoc((l) => ({ ...l, hinhThuc: e.target.value || undefined }))}>
                  <option value="">— Hình thức —</option>
                  {Object.entries(HINH_THUC_SST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select style={INP} value={loc.mucDo || ''} onChange={(e) => setLoc((l) => ({ ...l, mucDo: e.target.value || undefined }))}>
                  <option value="">— Mức độ —</option>
                  {Object.keys(MUC_DO_SST).map((k) => <option key={k}>{k}</option>)}
                </select>
                <button type="button" style={BTN} onClick={() => setForm(SST_EMPTY())}>Thêm</button>
                <label style={{ ...BTN, display: 'inline-flex', alignItems: 'center' }}>
                  Thêm dữ liệu từ file excel (CSV)
                  <input type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importCsv(f); }} />
                </label>
                <button type="button" style={BTN} onClick={() => downloadCsv('MauNhap_SaiSotThuoc.csv', toCsv(SST_CSV_COLS.map((x) => x[1]), [[dmy(today()), `${dmy(today())} 08:30`, 'Khoa khám bệnh', '', '', '', 'Mô tả…', 'Kê đơn', 'B', '', '', '', '', '', '']]))}>Tải mẫu</button>
                <button type="button" style={BTN} onClick={() => downloadCsv(`SaiSotThuoc_${from}_${to}.csv`, toCsv(['Mã số', ...SST_CSV_COLS.map((x) => x[1])], rows.map((r) => [r.ma_so, dmy(r.ngay_bao_cao), r.thoi_gian ? `${dmy(r.thoi_gian)} ${r.thoi_gian.slice(11, 16)}` : '', r.khoa, r.dia_diem || '', r.benh_nhan || '', r.thuoc || '', r.mo_ta, HINH_THUC_SST[r.hinh_thuc] || r.hinh_thuc, r.muc_do, r.hau_qua || '', r.cach_xu_tri || '', r.giai_phap || '', r.trach_nhiem || '', r.nguoi_bao_cao || '', r.ghi_chu || ''])))}>In Excel</button>
              </Group>
            }
          >
            <WsGrid
              height="calc(100dvh - 260px)"
              rows={rows.map((r, i) => ({ _key: r.id, stt: i + 1, ma: r.ma_so, ngay: dmy(r.ngay_bao_cao), luc: r.thoi_gian ? `${dmy(r.thoi_gian)} ${r.thoi_gian.slice(11, 16)}` : '', khoa: r.khoa, dd: r.dia_diem || '', mo_ta: r.mo_ta, ht: HINH_THUC_SST[r.hinh_thuc] || r.hinh_thuc, md: r.muc_do, hq: r.hau_qua || '', xt: r.cach_xu_tri || '', gp: r.giai_phap || '', nguoi: r.nguoi_bao_cao || '', cap: r.cap_bao_cao === 'bat-buoc' ? 'Bắt buộc' : 'Tự nguyện' }))}
              rowKey={(r) => String(r._key)}
              onRowDoubleClick={(r) => { const x = rows.find((y) => y.id === r._key); if (x) setForm(toSstIn(x)); }}
              emptyText="Chưa có phiếu sai sót trong kỳ"
              columns={[
                { field: 'stt', caption: 'STT', width: 40, align: 'right' },
                { field: 'ma', caption: 'Mã số', width: 80 },
                { field: 'ngay', caption: 'Ngày báo cáo', width: 80 },
                { field: 'luc', caption: 'Thời gian xảy ra sự cố', width: 120 },
                { field: 'khoa', caption: 'Khoa/Phòng', width: 120 },
                { field: 'dd', caption: 'Địa điểm xảy ra sự cố', width: 110 },
                { field: 'mo_ta', caption: 'Mô tả sự cố', width: 220 },
                { field: 'ht', caption: 'Hình thức sai sót', width: 120 },
                { field: 'md', caption: 'Phân loại', width: 60, align: 'center' },
                { field: 'hq', caption: 'Hậu quả xảy ra', width: 130 },
                { field: 'xt', caption: 'Cách xử trí tức thời', width: 130 },
                { field: 'gp', caption: 'Giải pháp khắc phục và phòng ngừa', width: 160 },
                { field: 'nguoi', caption: 'Người báo cáo', width: 110 },
                { field: 'cap', caption: 'Cấp báo cáo', width: 80 },
              ]}
            />
            <Text size="xs" mt={4}>{rows.length} phiếu · nhấp đúp để sửa</Text>
          </WsGroup>
        </Tabs.Panel>
        <Tabs.Panel value="tk" pt={6}>
          <WsGroup
            title="Tổng kết báo cáo sai sót liên quan đến thuốc"
            right={
              <Group gap={4}>
                <span style={{ fontSize: 12 }}>Tổng lượt khám:</span>
                <input type="number" style={{ ...INP, width: 90 }} value={tlk} onChange={(e) => setTlk(e.target.value)} />
                <button type="button" style={BTN} onClick={() => void loadTk()}>Xem</button>
                <button type="button" style={BTN} disabled={!tk} onClick={() => tk && setPreview(printTongKetSst(tk, site?.organizationRef.display || ''))}>Xuất báo cáo</button>
              </Group>
            }
          >
            {tk && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                {([['Khoa/Phòng', tk.by_khoa], ['Hình thức sai sót liên quan đến thuốc', tk.by_hinh_thuc], ['Phân loại theo mức độ nghiêm trọng', tk.by_muc_do.map((x) => ({ ...x, group: `${x.nhom} · ${MUC_DO_SST[x.key] || x.key}` }))]] as const).map(([title, list]) => (
                  <WsGrid
                    key={title}
                    height={260}
                    rows={list.map((x, i) => ({ _key: x.key, stt: i + 1, g: x.group, n: x.count, p: x.pct }))}
                    rowKey={(r) => String(r._key)}
                    columns={[
                      { field: 'stt', caption: 'STT', width: 36 },
                      { field: 'g', caption: title, width: 220 },
                      { field: 'n', caption: 'Số trường hợp', width: 70, align: 'right' },
                      { field: 'p', caption: 'Tỷ lệ (%)', width: 60, align: 'right' },
                    ]}
                  />
                ))}
              </div>
            )}
            {tk && (
              <div style={{ fontSize: 12, marginTop: 8 }}>
                <b>Kết luận</b>
                {tk.ket_luan.map((k) => <div key={k}>• {k}</div>)}
              </div>
            )}
          </WsGroup>
        </Tabs.Panel>
      </Tabs>
      <Modal opened={!!form} onClose={() => setForm(undefined)} title={form?.id ? 'Sửa phiếu sai sót thuốc' : 'Thêm phiếu sai sót thuốc'} size="xl">
        {form && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
              {F('ngayBaoCao', 'Ngày báo cáo', 1, 'date')}
              {F('thoiGian', 'Thời gian xảy ra sự cố', 1, 'datetime-local')}
              {F('khoa', 'Khoa/Phòng')}
              {F('diaDiem', 'Địa điểm xảy ra sự cố')}
              {F('benhNhan', 'Người bệnh', 2)}
              {F('thuoc', 'Thuốc liên quan', 2)}
              <label style={{ fontSize: 12, gridColumn: 'span 2' }}>
                Hình thức sai sót liên quan đến thuốc
                <select style={{ ...CELL, height: 24 }} value={form.hinhThuc || ''} onChange={(e) => setForm((x) => ({ ...x, hinhThuc: e.target.value }))}>
                  {Object.entries(HINH_THUC_SST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <label style={{ fontSize: 12, gridColumn: 'span 2' }}>
                Phân loại (mức độ NCC MERP)
                <select style={{ ...CELL, height: 24 }} value={form.mucDo || ''} onChange={(e) => setForm((x) => ({ ...x, mucDo: e.target.value }))}>
                  {Object.entries(MUC_DO_SST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              {A('moTa', 'Mô tả sự cố')}
              {A('hauQua', 'Hậu quả xảy ra')}
              {A('cachXuTri', 'Cách xử trí tức thời')}
              {A('giaiPhap', 'Giải pháp khắc phục và phòng ngừa')}
              {F('trachNhiem', 'Trách nhiệm', 2)}
              {F('danhGiaLai', 'Đánh giá lại', 2)}
              {F('nguoiBaoCao', 'Người báo cáo')}
              <label style={{ fontSize: 12 }}>
                Cấp báo cáo
                <select style={{ ...CELL, height: 24 }} value={form.capBaoCao || 'tu-nguyen'} onChange={(e) => setForm((x) => ({ ...x, capBaoCao: e.target.value }))}>
                  <option value="tu-nguyen">Tự nguyện</option>
                  <option value="bat-buoc">Bắt buộc</option>
                </select>
              </label>
              {F('ghiChu', 'Ghi chú', 2)}
            </div>
            <Group justify="space-between" mt={10}>
              {form.id ? (
                <button type="button" style={{ ...BTN, color: '#b91c1c' }} disabled={busy} onClick={() => { if (form.id && window.confirm('Xóa phiếu sai sót này?')) void sstXoa(c, form.id).then(() => { ok('Đã xóa'); setForm(undefined); void load(); }, err); }}>Xóa</button>
              ) : <span />}
              <Group gap={6}>
                <button type="button" style={BTN} onClick={() => setForm(undefined)}>Bỏ qua</button>
                <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void save()}>Lưu</button>
              </Group>
            </Group>
          </>
        )}
      </Modal>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title="Tổng kết sai sót thuốc" html={preview || ''} fileName="rptTongKetSST" />
    </div>
  );
}
