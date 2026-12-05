/**
 * Danh mục Dược HIS mới — màn như WinSoft (ribbon Dược › Danh mục):
 *  /duoc/danh-muc/thuoc     frmDuoc_DMThuoc_VTTH (DM đang dùng / không dùng, Import Excel, nhập từ WinSoft chỉ đọc, In DM)
 *  /duoc/danh-muc/kho       frmDuoc_DanhMucKho
 *  /duoc/danh-muc/toa-mau   frmDuoc_ToaMau
 *  /thiet-lap/dhst          frmConfig_DauHieuSinhTon (DHST mặc định của người dùng)
 * Ghi CSDL core HIS mới; WinSoft chỉ được đọc (SELECT) khi nhập.
 */
import { Alert, Box, Group, Modal, Radio, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  THUOC_FIELDS,
  THUOC_KIND_LABEL,
  deleteKho,
  deleteThuoc,
  deleteToaMau,
  getPref,
  getToaMau,
  hideThuoc,
  importThuoc,
  listKho,
  listThuoc,
  listToaMau,
  saveKho,
  savePref,
  saveThuoc,
  saveToaMau,
  thuocFromSheet,
  thuocToInput,
  type DhstMacDinh,
  type DmKho,
  type DmThuoc,
  type ImportResult,
  type ThuocInput,
  type ToaMauRow,
} from '../lib/danh-muc';
import { duocDmWinsoft } from '../lib/legacy-api';
import { readSheetFile } from '../lib/xlsx-read';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, width: '100%', boxSizing: 'border-box' };
const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const errMsg = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};

function F(props: { label: string; children: React.ReactNode; w?: number }): React.JSX.Element {
  return (
    <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, width: props.w ?? 260 }}>
      <span style={{ whiteSpace: 'nowrap', minWidth: 96 }}>{props.label}</span>
      {props.children}
    </label>
  );
}
function useCode(): { code: string; siteName: string } {
  const { site } = useActiveSite();
  return { code: site?.cskcbCode || '', siteName: site?.organizationRef.display || '' };
}

// ======================= Thuốc & VTYT =======================
const EMPTY: ThuocInput = { code: '', name: '', kind: 'thuoc', rxQtyConvert: 1, packQtyConvert: 1, isService: true, doctorRx: true };

