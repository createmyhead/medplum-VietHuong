/**
 * Đợt 8g — xét nghiệm KSK (core /kskxn/*), bố cục như WinSoft:
 *   KskXnPage           /ksk/xet-nghiem   frmKSK_Lab_LayMau + frmKSK_Lab_KetQuaNew_Result — DS nhân viên / XN, Lấy mẫu (ID mẫu),
 *                                         nhập kết quả theo chỉ số (Chỉ số XN, Kết quả, Đơn vị, BT), in phiếu KQ
 *   KskSoXnPage         /ksk/so-xn        frmKSK_BC_SoXetNghiem — sổ xét nghiệm KSK
 *   KskTongHopClsPage   /ksk/tong-hop-cls frmKSK_BC_TongHopKQCLS_BenhLy — tổng hợp KQ CLS bất thường theo chỉ số + danh sách NV
 */
import { Alert, Group, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { listContracts, type KskContract } from '../lib/ksk-hd';
import { goiYChiSo, kskKetQua, kskLayMau, kskSoXn, kskTongHopCls, kskXnDs, type KskTongHop, type KskXnFilter, type KskXnRow } from '../lib/ksk-xn';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
const vnToday = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const dmyhm = (s?: string | null): string => (s ? new Date(Date.parse(s) + 7 * 3600000).toISOString().slice(0, 16).replace('T', ' ').replace(/^(\d{4})-(\d{2})-(\d{2})/, '$3/$2/$1') : '');
const GT: Record<string, string> = { nam: 'Nam', nu: 'Nữ', khac: 'Khác' };
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const refText = (lo?: number | null, hi?: number | null): string => (lo == null && hi == null ? '' : `${lo ?? ''} - ${hi ?? ''}`);

function useFilter(): { code: string; siteName: string; contracts: KskContract[]; f: KskXnFilter; setF: (f: KskXnFilter) => void; bar: React.ReactNode } {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [contracts, setContracts] = useState<KskContract[]>([]);
  const [f, setF] = useState<KskXnFilter>({ from: vnToday(), to: vnToday() });
  useEffect(() => {
    if (code) listContracts(code, {}).then(setContracts).catch(() => undefined);
  }, [code]);
  const bar = (
    <Group gap={6}>
      <span style={{ fontSize: 12 }}>Từ</span>
      <input type="date" style={IN} value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} />
      <span style={{ fontSize: 12 }}>đến</span>
      <input type="date" style={IN} value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} />
      <select style={{ ...IN, width: 240 }} value={f.contractId || ''} onChange={(e) => setF({ ...f, contractId: e.target.value || undefined })}>
        <option value="">— Tất cả hợp đồng —</option>
        {contracts.map((c) => <option key={c.id} value={c.id}>{c.contract_code} · {c.company_name}</option>)}
      </select>
    </Group>
  );
  return { code, siteName: site?.organizationRef.display || '', contracts, f, setF, bar };
}

