import { Alert, Badge, Box, Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { renderWinsoftPrint } from '../lib/winsoft-print';
import {
  wsPrintLayout,
  wsPrintLayoutList,
  wsReportCatalog,
  wsReportItems,
  wsReportLookups,
  wsReportParams,
  wsReportRun,
  wsTonKho,
  type WsCode,
  type WsPrintLayoutInfo,
  type WsReportForm,
  type WsReportParam,
  type WsReportResult,
} from '../lib/legacy-api';

/**
 * Báo cáo WinSoft theo form (Dược / Viện phí / Báo cáo…): chạy đúng SP form WinSoft gọi — CHỈ ĐỌC.
 * SP ghi bảng nghiệp vụ bị gateway từ chối; SP "xử lý số liệu" chạy trên bảng tạm (không ghi WinSoft).
 */
const GROUP_TITLE: Record<string, string> = {
  duoc: 'Báo cáo Dược – Kho – Nhà thuốc',
  'vien-phi': 'Báo cáo Viện phí – Thu ngân',
  'bao-cao': 'Báo cáo & Thống kê',
  bhyt: 'Báo cáo BHYT',
  kham: 'Báo cáo Khám bệnh – Tiếp đón',
  cls: 'Báo cáo Cận lâm sàng',
  khac: 'Báo cáo khác',
  all: 'Tất cả chức năng WinSoft (xem dữ liệu)',
};
const TON_KHO = '__ton-kho__';
const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const LABEL: Record<string, string> = {
  'date-from': 'Từ ngày',
  'date-to': 'Đến ngày',
  kho: 'Kho',
  khoa: 'Khoa / phòng',
  'nhan-vien': 'Nhân viên / BS',
  'loai-thuoc': 'Loại thuốc',
  thuoc: 'Thuốc - VTYT',
  'doi-tuong': 'Đối tượng',
  'phan-he': 'Phân hệ',
  goi: 'Gói khám',
  paid: 'Chỉ tính đã thu tiền',
};

/** Hiển thị ô: ngày ISO → dd/MM/yyyy (HH:mm), số → định dạng VN. */
function cell(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'number') return Number.isInteger(v) ? v.toLocaleString('vi-VN') : v.toLocaleString('vi-VN', { maximumFractionDigits: 3 });
  if (typeof v === 'boolean') return v ? '✓' : '';
  const s = String(v);
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s);
  if (m) return m[4] === '00' && m[5] === '00' ? `${m[3]}/${m[2]}/${m[1]}` : `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`;
  return s;
}
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