export function DmThuocPage(): React.JSX.Element {
  const { code, siteName } = useCode();
  const [list, setList] = useState<DmThuoc[]>([]);
  const [tab, setTab] = useState<'0' | '1'>('0');
  const [kind, setKind] = useState('');
  const [q, setQ] = useState('');
  const [it, setIt] = useState<ThuocInput>(EMPTY);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [imp, setImp] = useState<{ rows: Record<string, unknown>[]; mapped: string[]; source: 'excel' | 'winsoft'; file: string } | null>(null);
  const [mode, setMode] = useState<'update' | 'skip'>('update');
  const [res, setRes] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    if (code) setList(await listThuoc(code, { hidden: tab, kind: kind || undefined, q: q || undefined }).catch(() => []));
  }, [code, tab, kind, q]);
  useEffect(() => {
    const h = setTimeout(() => void reload(), 250);
    return () => clearTimeout(h);
  }, [reload]);

  const set = (f: string, v: unknown): void => setIt({ ...it, [f]: v });
  const save = async (): Promise<void> => {
    try {
      const r = await saveThuoc(code, it);
      showNotification({ color: 'teal', message: r.created ? `Thêm thuốc-vtyt ${it.code} thành công` : `Cập nhật thuốc ${it.code} thành công` });
      setIt({ ...it, id: r.id });
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const ids = (): string[] => (checked.size ? [...checked] : it.id ? [it.id] : []);
  const del = async (): Promise<void> => {
    const x = ids();
    if (!x.length || !window.confirm('Bạn có muốn xóa thuốc-vtyt đang chọn hay không?')) return;
    try {
      const r = await deleteThuoc(code, x);
      showNotification({ color: 'teal', message: `Đã xóa ${r.deleted} thuốc-vtyt` });
      setChecked(new Set());
      setIt(EMPTY);
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const toggleHide = async (): Promise<void> => {
    const x = ids();
    if (!x.length) return;
    try {
      const r = await hideThuoc(code, x, tab === '0');
      showNotification({ color: 'teal', message: `${tab === '0' ? 'Chuyển sang DM không dùng' : 'Đưa lại DM đang dùng'}: ${r.updated}` });
      setChecked(new Set());
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const onFile = async (f: File): Promise<void> => {
    try {
      const sheet = await readSheetFile(f);
      const p = thuocFromSheet(sheet);
      if (p.error) throw new Error(p.error);
      setRes(null);
      setImp({ ...p, source: 'excel', file: f.name });
    } catch (e) {
      errMsg(e);
    }
  };
  const fromWinsoft = async (): Promise<void> => {
    setBusy(true);
    try {
      const r = await duocDmWinsoft(code, 'thuoc');
      if (!r.ok) throw new Error(r.error || 'Không đọc được WinSoft');
      const rows = (r.rows || []).map((x, i) => ({ ...x, __row: i + 1, kind: /vt|vật tư/i.test(String(x.groupCode ?? '')) ? 'vtyt' : 'thuoc' }));
      setRes(null);
      setImp({ rows, mapped: THUOC_FIELDS.map((x) => x.label), source: 'winsoft', file: 'WinSoft Items (chỉ đọc)' });
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(false);
    }
  };
  const runImport = async (): Promise<void> => {
    if (!imp) return;
    setBusy(true);
    try {
      let acc: ImportResult = { created: 0, updated: 0, skipped: 0, errors: [], errorCount: 0 };
      for (let i = 0; i < imp.rows.length; i += 2000) {
        const r = await importThuoc(code, imp.rows.slice(i, i + 2000), mode, imp.source);
        acc = { created: acc.created + r.created, updated: acc.updated + r.updated, skipped: acc.skipped + r.skipped, errors: [...acc.errors, ...r.errors].slice(0, 200), errorCount: acc.errorCount + r.errorCount };
      }
      setRes(acc);
      void reload();
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(false);
    }
  };
  const printList = (): void => {
    const body = list
      .map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td>${esc(r.active_ingredient)}</td><td>${esc(r.content)}</td><td>${esc(r.unit)}</td><td style="text-align:right">${money(r.sell_price)}</td><td style="text-align:right">${money(r.bhyt_price)}</td></tr>`)
      .join('');
    openPrintHtml(
      `<html><head><meta charset="utf-8"><title>DM thuốc - VTYT</title><style>body{font:12px Arial}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}</style></head><body><b>${esc(siteName)}</b><h3 style="text-align:center">DANH MỤC THUỐC &amp; VẬT TƯ Y TẾ ${tab === '1' ? '(KHÔNG DÙNG)' : ''}</h3><table><tr><th>STT</th><th>Mã</th><th>Tên hàng hóa</th><th>Hoạt chất</th><th>Hàm lượng</th><th>ĐVT</th><th>Giá DV</th><th>Giá BHYT</th></tr>${body}</table></body></html>`
    );
  };
  const exportCsv = (): void => {
    const head = THUOC_FIELDS.map((x) => x.label);
    const lines = list.map((r) => THUOC_FIELDS.map((x) => `"${String(r[x.col] ?? '').replace(/"/g, '""')}"`).join(','));
    const blob = new Blob(['﻿' + [head.join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dm-thuoc-vtyt.csv';
    a.click();
  };

  const txt = (f: string, label: string, w?: number): React.JSX.Element => (
    <F label={label} w={w}>
      <input value={String(it[f] ?? '')} onChange={(e) => set(f, e.target.value)} style={IN} />
    </F>
  );
  const num = (f: string, label: string, w = 200): React.JSX.Element => (
    <F label={label} w={w}>
      <input type="number" value={String(it[f] ?? 0)} onChange={(e) => set(f, e.target.value === '' ? 0 : Number(e.target.value))} style={{ ...IN, textAlign: 'right' }} />
    </F>
  );
  const chk = (f: string, label: string): React.JSX.Element => (
    <label style={{ fontSize: 12 }}>
      <input type="checkbox" checked={!!it[f]} onChange={(e) => set(f, e.target.checked)} /> {label}
    </label>
  );

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
      <WsGroup
        title="Khai báo danh sách thuốc, vật tư y tế"
        right={
          <Group gap={6}>
            <button type="button" style={BTN} onClick={() => setIt(EMPTY)}>Thêm mới</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void save()}>Lưu</button>
            <button type="button" style={BTN} onClick={() => void del()}>Xóa</button>
            <button type="button" style={BTN} onClick={() => void toggleHide()}>{tab === '0' ? 'Ẩn (→ DM không dùng)' : 'Hiện lại'}</button>
            <label style={{ ...BTN, display: 'inline-flex', alignItems: 'center' }}>
              Import Excel
              <input type="file" accept=".xlsx,.csv,.txt" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void onFile(f); }} />
            </label>
            <button type="button" style={BTN} disabled={busy} onClick={() => void fromWinsoft()}>Nhập từ WinSoft (chỉ đọc)</button>
            <button type="button" style={BTN} onClick={printList}>In DM</button>
            <button type="button" style={BTN} onClick={exportCsv}>Xuất Excel (CSV)</button>
          </Group>
        }
      >
        <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
          {txt('code', 'Mã hàng hóa', 220)}
          {txt('name', 'Tên hàng hóa', 420)}
          <F label="Loại" w={200}>
            <select value={String(it.kind ?? 'thuoc')} onChange={(e) => set('kind', e.target.value)} style={IN}>
              {Object.entries(THUOC_KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </F>
          {txt('activeIngredient', 'Hoạt chất', 300)}
          {txt('atcCode', 'Mã ATC', 200)}
          {txt('content', 'Hàm lượng', 200)}
          {txt('dosageForm', 'Dạng bào chế', 220)}
          {txt('unit', 'ĐVT', 160)}
          {txt('rxUnit', 'ĐV kê toa', 160)}
          {num('rxQtyConvert', 'SL quy đổi K.Toa', 180)}
          {txt('packUnit', 'ĐVT đóng gói', 180)}
          {num('packQtyConvert', 'SL quy đổi N.Kho', 180)}
          {txt('packing', 'Quy cách đóng gói', 260)}
          {txt('regNo', 'Số đăng ký', 220)}
          {txt('routeCode', 'Đường dùng', 200)}
          {txt('groupCode', 'Nhóm', 180)}
          {txt('categoryCode', 'Phân loại', 180)}
          {txt('producer', 'Hãng sản xuất', 240)}
          {txt('country', 'Nước sản xuất', 200)}
          {txt('vendorCode', 'Nhà cung cấp', 200)}
          {txt('bidCode', 'Mã theo KQĐT', 220)}
          {num('unitCost', 'Giá mua')}
          {num('wholesalePrice', 'Giá bán sỉ')}
          {num('sellPrice', 'Giá dịch vụ')}
          {num('bhytPrice', 'Giá BHYT')}
          {num('bhytSurcharge', 'Phụ thu BHYT')}
          {num('vatPct', 'VAT %', 150)}
          {num('minQty', 'Hạn mức tồn', 180)}
          {txt('printGroup', 'Nhóm in', 180)}
          {txt('note', 'Ghi chú', 360)}
          <Group gap={12}>
            {chk('isBhyt', 'DM BHYT')}
            {chk('isService', 'DM Dịch vụ')}
            {chk('doctorRx', 'Kê đơn BS')}
          </Group>
        </Box>
      </WsGroup>
      <WsGroup
        title={`Danh mục thuốc & vật tư y tế — ${list.length} mục`}
        right={
          <Group gap={8}>
            <Radio.Group value={tab} onChange={(v) => { setTab(v as '0' | '1'); setChecked(new Set()); }}>
              <Group gap={8}>
                <Radio size="xs" value="0" label="DM đang dùng" />
                <Radio size="xs" value="1" label="DM không dùng" />
              </Group>
            </Radio.Group>
            <select value={kind} onChange={(e) => setKind(e.target.value)} style={{ height: 22, fontSize: 12 }}>
              <option value="">Tất cả loại</option>
              {Object.entries(THUOC_KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input placeholder="Tìm mã / tên / hoạt chất…" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, width: 220 }} />
          </Group>
        }
      >
        <WsGrid
          height={380}
          rows={list as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={it.id}
          onRowClick={(r) => setIt(thuocToInput(r as unknown as DmThuoc))}
          columns={[
            {
              field: 'sel', caption: '', width: 26, align: 'center',
              render: (r) => <input type="checkbox" checked={checked.has(String(r.id))} onClick={(e) => e.stopPropagation()} onChange={(e) => { const s = new Set(checked); if (e.target.checked) s.add(String(r.id)); else s.delete(String(r.id)); setChecked(s); }} />,
            },
            { field: 'code', caption: 'Mã', width: 90 },
            { field: 'name', caption: 'Tên hàng hóa', width: 230 },
            { field: 'kind', caption: 'Loại', width: 70, render: (r) => THUOC_KIND_LABEL[r.kind as keyof typeof THUOC_KIND_LABEL] },
            { field: 'active_ingredient', caption: 'Hoạt chất', width: 150 },
            { field: 'content', caption: 'Hàm lượng', width: 80 },
            { field: 'unit', caption: 'ĐVT', width: 55 },
            { field: 'reg_no', caption: 'Số ĐK', width: 90 },
            { field: 'unit_cost', caption: 'Giá mua', width: 80, align: 'right', render: (r) => money(r.unit_cost) },
            { field: 'sell_price', caption: 'Giá DV', width: 80, align: 'right', render: (r) => money(r.sell_price) },
            { field: 'bhyt_price', caption: 'Giá BHYT', width: 80, align: 'right', render: (r) => money(r.bhyt_price) },
            { field: 'is_bhyt', caption: 'BHYT', width: 40, align: 'center' },
            { field: 'source', caption: 'Nguồn', width: 60 },
          ]}
        />
      </WsGroup>

      <Modal opened={!!imp} onClose={() => setImp(null)} title={`Dữ liệu nhập — ${imp?.file ?? ''}`} size="80%">
        {imp ? (
          <Box style={{ fontSize: 12 }}>
            <Text size="xs" mb={4}>{imp.rows.length} dòng · cột nhận diện: {imp.mapped.join(', ')}</Text>
            <WsGrid
              height={300}
              rows={imp.rows.slice(0, 300)}
              rowKey={(_r, i) => String(i)}
              columns={[{ field: '__row', caption: 'Dòng', width: 45 }, ...THUOC_FIELDS.slice(0, 12).map((x) => ({ field: x.f, caption: x.label, width: x.f === 'name' ? 220 : 90 }))]}
            />
            <Group mt={6} gap={12}>
              <Radio.Group value={mode} onChange={(v) => setMode(v as 'update' | 'skip')}>
                <Group gap={8}>
                  <Radio size="xs" value="update" label="Mã đã có: cập nhật (chỉ các cột có trong file)" />
                  <Radio size="xs" value="skip" label="Mã đã có: bỏ qua" />
                </Group>
              </Radio.Group>
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void runImport()}>{busy ? 'Đang nhập…' : 'Nhập vào danh mục'}</button>
            </Group>
            {res ? (
              <Alert mt={6} color={res.errorCount ? 'yellow' : 'teal'}>
                Thêm {res.created} · cập nhật {res.updated} · bỏ qua {res.skipped} · lỗi {res.errorCount}
                {res.errors.length ? <pre style={{ maxHeight: 160, overflow: 'auto', fontSize: 11 }}>{res.errors.join('\n')}</pre> : null}
              </Alert>
            ) : null}
          </Box>
        ) : null}
      </Modal>
    </Box>
  );
}

// ======================= Kho =======================
const EMPTY_KHO = { code: '', name: '', groupCode: '', isDuTru: false, isDongY: false, duyetBv01: false, locked: false, reportFrom: '', stt: 0 } as Record<string, unknown>;
export function DmKhoPage(): React.JSX.Element {
  const { code } = useCode();
  const [list, setList] = useState<DmKho[]>([]);
  const [k, setK] = useState<Record<string, unknown>>(EMPTY_KHO);
  const reload = useCallback(async () => {
    if (code) setList(await listKho(code).catch(() => []));
  }, [code]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const save = async (): Promise<void> => {
    try {
      const r = await saveKho(code, k);
      showNotification({ color: 'teal', message: r.message });
      setK({ ...k, id: r.id });
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const del = async (): Promise<void> => {
    if (!k.id || !window.confirm('Bạn có muốn xóa kho này hay không?')) return;
    try {
      await deleteKho(code, String(k.id));
      setK(EMPTY_KHO);
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const fromWinsoft = async (): Promise<void> => {
    try {
      const r = await duocDmWinsoft(code, 'kho');
      if (!r.ok) throw new Error(r.error || 'Không đọc được WinSoft');
      const have = new Set(list.map((x) => x.code));
      let added = 0;
      for (const x of r.rows || []) {
        if (have.has(String(x.code))) continue;
        await saveKho(code, { code: x.code, name: x.name, groupCode: x.groupCode ?? '' });
        added++;
      }
      showNotification({ color: 'teal', message: `Nhập từ WinSoft: thêm ${added} kho (mã đã có giữ nguyên)` });
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const c = (f: string, label: string): React.JSX.Element => (
    <label style={{ fontSize: 12 }}>
      <input type="checkbox" checked={!!k[f]} onChange={(e) => setK({ ...k, [f]: e.target.checked })} /> {label}
    </label>
  );
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Danh mục kho" style={{ flex: 1 }}>
        <WsGrid
          height={520}
          rows={list as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={String(k.id ?? '')}
          onRowClick={(r) => { const x = r as unknown as DmKho; setK({ id: x.id, code: x.code, name: x.name, groupCode: x.group_code ?? '', isDuTru: x.is_du_tru, isDongY: x.is_dong_y, duyetBv01: x.duyet_bv01, locked: x.locked, reportFrom: x.report_from?.slice(0, 10) ?? '', stt: x.stt }); }}
          columns={[
            { field: 'code', caption: 'Mã kho', width: 80 },
            { field: 'name', caption: 'Tên kho', width: 220 },
            { field: 'group_code', caption: 'Nhóm kho', width: 70 },
            { field: 'is_du_tru', caption: 'Kho Dự Trù', width: 70, align: 'center' },
            { field: 'is_dong_y', caption: 'Đông Y', width: 55, align: 'center' },
            { field: 'duyet_bv01', caption: 'Duyệt kho BV01', width: 80, align: 'center' },
            { field: 'locked', caption: 'Khóa', width: 45, align: 'center' },
            { field: 'report_from', caption: 'Ngày Lấy BC', width: 90 },
          ]}
        />
      </WsGroup>
      <WsGroup title="Khai báo kho" style={{ width: 380 }}>
        <Box style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <F label="Mã kho"><input value={String(k.code ?? '')} disabled={!!k.id} onChange={(e) => setK({ ...k, code: e.target.value })} style={IN} /></F>
          <F label="Tên kho" w={360}><input value={String(k.name ?? '')} onChange={(e) => setK({ ...k, name: e.target.value })} style={IN} /></F>
          <F label="Nhóm kho"><input value={String(k.groupCode ?? '')} onChange={(e) => setK({ ...k, groupCode: e.target.value })} style={IN} /></F>
          <F label="Ngày lấy BC"><input type="date" value={String(k.reportFrom ?? '')} onChange={(e) => setK({ ...k, reportFrom: e.target.value })} style={IN} /></F>
          <F label="STT"><input type="number" value={String(k.stt ?? 0)} onChange={(e) => setK({ ...k, stt: Number(e.target.value) })} style={IN} /></F>
          <Group gap={10}>{c('isDuTru', 'Kho dự trù')}{c('isDongY', 'Đông y')}{c('duyetBv01', 'Duyệt kho BV01')}{c('locked', 'Khóa')}</Group>
          <Group gap={6} mt={6}>
            <button type="button" style={BTN} onClick={() => setK(EMPTY_KHO)}>Thêm mới</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void save()}>Lưu</button>
            <button type="button" style={BTN} onClick={() => void del()}>Xóa</button>
            <button type="button" style={BTN} onClick={() => void fromWinsoft()}>Nhập từ WinSoft</button>
          </Group>
        </Box>
      </WsGroup>
    </Box>
  );
}

// ======================= Toa mẫu =======================
type Line = { medCode: string; medName: string; unit: string; sang: number; trua: number; chieu: number; toi: number; days: number; qty: number; usage: string; note: string };
function MedPicker(props: { code: string; onPick: (m: DmThuoc) => void }): React.JSX.Element {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<DmThuoc[]>([]);
  useEffect(() => {
    if (q.length < 2) {
      setHits([]);
      return;
    }
    const h = setTimeout(() => void listThuoc(props.code, { q, hidden: '0' }).then((r) => setHits(r.slice(0, 30))).catch(() => setHits([])), 250);
    return () => clearTimeout(h);
  }, [q, props.code]);
  return (
    <Box style={{ position: 'relative' }}>
      <input placeholder="Thuốc - VTTH: gõ mã / tên / hoạt chất…" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, width: 340 }} />
      {hits.length ? (
        <Box style={{ position: 'absolute', zIndex: 20, background: '#fff', border: '1px solid #9db4d6', width: 520, maxHeight: 260, overflow: 'auto' }}>
          {hits.map((m) => (
            <div key={m.id} style={{ padding: '2px 6px', cursor: 'pointer', fontSize: 12 }} onMouseDown={() => { props.onPick(m); setQ(''); }}>
              {m.code} — {m.name} {m.content ?? ''} · {m.unit ?? ''}
            </div>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

export function ToaMauPage(): React.JSX.Element {
  const { code } = useCode();
  const [list, setList] = useState<ToaMauRow[]>([]);
  const [h, setH] = useState<{ id?: string; code: string; name: string; kind: 'tay-y' | 'dong-y'; note: string }>({ code: '', name: '', kind: 'tay-y', note: '' });
  const [lines, setLines] = useState<Line[]>([]);
  const reload = useCallback(async () => {
    if (code) setList(await listToaMau(code).catch(() => []));
  }, [code]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const open = async (id: string): Promise<void> => {
    try {
      const t = await getToaMau(code, id);
      setH({ id: t.id, code: t.code, name: t.name, kind: t.kind, note: t.note ?? '' });
      setLines(t.lines.map((l) => ({ medCode: l.med_code, medName: l.med_name ?? '', unit: l.unit ?? '', sang: Number(l.sang), trua: Number(l.trua), chieu: Number(l.chieu), toi: Number(l.toi), days: l.days, qty: Number(l.qty), usage: l.usage ?? '', note: l.note ?? '' })));
    } catch (e) {
      errMsg(e);
    }
  };
  const save = async (): Promise<void> => {
    try {
      const r = await saveToaMau(code, { ...h, lines });
      showNotification({ color: 'teal', message: `Đã lưu toa mẫu ${r.code}` });
      void reload();
      void open(r.id);
    } catch (e) {
      errMsg(e);
    }
  };
  const del = async (): Promise<void> => {
    if (!h.id || !window.confirm('Bạn có muốn xóa toa thuốc mẫu đã khai báo này?')) return;
    try {
      await deleteToaMau(code, h.id);
      setH({ code: '', name: '', kind: 'tay-y', note: '' });
      setLines([]);
      void reload();
    } catch (e) {
      errMsg(e);
    }
  };
  const upd = (i: number, f: keyof Line, v: string): void =>
    setLines(lines.map((l, k) => (k === i ? { ...l, [f]: ['medCode', 'medName', 'unit', 'usage', 'note'].includes(f) ? v : Number(v) || 0 } : l)));
  const perDay = (l: Line): number => l.sang + l.trua + l.chieu + l.toi;
  const numCell = (f: keyof Line, w = 42) => (r: Record<string, unknown>): React.ReactNode => (
    <input type="number" value={String(r[f] ?? 0)} onChange={(e) => upd(Number(r.__i), f, e.target.value)} style={{ ...IN, width: w, textAlign: 'right' }} />
  );
  const rows = useMemo(() => lines.map((l, i) => ({ ...l, __i: i, stt: i + 1, calc: l.qty > 0 ? l.qty : perDay(l) * Math.max(1, l.days) })), [lines]);
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Khai báo danh sách toa mẫu" style={{ width: 340 }}>
        <WsGrid
          height={540}
          rows={list as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={h.id}
          onRowClick={(r) => void open(String(r.id))}
          groupBy={['kind']}
          groupLabel={{ kind: 'Loại toa' }}
          columns={[
            { field: 'code', caption: 'Mã toa mẫu', width: 75 },
            { field: 'name', caption: 'Tên - nội dung', width: 170 },
            { field: 'line_count', caption: 'SL', width: 35, align: 'right' },
          ]}
        />
      </WsGroup>
      <WsGroup title="Chi tiết toa thuốc" style={{ flex: 1 }}>
        <Group gap={10} mb={6}>
          <F label="Mã toa mẫu" w={200}><input value={h.code} disabled={!!h.id} placeholder="(tự cấp)" onChange={(e) => setH({ ...h, code: e.target.value })} style={IN} /></F>
          <F label="Tên toa mẫu" w={360}><input value={h.name} onChange={(e) => setH({ ...h, name: e.target.value })} style={IN} /></F>
          <select value={h.kind} onChange={(e) => setH({ ...h, kind: e.target.value as 'tay-y' | 'dong-y' })} style={{ height: 22, fontSize: 12 }}>
            <option value="tay-y">Tây y</option>
            <option value="dong-y">Đông y</option>
          </select>
          <F label="Ghi chú (Diễn giải)" w={320}><input value={h.note} onChange={(e) => setH({ ...h, note: e.target.value })} style={IN} /></F>
        </Group>
        <Group gap={6} mb={6}>
          <MedPicker
            code={code}
            onPick={(m) => {
              if (lines.some((l) => l.medCode === m.code)) {
                showNotification({ color: 'red', message: 'Thuốc đã được kê trong toa thuốc!' });
                return;
              }
              setLines([...lines, { medCode: m.code, medName: `${m.name}${m.content ? ` ${m.content}` : ''}`, unit: m.rx_unit || m.unit || '', sang: 1, trua: 0, chieu: 1, toi: 0, days: 5, qty: 0, usage: '', note: '' }]);
            }}
          />
        </Group>
        <WsGrid
          height={400}
          rows={rows as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.medCode)}
          columns={[
            { field: 'stt', caption: 'STT', width: 35, align: 'right' },
            { field: 'medCode', caption: 'Mã thuốc', width: 85 },
            { field: 'medName', caption: 'Thuốc - VTTH', width: 220 },
            { field: 'unit', caption: 'ĐVT K.Toa', width: 60 },
            { field: 'sang', caption: 'Sáng', width: 50, render: numCell('sang') },
            { field: 'trua', caption: 'Trưa', width: 50, render: numCell('trua') },
            { field: 'chieu', caption: 'Chiều', width: 50, render: numCell('chieu') },
            { field: 'toi', caption: 'Tối', width: 50, render: numCell('toi') },
            { field: 'days', caption: 'Ngày', width: 50, render: numCell('days') },
            { field: 'calc', caption: 'SL', width: 55, align: 'right', render: (r) => <input type="number" value={String(r.qty || '')} placeholder={String(r.calc)} onChange={(e) => upd(Number(r.__i), 'qty', e.target.value)} style={{ ...IN, width: 50, textAlign: 'right' }} /> },
            { field: 'usage', caption: 'Cách dùng', width: 170, render: (r) => <input value={String(r.usage ?? '')} onChange={(e) => upd(Number(r.__i), 'usage', e.target.value)} style={IN} /> },
            { field: 'x', caption: 'Xóa', width: 36, render: (r) => <button type="button" style={{ ...BTN, height: 20 }} onClick={() => window.confirm('Bạn có muốn xóa thuốc đã khai báo này?') && setLines(lines.filter((_l, k) => k !== Number(r.__i)))}>✕</button> },
          ]}
        />
        <Group justify="flex-end" gap={6} mt={6}>
          <button type="button" style={BTN} onClick={() => { setH({ code: '', name: '', kind: 'tay-y', note: '' }); setLines([]); }}>Thêm mới</button>
          <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void save()}>Lưu</button>
          <button type="button" style={BTN} onClick={() => void del()}>Xóa toa</button>
        </Group>
      </WsGroup>
    </Box>
  );
}

// ======================= DHST mặc định =======================
const DHST: { f: keyof DhstMacDinh; label: string }[] = [
  { f: 'mach', label: 'Mạch (l/p)' },
  { f: 'nhietDo', label: 'Nh.độ (°C)' },
  { f: 'haTren', label: 'HA tâm thu (mmHg)' },
  { f: 'haDuoi', label: 'HA tâm trương (mmHg)' },
  { f: 'nhipTho', label: 'N.Thở (l/p)' },
  { f: 'canNang', label: 'C.nặng (Kg)' },
  { f: 'chieuCao', label: 'Ch.cao (Cm)' },
];
export function DhstMacDinhPage(): React.JSX.Element {
  const { code } = useCode();
  const [v, setV] = useState<DhstMacDinh>({});
  useEffect(() => {
    if (code) void getPref<DhstMacDinh>(code, 'dhst-mac-dinh').then((r) => setV(r.value ?? {})).catch(() => undefined);
  }, [code]);
  const save = async (): Promise<void> => {
    try {
      await savePref(code, 'dhst-mac-dinh', v);
      showNotification({ color: 'teal', message: 'Đã lưu dấu hiệu sinh tồn mặc định' });
    } catch (e) {
      errMsg(e);
    }
  };
  return (
    <WsGroup title="Dấu hiệu sinh tồn (mặc định khi nhập DHST)" style={{ width: 420, fontSize: 12 }}>
      <Box style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {DHST.map((d) => (
          <F key={d.f} label={d.label} w={300}>
            <input type="number" value={v[d.f] ?? ''} onChange={(e) => setV({ ...v, [d.f]: e.target.value === '' ? undefined : Number(e.target.value) })} style={{ ...IN, textAlign: 'right' }} />
          </F>
        ))}
        <Group gap={6} mt={6}>
          <button type="button" style={BTN} onClick={() => setV({})}>Mới</button>
          <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void save()}>Lưu</button>
        </Group>
        <Text size="xs" c="dimmed">Áp dụng cho tài khoản đang đăng nhập, tại cơ sở hiện tại.</Text>
      </Box>
    </WsGroup>
  );
}