function printKq(siteName: string, rows: KskXnRow[]): void {
  if (!rows.length) return;
  const r0 = rows[0];
  const body = rows
    .map(
      (r) =>
        `<tr><td colspan="4"><b>${esc(r.service_name)}</b></td></tr>` +
        (r.lab_values || [])
          .map((v) => `<tr><td style="padding-left:14px">${esc(v.name)}</td><td style="text-align:center;${v.flag ? 'font-weight:bold' : ''}">${esc(v.value)}${v.flag ? ` ${v.flag}` : ''}</td><td>${esc(v.unit || '')}</td><td>${esc(refText(v.ref_low, v.ref_high))}</td></tr>`)
          .join('')
    )
    .join('');
  openPrintHtml(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>KQ XN ${esc(r0.full_name)}</title><style>@page{size:A4;margin:12mm} body{font-family:'Times New Roman';font-size:12pt} h2{text-align:center;margin:6px 0} table.b{border-collapse:collapse;width:100%} table.b td,table.b th{border:1px solid #000;padding:2px 4px}</style></head><body>
<div>${esc(siteName)}</div><h2>PHIẾU KẾT QUẢ XÉT NGHIỆM</h2>
<div>Họ tên: <b>${esc(r0.full_name)}</b> · Giới: ${esc(GT[r0.gender] || r0.gender)} · Năm sinh: ${esc(String(r0.birth_date).slice(0, 4))} · Mã NV: ${esc(r0.staff_code)}</div>
<div>Đơn vị: ${esc(r0.company_name)} (HĐ ${esc(r0.contract_code)}) · ID mẫu: ${esc(r0.sample_no ?? '')} · Lấy mẫu: ${esc(dmyhm(r0.sample_at))}</div>
<table class="b" style="margin-top:8px"><tr><th>Chỉ số xét nghiệm</th><th>Kết quả</th><th>Đơn vị</th><th>Trị số bình thường</th></tr>${body}</table>
<p>Kết luận: ${rows.map((r) => esc(r.result_text || '')).filter(Boolean).join('; ')}</p>
<p style="text-align:right;margin-right:40px">Ngày ${esc(dmyhm(new Date().toISOString()).slice(0, 10))}<br/><b>Người thực hiện</b></p></body></html>`);
}

type Entry = { code: string; name: string; value: string; unit: string; refLow?: number; refHigh?: number };

export function KskXnPage(): React.JSX.Element {
  const { code, siteName, f, setF, bar } = useFilter();
  const [rows, setRows] = useState<KskXnRow[]>([]);
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [cur, setCur] = useState<KskXnRow>();
  const [vals, setVals] = useState<Entry[]>([]);
  const [ketLuan, setKetLuan] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!code) return;
    try {
      setErr('');
      const r = (await kskXnDs(code, f)).rows;
      setRows(r);
      setChon(new Set());
      setCur((c) => (c ? r.find((x) => x.id === c.id) : c));
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code, f]);
  useEffect(() => {
    void load();
  }, [load]);

  const mo = (r: KskXnRow): void => {
    setCur(r);
    setKetLuan('');
    setVals(
      r.lab_values?.length
        ? r.lab_values.map((v) => ({ code: v.code, name: v.name, value: v.value, unit: v.unit || '', refLow: v.ref_low ?? undefined, refHigh: v.ref_high ?? undefined }))
        : goiYChiSo(r.service_code, r.service_name).map((a) => ({ ...a, value: '' }))
    );
  };
  const act = async (fn: () => Promise<string>): Promise<void> => {
    setBusy(true);
    try {
      showNotification({ color: 'teal', message: await fn() });
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const ids = [...chon];
  const cuaNv = cur ? rows.filter((r) => r.member_id === cur.member_id && r.result_at) : [];
  const flag = (v: Entry): string => {
    const n = Number(v.value.replace(',', '.'));
    if (!v.value || !Number.isFinite(n)) return '';
    return v.refLow != null && n < v.refLow ? 'L' : v.refHigh != null && n > v.refHigh ? 'H' : '';
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(560px, 1fr) 520px', gap: 6 }}>
      <WsGroup
        title="Lấy mẫu - trả kết quả xét nghiệm KSK"
        right={
          <Group gap={4}>
            <select style={IN} value={f.trangThai || ''} onChange={(e) => setF({ ...f, trangThai: e.target.value as KskXnFilter['trangThai'] })}>
              <option value="">Tất cả</option>
              <option value="cho-lay">Chờ lấy mẫu</option>
              <option value="da-lay">Đã lấy mẫu, chờ KQ</option>
              <option value="co-kq">Đã có KQ</option>
            </select>
            <input style={{ ...IN, width: 130 }} placeholder="Tên / mã NV" value={f.q || ''} onChange={(e) => setF({ ...f, q: e.target.value })} />
          </Group>
        }
      >
        <Group gap={6} mb={6} justify="space-between">
          {bar}
          <Group gap={4}>
            <button type="button" style={BTN} disabled={busy || !ids.length} onClick={() => void act(async () => { const r = await kskLayMau(code, ids); return `Đã lấy mẫu ${r.lay} XN${r.bo_qua ? ` (bỏ qua ${r.bo_qua} đã lấy)` : ''}`; })}>Lấy mẫu ({ids.length})</button>
            <button type="button" style={BTN} disabled={busy || !ids.length} onClick={() => window.confirm('Hủy lấy mẫu các XN đã chọn?') && void act(async () => `Đã hủy lấy mẫu ${(await kskLayMau(code, ids, true)).huy} XN`)}>Hủy lấy mẫu</button>
          </Group>
        </Group>
        {err && <Alert color="red" p={6} mb={6}><Text size="xs">{err}</Text></Alert>}
        <WsGrid
          height="calc(100dvh - 210px)"
          rows={rows as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={cur?.id}
          groupBy={['company_name']}
          groupLabel={{ company_name: 'Công ty' }}
          onRowClick={(r) => mo(r as unknown as KskXnRow)}
          emptyText="Không có xét nghiệm KSK trong khoảng ngày"
          columns={[
            {
              field: 'chon',
              caption: '',
              width: 26,
              render: (r) => (
                <input
                  type="checkbox"
                  checked={chon.has(String(r.id))}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    const s = new Set(chon);
                    if (e.target.checked) s.add(String(r.id));
                    else s.delete(String(r.id));
                    setChon(s);
                  }}
                />
              ),
            },
            { field: 'staff_code', caption: 'Mã NV', width: 70 },
            { field: 'full_name', caption: 'Họ tên', width: 150 },
            { field: 'gender', caption: 'Giới', width: 40, render: (r) => GT[String(r.gender)] },
            { field: 'service_name', caption: 'Xét nghiệm', width: 160 },
            { field: 'sample_no', caption: 'ID Mẫu', width: 55, align: 'right' },
            { field: 'sample_at', caption: 'Ngày lấy mẫu', width: 105, render: (r) => dmyhm(r.sample_at as string) },
            { field: 'result_at', caption: 'Ngày KQ', width: 105, render: (r) => dmyhm(r.result_at as string) },
            { field: 'result_text', caption: 'Kết quả', width: 200, render: (r) => <span style={{ color: /^Bất thường/.test(String(r.result_text || '')) ? '#c92a2a' : undefined }}>{String(r.result_text || '')}</span> },
          ]}
        />
      </WsGroup>
      <WsGroup
        title={cur ? `${cur.full_name} — ${cur.service_name}` : 'Kết quả xét nghiệm'}
        right={
          cur ? (
            <Group gap={4}>
              <button type="button" style={BTN} onClick={() => setVals([...vals, { code: '', name: '', value: '', unit: '' }])}>Thêm chỉ số</button>
              <button type="button" style={BTN} disabled={!cuaNv.length} onClick={() => printKq(siteName, cuaNv)}>In KQ</button>
            </Group>
          ) : undefined
        }
      >
        {!cur && <Text size="xs" c="dimmed">Chọn một xét nghiệm để nhập kết quả.</Text>}
        {cur && (
          <>
            {!cur.sample_at && <Alert color="orange" p={6} mb={6}><Text size="xs">Chưa lấy mẫu — chọn dòng và bấm "Lấy mẫu" trước.</Text></Alert>}
            {cur.member_status === 'da_duyet' && <Alert color="gray" p={6} mb={6}><Text size="xs">Hồ sơ đã duyệt — chỉ xem.</Text></Alert>}
            <WsGrid
              height={360}
              rows={vals.map((v, i) => ({ ...v, _i: i })) as unknown as Record<string, unknown>[]}
              rowKey={(r) => String(r._i)}
              columns={[
                { field: 'name', caption: 'Chỉ số xét nghiệm', width: 170, render: (r) => <input style={{ width: '100%', fontSize: 12 }} value={String(r.name)} onChange={(e) => setVals(vals.map((x, i) => (i === Number(r._i) ? { ...x, name: e.target.value, code: x.code || e.target.value.toUpperCase().replace(/\s+/g, '-') } : x)))} /> },
                {
                  field: 'value',
                  caption: 'Kết quả',
                  width: 80,
                  render: (r) => {
                    const fl = flag(vals[Number(r._i)]);
                    return <input style={{ width: '100%', fontSize: 12, textAlign: 'right', color: fl ? '#c92a2a' : undefined, fontWeight: fl ? 700 : undefined }} value={String(r.value)} onChange={(e) => setVals(vals.map((x, i) => (i === Number(r._i) ? { ...x, value: e.target.value } : x)))} />;
                  },
                },
                { field: 'flag', caption: '', width: 22, render: (r) => <b style={{ color: '#c92a2a' }}>{flag(vals[Number(r._i)])}</b> },
                { field: 'unit', caption: 'Đơn vị', width: 70 },
                { field: 'ref', caption: 'BT', width: 80, render: (r) => refText(r.refLow as number | undefined, r.refHigh as number | undefined) },
                { field: 'x', caption: '', width: 30, render: (r) => <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => setVals(vals.filter((_, i) => i !== Number(r._i)))}>×</button> },
              ]}
            />
            <TextInput size="xs" mt={6} label="Kết luận (để trống = tự tóm tắt chỉ số bất thường)" value={ketLuan} onChange={(e) => setKetLuan(e.currentTarget.value)} />
            <Group justify="flex-end" mt={6}>
              <button
                type="button"
                style={BTN}
                disabled={busy || !cur.sample_at || cur.member_status === 'da_duyet'}
                onClick={() =>
                  void act(async () => {
                    const r = await kskKetQua(code, cur.id, vals.filter((v) => v.value.trim()).map((v) => ({ code: v.code || v.name, name: v.name, value: v.value, unit: v.unit || undefined, refLow: v.refLow, refHigh: v.refHigh })), ketLuan || undefined);
                    return `Đã lưu KQ — ${r.result_text}`;
                  })
                }
              >
                Lưu kết quả
              </button>
            </Group>
          </>
        )}
      </WsGroup>
    </div>
  );
}

export function KskSoXnPage(): React.JSX.Element {
  const { code, siteName, f, bar } = useFilter();
  const [rows, setRows] = useState<KskXnRow[]>([]);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    if (!code) return;
    try {
      setErr('');
      setRows((await kskSoXn(code, f)).rows);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code, f]);
  useEffect(() => {
    void load();
  }, [load]);
  const flat = useMemo(
    () => rows.map((r, i) => ({ ...r, _key: r.id, stt: i + 1, nam_sinh: String(r.birth_date).slice(0, 4), gioi: GT[r.gender], chi_so: (r.lab_values || []).map((v) => `${v.name}: ${v.value}${v.unit ? ` ${v.unit}` : ''}${v.flag ? ` (${v.flag})` : ''}`).join('; ') })),
    [rows]
  );
  const print = (): void =>
    openPrintHtml(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Sổ XN KSK</title><style>@page{size:A4 landscape;margin:10mm} body{font-family:'Times New Roman';font-size:10pt} table{border-collapse:collapse;width:100%} td,th{border:1px solid #000;padding:2px 3px;vertical-align:top}</style></head><body>
<div>${esc(siteName)}</div><h3 style="text-align:center">SỔ XÉT NGHIỆM KHÁM SỨC KHỎE<br/><small>Từ ${esc(f.from)} đến ${esc(f.to)}</small></h3>
<table><tr><th>STT</th><th>ID mẫu</th><th>Ngày lấy mẫu</th><th>Họ tên</th><th>Năm sinh</th><th>Giới</th><th>Đơn vị</th><th>Xét nghiệm</th><th>Kết quả</th><th>Ngày KQ</th><th>Người TH</th></tr>
${flat.map((r) => `<tr><td>${r.stt}</td><td>${esc(r.sample_no)}</td><td>${esc(dmyhm(r.sample_at))}</td><td>${esc(r.full_name)}</td><td>${esc(r.nam_sinh)}</td><td>${esc(r.gioi)}</td><td>${esc(r.company_name)}</td><td>${esc(r.service_name)}</td><td>${esc(r.chi_so || r.result_text)}</td><td>${esc(dmyhm(r.result_at))}</td><td>${esc(r.result_by)}</td></tr>`).join('')}</table></body></html>`);
  return (
    <WsGroup title="KSK | BC Sổ Xét Nghiệm KSK" right={<Group gap={4}><button type="button" style={BTN} onClick={() => void load()}>Xem</button><button type="button" style={BTN} disabled={!flat.length} onClick={print}>In sổ</button></Group>}>
      <Group mb={6}>{bar}<Text size="xs">{flat.length} xét nghiệm</Text></Group>
      {err && <Alert color="red" p={6} mb={6}><Text size="xs">{err}</Text></Alert>}
      <WsGrid
        height="calc(100dvh - 190px)"
        rows={flat as unknown as Record<string, unknown>[]}
        rowKey={(r) => String(r._key)}
        emptyText="Chưa có kết quả XN KSK trong khoảng ngày"
        columns={[
          { field: 'stt', caption: 'STT', width: 40 },
          { field: 'sample_no', caption: 'ID mẫu', width: 55 },
          { field: 'sample_at', caption: 'Ngày lấy mẫu', width: 105, render: (r) => dmyhm(r.sample_at as string) },
          { field: 'full_name', caption: 'Họ tên', width: 150 },
          { field: 'nam_sinh', caption: 'Năm sinh', width: 60 },
          { field: 'gioi', caption: 'Giới', width: 40 },
          { field: 'company_name', caption: 'Đơn vị', width: 150 },
          { field: 'service_name', caption: 'Xét nghiệm', width: 150 },
          { field: 'chi_so', caption: 'Kết quả', width: 320 },
          { field: 'result_at', caption: 'Ngày KQ', width: 105, render: (r) => dmyhm(r.result_at as string) },
        ]}
      />
    </WsGroup>
  );
}

export function KskTongHopClsPage(): React.JSX.Element {
  const { code, siteName, f, bar } = useFilter();
  const [d, setD] = useState<KskTongHop>();
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    if (!code) return;
    try {
      setErr('');
      setD(await kskTongHopCls(code, f));
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code, f]);
  useEffect(() => {
    void load();
  }, [load]);
  const print = (): void => {
    if (!d) return;
    openPrintHtml(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Tổng hợp KQ CLS</title><style>@page{size:A4;margin:10mm} body{font-family:'Times New Roman';font-size:11pt} table{border-collapse:collapse;width:100%;margin-bottom:10px} td,th{border:1px solid #000;padding:2px 4px}</style></head><body>
<div>${esc(siteName)}</div><h3 style="text-align:center">TỔNG HỢP KẾT QUẢ CẬN LÂM SÀNG BỆNH LÝ<br/><small>Từ ${esc(f.from)} đến ${esc(f.to)} · ${d.so_nv} nhân viên, ${d.so_nv_bat_thuong} có bất thường</small></h3>
<table><tr><th>Loại</th><th>Chỉ số / dịch vụ</th><th>Số làm</th><th>Tăng</th><th>Giảm</th><th>Bất thường</th><th>Tỷ lệ %</th></tr>${d.tong.map((r) => `<tr><td>${esc(r.loai)}</td><td>${esc(r.ten)}</td><td>${r.so_lam}</td><td>${r.tang}</td><td>${r.giam}</td><td>${r.bat_thuong}</td><td>${r.ty_le}</td></tr>`).join('')}</table>
<table><tr><th>Công ty</th><th>Mã NV</th><th>Họ tên</th><th>Chỉ số / dịch vụ</th><th>Kết quả</th><th>Đánh giá</th></tr>${d.chi_tiet.map((r) => `<tr><td>${esc(r.company_name)}</td><td>${esc(r.staff_code)}</td><td>${esc(r.full_name)}</td><td>${esc(r.chi_so)}</td><td>${esc(r.ket_qua)}</td><td>${esc(r.danh_gia)}</td></tr>`).join('')}</table></body></html>`);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <WsGroup title="Tổng hợp kết quả cận lâm sàng bệnh lý" right={<Group gap={4}><button type="button" style={BTN} onClick={() => void load()}>Xem</button><button type="button" style={BTN} disabled={!d} onClick={print}>In</button></Group>}>
        <Group>{bar}{d && <Text size="xs">{d.so_nv} nhân viên có KQ CLS · {d.so_nv_bat_thuong} có bất thường</Text>}</Group>
        {err && <Alert color="red" p={6} mt={6}><Text size="xs">{err}</Text></Alert>}
      </WsGroup>
      <WsGrid
        height={260}
        rows={(d?.tong || []).map((r) => ({ ...r, _key: `${r.loai}|${r.ma}` })) as unknown as Record<string, unknown>[]}
        rowKey={(r) => String(r._key)}
        emptyText="Chưa có kết quả CLS"
        columns={[
          { field: 'loai', caption: 'Loại', width: 100 },
          { field: 'ten', caption: 'Chỉ số / dịch vụ', width: 220 },
          { field: 'so_lam', caption: 'Số làm', width: 70, align: 'right' },
          { field: 'tang', caption: 'Tăng', width: 60, align: 'right' },
          { field: 'giam', caption: 'Giảm', width: 60, align: 'right' },
          { field: 'bat_thuong', caption: 'Bất thường / bệnh lý', width: 120, align: 'right' },
          { field: 'ty_le', caption: 'Tỷ lệ %', width: 70, align: 'right' },
        ]}
      />
      <WsGrid
        height="calc(100dvh - 470px)"
        rows={(d?.chi_tiet || []).map((r, i) => ({ ...r, _key: i })) as unknown as Record<string, unknown>[]}
        rowKey={(r) => String(r._key)}
        groupBy={['company_name']}
        groupLabel={{ company_name: 'Công ty' }}
        emptyText="Không có kết quả bất thường"
        columns={[
          { field: 'staff_code', caption: 'Mã NV', width: 70 },
          { field: 'full_name', caption: 'Họ tên', width: 160 },
          { field: 'gender', caption: 'Giới', width: 40, render: (r) => GT[String(r.gender)] },
          { field: 'birth_date', caption: 'Năm sinh', width: 60, render: (r) => String(r.birth_date).slice(0, 4) },
          { field: 'chi_so', caption: 'Chỉ số / dịch vụ', width: 200 },
          { field: 'ket_qua', caption: 'Kết quả', width: 260 },
          { field: 'danh_gia', caption: 'Đánh giá', width: 80 },
        ]}
      />
    </div>
  );
}