export function WinsoftReportPage({ group }: { group: string }): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [forms, setForms] = useState<WsReportForm[]>([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string>(group === 'duoc' ? TON_KHO : '');
  const [variant, setVariant] = useState(0);
  const [params, setParams] = useState<WsReportParam[]>([]);
  const [blocked, setBlocked] = useState<string[]>();
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [lk, setLk] = useState<Awaited<ReturnType<typeof wsReportLookups>>>();
  const [items, setItems] = useState<WsCode[]>([]);
  const [result, setResult] = useState<WsReportResult>();
  const [busy, setBusy] = useState<string>();
  const [layouts, setLayouts] = useState<WsPrintLayoutInfo[]>([]);
  const [mau, setMau] = useState('');
  const [ton, setTon] = useState({ kho: '', byLot: false, duoiHanMuc: false, sapHetHanNgay: 0 });

  useEffect(() => {
    wsReportCatalog(group)
      .then((r) => setForms(r.forms || []))
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, [group]);
  useEffect(() => {
    wsPrintLayoutList()
      .then((r) => setLayouts(r.layouts || []))
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!code) return;
    wsReportLookups(code)
      .then(setLk)
      .catch(() => undefined);
  }, [code]);

  const form = forms.find((f) => f.form === sel);
  useEffect(() => {
    setResult(undefined);
    setBlocked(undefined);
    setParams([]);
    if (!form || !code) return;
    setBusy('Đang đọc tham số...');
    wsReportParams(code, form.form, variant)
      .then((r) => {
        if (!r.ok) throw new Error(r.error);
        setParams(r.params || []);
        setBlocked(r.blocked);
        const v: Record<string, unknown> = {};
        const today = iso(new Date());
        for (const p of r.params || []) {
          if (p.kind === 'date-from') v[p.name] = `${today.slice(0, 8)}01`;
          else if (p.kind === 'date-to' || p.kind === 'date') v[p.name] = today;
          else if (p.kind === 'paid') v[p.name] = 1;
        }
        setValues(v);
      })
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }))
      .finally(() => setBusy(undefined));
  }, [form, variant, code]);

  const run = async (): Promise<void> => {
    if (!code) return;
    setBusy('Đang chạy báo cáo...');
    setResult(undefined);
    try {
      const r = sel === TON_KHO ? await wsTonKho(code, ton) : form ? await wsReportRun(code, form.form, variant, values) : undefined;
      if (r && !r.ok) throw new Error(r.error);
      setResult(r);
    } catch (e) {
      showNotification({ color: 'red', title: 'Báo cáo', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const shownForms = useMemo(() => {
    const t = q.trim().toLowerCase();
    return forms.filter((f) => !t || f.name.toLowerCase().includes(t) || f.form.toLowerCase().includes(t));
  }, [forms, q]);

  const title = sel === TON_KHO ? 'Tồn kho hiện tại' : form?.name || '';
  const exportCsv = (): void => {
    if (!result?.columns || !result.rows) return;
    const head = result.columns.map((c) => `"${c.caption.replace(/"/g, '""')}"`).join(',');
    const body = result.rows.map((r) => result.columns!.map((c) => `"${cell(r[c.field]).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([`﻿${head}\r\n${body}`], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/[^\p{L}\p{N}]+/gu, '_')}_${iso(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  /** Mẫu in WinSoft: mẫu form gọi trước, rồi các mẫu khác xếp theo số trường khớp với cột kết quả. */
  const mauList = useMemo(() => {
    const cols = new Set((result?.columns || []).map((c) => c.field.toLowerCase()));
    const score = (l: WsPrintLayoutInfo): number => l.fields.filter((f) => cols.has(f.slice(f.lastIndexOf('.') + 1).toLowerCase())).length;
    const own = layouts.filter((l) => form && l.forms.includes(form.form));
    const other = layouts
      .filter((l) => !own.includes(l) && score(l) > 0)
      .sort((a, b) => score(b) - score(a))
      .slice(0, 40);
    return { own, other, score };
  }, [layouts, result, form]);
  useEffect(() => setMau(mauList.own[0]?.name || ''), [mauList.own]);
  const printMau = async (): Promise<void> => {
    if (!mau || !result?.rows) return;
    try {
      const r = await wsPrintLayout(mau);
      if (!r.layout) throw new Error(r.error || 'Không tải được mẫu in');
      const p: Record<string, unknown> = { CompanyName: site?.organizationRef.display, CompanyInfo: site?.organizationRef.display, TenBenhVien: site?.organizationRef.display };
      for (const [k, v] of Object.entries(values)) p[k.replace(/^@/, '')] = v;
      const ds = params.filter((x) => x.kind === 'date').map((x) => values[x.name]).filter(Boolean) as string[];
      if (ds[0]) p.DateFrom = p.TuNgay = p.FromDate = ds[0];
      if (ds[1]) p.DateTo = p.DenNgay = p.ToDate = ds[1];
      openPrintHtml(renderWinsoftPrint(r.layout, result.rows as Record<string, unknown>[], p, { autoPrint: true }));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const print = (): void => {
    if (!result?.columns || !result.rows) return;
    const cols = result.columns;
    const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@page{size:A4 landscape;margin:10mm} body{font-family:'Times New Roman',serif;font-size:10.5pt}
h1{text-align:center;font-size:14pt;margin:4px 0} table{border-collapse:collapse;width:100%} th,td{border:1px solid #000;padding:2px 4px;vertical-align:top} th{background:#eee}
td.n{text-align:right}</style></head><body><div>${esc(site?.organizationRef.display || '')}</div><h1>${esc(title.replace(/^[^|]*\|\s*/, '').toUpperCase())}</h1>
<table><tr>${cols.map((c) => `<th>${esc(c.caption)}</th>`).join('')}</tr>${result.rows
      .map((r) => `<tr>${cols.map((c) => `<td${typeof r[c.field] === 'number' ? ' class="n"' : ''}>${esc(cell(r[c.field]))}</td>`).join('')}</tr>`)
      .join('')}</table><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
    openPrintHtml(html);
  };

  /** Phương án nhiều bước (xử lý → xem) có tham số trùng loại (vd. 2 ô kho) → nhập 1 lần, điền cho cả nhóm. */
  const setKind = (p: WsReportParam, val: unknown): void =>
    setValues((v) => {
      const n = { ...v, [p.name]: val };
      if (!['text', 'number', 'bit', 'date'].includes(p.kind)) for (const q of params) if (q.kind === p.kind) n[q.name] = val;
      return n;
    });
  const pick = (p: WsReportParam, opts: WsCode[] | undefined, allLabel = '— Tất cả —'): React.ReactNode => (
    <select value={String(values[p.name] ?? '')} onChange={(e) => setKind(p, e.target.value)} style={{ height: 24, maxWidth: 260 }}>
      <option value="">{allLabel}</option>
      {(opts || []).map((o) => (
        <option key={o.code} value={o.code}>
          {o.name}
        </option>
      ))}
    </select>
  );
  const input = (p: WsReportParam): React.ReactNode => {
    switch (p.kind) {
      case 'date-from':
      case 'date-to':
      case 'date':
        return <input type="date" value={String(values[p.name] ?? '')} onChange={(e) => setKind(p, e.target.value)} />;
      case 'kho':
        return pick(p, lk?.kho);
      case 'khoa':
        return pick(p, lk?.khoa);
      case 'nhan-vien':
        return pick(p, lk?.nhanVien);
      case 'loai-thuoc':
        return pick(p, lk?.loaiThuoc);
      case 'doi-tuong':
        return pick(p, lk?.doiTuong);
      case 'phan-he':
        return pick(p, lk?.phanHe);
      case 'goi':
        return pick(p, lk?.goi);
      case 'thuoc':
        return (
          <span>
            <input
              list={`items-${p.name}`}
              placeholder="gõ tên thuốc (trống = tất cả)"
              style={{ width: 220 }}
              onChange={(e) => {
                const t = e.target.value;
                const hit = items.find((i) => `${i.name} (${i.code})` === t);
                setKind(p, hit ? hit.code : '');
                if (t.length >= 2 && !hit && code) wsReportItems(code, t).then((r) => setItems(r.items || []));
              }}
            />
            <datalist id={`items-${p.name}`}>
              {items.map((i) => (
                <option key={i.code} value={`${i.name} (${i.code})`} />
              ))}
            </datalist>
          </span>
        );
      case 'paid':
      case 'bit':
        return <input type="checkbox" checked={!!Number(values[p.name] ?? 0)} onChange={(e) => setKind(p, e.target.checked ? 1 : 0)} />;
      default:
        return (
          <input
            type={p.kind === 'number' ? 'number' : 'text'}
            placeholder={p.default != null ? `mặc định ${p.default}` : ''}
            value={String(values[p.name] ?? '')}
            onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
            style={{ width: 120 }}
          />
        );
    }
  };

  const cols: WsColumn<Record<string, unknown>>[] = (result?.columns || []).map((c) => ({
    field: c.field,
    caption: c.caption,
    width: Math.min(260, Math.max(70, c.caption.length * 8)),
    render: (r) => cell(r[c.field]),
    align: undefined,
  }));

  return (
    <Box style={{ display: 'flex', gap: 4, minWidth: 1150, height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 40px)', minHeight: 560 }}>
      <WsGroup title={GROUP_TITLE[group] || 'Báo cáo'} style={{ width: 330, flex: 'none' }} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 4 }}>
        <input placeholder="Tìm báo cáo..." value={q} onChange={(e) => setQ(e.target.value)} />
        <Box style={{ flex: 1, minHeight: 0, overflow: 'auto', border: '1px solid #c5d3e8', background: '#fff' }}>
          {group === 'duoc' ? (
            <div onClick={() => setSel(TON_KHO)} style={{ padding: '3px 6px', fontSize: 12, cursor: 'pointer', background: sel === TON_KHO ? '#dbeafe' : undefined, fontWeight: 600 }}>
              Dược | Tồn kho hiện tại – hạn mức – hạn dùng
            </div>
          ) : null}
          {shownForms.map((f) => (
            <div
              key={f.form}
              onClick={() => {
                setSel(f.form);
                setVariant(0);
              }}
              title={f.form}
              style={{ padding: '3px 6px', fontSize: 12, cursor: 'pointer', borderTop: '1px solid #eef2f7', background: sel === f.form ? '#dbeafe' : undefined }}
            >
              {f.name}
            </div>
          ))}
        </Box>
        <Text size="xs" c="dimmed">
          {forms.length} báo cáo · đọc CSDL WinSoft, không ghi
        </Text>
      </WsGroup>

      <WsGroup title={title || 'Chọn báo cáo'} style={{ flex: 1, minWidth: 0 }} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 6 }}>
        {sel === TON_KHO ? (
          <Group gap={10}>
            <label style={{ fontSize: 12 }}>
              Kho{' '}
              <select value={ton.kho} onChange={(e) => setTon((t) => ({ ...t, kho: e.target.value }))} style={{ height: 24 }}>
                <option value="">— Tất cả kho —</option>
                {(lk?.kho || []).map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ fontSize: 12 }}>
              <input type="checkbox" checked={ton.byLot} onChange={(e) => setTon((t) => ({ ...t, byLot: e.target.checked }))} /> Chi tiết theo lô / hạn dùng
            </label>
            <label style={{ fontSize: 12 }}>
              <input type="checkbox" checked={ton.duoiHanMuc} onChange={(e) => setTon((t) => ({ ...t, duoiHanMuc: e.target.checked }))} /> Dưới hạn mức tồn
            </label>
            <label style={{ fontSize: 12 }}>
              Sắp hết hạn trong{' '}
              <input type="number" value={ton.sapHetHanNgay || ''} placeholder="ngày" style={{ width: 60 }} onChange={(e) => setTon((t) => ({ ...t, sapHetHanNgay: Number(e.target.value) || 0, byLot: Number(e.target.value) > 0 ? true : t.byLot }))} /> ngày
            </label>
          </Group>
        ) : form ? (
          <>
            {form.variants.length > 1 ? (
              <Group gap={6}>
                <Text size="xs">Phương án (hàm WinSoft):</Text>
                <select value={variant} onChange={(e) => setVariant(Number(e.target.value))} style={{ height: 24 }}>
                  {form.variants.map((v) => (
                    <option key={v.index} value={v.index}>
                      {v.label}
                      {v.temp ? ' (xử lý số liệu trên bảng tạm)' : v.sql ? ' (truy vấn của form)' : ''}
                    </option>
                  ))}
                </select>
              </Group>
            ) : null}
            {blocked?.length ? (
              <Alert color="red" p={6}>
                <Text size="xs">Không chạy được: SP này ghi dữ liệu WinSoft trên server hiện tại — {blocked.slice(0, 3).join('; ')}</Text>
              </Alert>
            ) : null}
            <Group gap={12}>
              {params.filter((p, i) => ['text', 'number', 'bit', 'date'].includes(p.kind) || params.findIndex((q) => q.kind === p.kind) === i).map((p) => (
                <label key={p.name} style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }} title={`${p.name} (${p.type})`}>
                  {p.label || LABEL[p.kind] || p.name.replace('@', '')} {input(p)}
                </label>
              ))}
            </Group>
          </>
        ) : (
          <Text c="dimmed" size="sm">
            Chọn một báo cáo bên trái.
          </Text>
        )}
        {sel ? (
          <Group gap={6}>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void run()} disabled={!!busy || !!blocked?.length}>
              Xem báo cáo
            </button>
            <button type="button" style={BTN} onClick={exportCsv} disabled={!result?.rows?.length}>
              Xuất Excel (CSV)
            </button>
            <button type="button" style={BTN} onClick={print} disabled={!result?.rows?.length}>
              In
            </button>
            {mauList.own.length || mauList.other.length ? (
              <>
                <select value={mau} onChange={(e) => setMau(e.target.value)} style={{ height: 24, maxWidth: 260 }} title="Mẫu in WinSoft (rpt_*)">
                  <option value="">— Mẫu in WinSoft —</option>
                  {mauList.own.length ? (
                    <optgroup label="Mẫu của form này">
                      {mauList.own.map((l) => (
                        <option key={l.name} value={l.name}>
                          {l.name}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                  {mauList.other.length ? (
                    <optgroup label="Mẫu khác có trường khớp">
                      {mauList.other.map((l) => (
                        <option key={l.name} value={l.name}>
                          {l.name} ({mauList.score(l)} trường)
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                </select>
                <button type="button" style={BTN} onClick={() => void printMau()} disabled={!mau || !result?.rows?.length}>
                  In theo mẫu WinSoft
                </button>
              </>
            ) : null}
            {busy ? (
              <Text size="xs" c="dimmed">
                {busy}
              </Text>
            ) : result ? (
              <Text size="xs" c="dimmed">
                {result.total?.toLocaleString('vi-VN')} dòng{result.ms != null ? ` · ${result.ms} ms` : ''}
                {result.truncated ? ' · chỉ hiện 20.000 dòng đầu' : ''}
              </Text>
            ) : null}
            {result?.temp ? (
              <Badge size="sm" variant="light" color="teal">
                Xử lý số liệu trên bảng tạm — không ghi WinSoft
              </Badge>
            ) : null}
          </Group>
        ) : null}
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid columns={cols} rows={result?.rows || []} height="100%" emptyText={busy || (result ? 'Không có số liệu' : '')} />
        </Box>
      </WsGroup>
    </Box>
  );
}
