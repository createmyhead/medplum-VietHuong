import { Alert, Badge, Box, Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  STATUS_LABEL,
  VOUCHER_CONFIG,
  coreKhoList,
  getVoucher,
  lineAmount,
  listLots,
  listVouchers,
  saveVoucher,
  voucherAction,
  type LotRow,
  type Voucher,
  type VoucherLine,
  type VoucherType,
} from '../lib/duoc-phieu';
import { duocDmWinsoft, duocItems, type DuocItem } from '../lib/legacy-api';

/**
 * Phiếu kho Dược như WinSoft (Nhập kho, Chuyển kho, Hoàn trả, Dự trù, Hao phí, Nội bộ, Hủy, Kiểm kê).
 * Lưu → (Gửi duyệt) → Ghi sổ (cập nhật tồn theo lô; phiếu xuất không ghi lô thì trừ hạn gần trước) → Hủy ghi sổ.
 * Ghi vào CSDL HIS mới (core), không ghi WinSoft.
 */
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, width: '100%', boxSizing: 'border-box' };
const iso = (d: Date): string => d.toISOString().slice(0, 10);
const num = (v: unknown): number => Number(v) || 0;
const money = (v: unknown): string => Math.round(num(v)).toLocaleString('vi-VN');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const dmy = (s?: string | null): string => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');

type Opt = { code: string; name: string };

function emptyVoucher(type: VoucherType, kho: string): Partial<Voucher> {
  return { voucher_type: type, status: 'luu', warehouse_code: kho, doc_date: iso(new Date()), vat_pct: 0 };
}

export function DuocPhieuPage(props: { type: VoucherType }): React.JSX.Element {
  const cfg = VOUCHER_CONFIG[props.type];
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [from, setFrom] = useState(iso(new Date(Date.now() - 30 * 864e5)));
  const [to, setTo] = useState(iso(new Date()));
  const [list, setList] = useState<Voucher[]>([]);
  const [kho, setKho] = useState<Opt[]>([]);
  const [ncc, setNcc] = useState<Opt[]>([]);
  const [head, setHead] = useState<Partial<Voucher>>(emptyVoucher(props.type, ''));
  const [lines, setLines] = useState<VoucherLine[]>([]);
  const [q, setQ] = useState('');
  const [found, setFound] = useState<(DuocItem | LotRow)[]>([]);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const editable = !head.id || head.status === 'luu' || head.status === 'gui';

  const reload = useCallback(async () => {
    if (!code) return;
    try {
      setList(await listVouchers(code, { type: props.type, from, to }));
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code, props.type, from, to]);
  useEffect(() => {
    void reload();
  }, [reload]);
  useEffect(() => {
    if (!code) return;
    Promise.all([duocDmWinsoft(code, 'kho').catch(() => ({ rows: [] })), coreKhoList(code).catch(() => [])]).then(([w, c]) => {
      const m = new Map<string, Opt>();
      for (const r of w.rows || []) m.set(String(r.code), { code: String(r.code), name: String(r.name) });
      for (const r of c) if (!m.has(r.code)) m.set(r.code, { code: r.code, name: r.code });
      const opts = [...m.values()];
      setKho(opts);
      setHead((h) => (h.warehouse_code ? h : { ...h, warehouse_code: opts[0]?.code || '' }));
    });
    if (cfg.fields.includes('supplier'))
      duocDmWinsoft(code, 'ncc')
        .then((r) => setNcc((r.rows || []).map((x) => ({ code: String(x.code), name: String(x.name) }))))
        .catch(() => undefined);
  }, [code, cfg.fields]);

  // Tìm thuốc: phiếu nhập → danh mục WinSoft; phiếu xuất/kiểm kê → lô đang tồn ở kho xuất
  useEffect(() => {
    const t = q.trim();
    if (t.length < 2 || !code) {
      setFound([]);
      return;
    }
    const h = setTimeout(() => {
      const p =
        cfg.dir === 'in'
          ? duocItems(code, t).then((r) => r.rows || [])
          : listLots(code, head.warehouse_code || '', t, cfg.dir === 'count');
      p.then(setFound).catch((e: Error) => setErr(e.message));
    }, 300);
    return () => clearTimeout(h);
  }, [q, code, cfg.dir, head.warehouse_code]);

  const addFound = (x: DuocItem | LotRow): void => {
    if ('lot_number' in x) {
      const l = x as LotRow;
      setLines((ls) => [
        ...ls,
        {
          medication_code: l.medication_code,
          medication_name: l.medication_name,
          unit: l.unit,
          lot_number: l.lot_number,
          expiry_date: l.expiry_date?.slice(0, 10),
          qty_request: props.type === 'DU_TRU' ? 0 : null,
          qty: cfg.dir === 'count' ? num(l.qty_on_hand) : 0,
          unit_cost: num(l.unit_cost),
          sell_price: num(l.sell_price),
          bhyt_price: num(l.bhyt_price),
          note: cfg.dir === 'count' ? `Tồn sổ: ${num(l.qty_on_hand)}` : null,
        },
      ]);
    } else {
      const i = x as DuocItem;
      setLines((ls) => [
        ...ls,
        {
          medication_code: i.code,
          medication_name: i.name,
          unit: i.unit,
          reg_no: i.regNo,
          lot_number: '',
          expiry_date: '',
          qty: 0,
          unit_cost: num(i.unitCost),
          vat_pct: num(i.vatPct),
          discount_pct: 0,
          sell_price: num(i.sellPrice),
          bhyt_price: num(i.bhytPrice),
        },
      ]);
    }
    setQ('');
    setFound([]);
  };
  const setLine = (i: number, k: keyof VoucherLine, v: unknown): void => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));

  const open = async (v: Voucher): Promise<void> => {
    try {
      const full = await getVoucher(code, v.id);
      setHead({ ...full, doc_date: full.doc_date?.slice(0, 10), invoice_date: full.invoice_date?.slice(0, 10) });
      setLines((full.lines || []).map((l) => ({ ...l, expiry_date: l.expiry_date?.slice(0, 10), mfg_date: l.mfg_date?.slice(0, 10) })));
      setErr('');
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const fresh = (): void => {
    setHead(emptyVoucher(props.type, head.warehouse_code || kho[0]?.code || ''));
    setLines([]);
    setErr('');
  };
  const run = async (label: string, fn: () => Promise<Voucher>): Promise<void> => {
    setBusy(label);
    setErr('');
    try {
      const v = await fn();
      setHead({ ...v, doc_date: v.doc_date?.slice(0, 10), invoice_date: v.invoice_date?.slice(0, 10) });
      setLines((v.lines || []).map((l) => ({ ...l, expiry_date: l.expiry_date?.slice(0, 10), mfg_date: l.mfg_date?.slice(0, 10) })));
      showNotification({ color: 'green', message: `${label}: ${v.doc_number}` });
      await reload();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy('');
    }
  };
  const save = (): Promise<void> => run('Đã lưu', () => saveVoucher(code, { id: head.id, voucherType: props.type, header: head, lines }));
  const act = (a: 'gui' | 'ghi-so' | 'huy-ghi-so' | 'huy', label: string): void => {
    if (!head.id) return;
    let reason: string | undefined;
    if (a === 'huy' || a === 'huy-ghi-so') {
      reason = window.prompt(`Lý do ${label.toLowerCase()}:`) ?? undefined;
      if (reason === undefined) return;
    }
    void run(label, async () => {
      if (a !== 'huy-ghi-so' && a !== 'huy' && editable) await saveVoucher(code, { id: head.id, voucherType: props.type, header: head, lines });
      return voucherAction(code, head.id as string, a, reason);
    });
  };

  const totals = useMemo(() => {
    let tt = 0;
    let ck = 0;
    let vat = 0;
    for (const l of lines) {
      const a = num(l.qty) * num(l.unit_cost);
      const c = (a * num(l.discount_pct)) / 100;
      tt += a;
      ck += c;
      vat += ((a - c) * num(l.vat_pct)) / 100;
    }
    return { tt, ck, vat, sau: tt - ck + vat };
  }, [lines]);

  const khoName = (c?: string | null): string => (c ? kho.find((k) => k.code === c)?.name || c : '');
  const print = (): void => {
    const title = cfg.title.replace(/\s*\(.*\)$/, '').toUpperCase();
    const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(head.doc_number)}</title><style>
@page{size:A4;margin:12mm} body{font-family:'Times New Roman',serif;font-size:11pt} h1{text-align:center;font-size:15pt;margin:6px 0}
table{border-collapse:collapse;width:100%} th,td{border:1px solid #000;padding:2px 4px} th{background:#eee} td.n{text-align:right}
.sig{display:flex;justify-content:space-around;margin-top:18px;text-align:center} .sig div{width:24%}</style></head><body>
<div style="display:flex;justify-content:space-between"><div><b>${esc(site?.organizationRef.display)}</b><br>Kho: ${esc(khoName(head.warehouse_code))}</div><div>Số: <b>${esc(head.doc_number)}</b><br>Ngày: ${dmy(head.doc_date)}</div></div>
<h1>${esc(title)}</h1>
<div>${head.supplier_name || head.supplier_code ? `Nhà cung cấp: <b>${esc(head.supplier_name || head.supplier_code)}</b>` : ''}
${head.invoice_no ? ` · Hóa đơn số ${esc(head.invoice_no)} ký hiệu ${esc(head.invoice_symbol)} ngày ${dmy(head.invoice_date)}` : ''}
${head.to_warehouse ? `${cfg.toLabel || 'Kho nhận'}: <b>${esc(khoName(head.to_warehouse))}</b>` : ''}${head.department_code ? ` · Khoa/phòng: ${esc(head.department_code)}` : ''}
${head.shipper ? `<br>Người giao/nhận: ${esc(head.shipper)}` : ''}${head.reason ? `<br>Lý do: ${esc(head.reason)}` : ''}</div>
<table style="margin-top:6px"><tr><th>STT</th><th>Mã</th><th>Tên thuốc - VTTH</th><th>ĐVT</th><th>Số lô</th><th>Hạn dùng</th>${props.type === 'DU_TRU' ? '<th>SL yêu cầu</th>' : ''}<th>Số lượng</th><th>Đơn giá</th><th>VAT %</th><th>Thành tiền</th></tr>
${lines
  .map((l, i) => {
    const alloc = head.status === 'ghi_so' && l.allocations?.length ? l.allocations.map((a) => `${a.lot}${a.qty != null ? ` (${a.qty})` : ''}`).join(', ') : l.lot_number || '';
    return `<tr><td class="n">${i + 1}</td><td>${esc(l.medication_code)}</td><td>${esc(l.medication_name)}</td><td>${esc(l.unit)}</td><td>${esc(alloc)}</td><td>${dmy(l.expiry_date)}</td>${props.type === 'DU_TRU' ? `<td class="n">${num(l.qty_request)}</td>` : ''}<td class="n">${num(l.qty).toLocaleString('vi-VN')}</td><td class="n">${money(l.unit_cost)}</td><td class="n">${num(l.vat_pct)}</td><td class="n">${money(lineAmount(l))}</td></tr>`;
  })
  .join('')}
<tr><td colspan="${props.type === 'DU_TRU' ? 10 : 9}" class="n">Tiền hàng: ${money(totals.tt)} · Chiết khấu: ${money(totals.ck)} · Thuế: ${money(totals.vat)} · <b>Tổng cộng</b></td><td class="n"><b>${money(totals.sau)}</b></td></tr></table>
<div class="sig"><div><b>Người lập</b><br><i>(Ký, họ tên)</i></div><div><b>${cfg.dir === 'in' ? 'Người giao' : 'Người nhận'}</b><br><i>(Ký, họ tên)</i></div><div><b>Thủ kho</b><br><i>(Ký, họ tên)</i></div><div><b>Trưởng khoa Dược</b><br><i>(Ký, họ tên)</i></div></div>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
    openPrintHtml(html);
  };

  const field = (label: string, el: React.ReactNode, w = 220): React.ReactNode => (
    <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, width: w }}>
      <span style={{ whiteSpace: 'nowrap', minWidth: 78 }}>{label}</span>
      {el}
    </label>
  );
  const hIn = (k: keyof Voucher, type = 'text'): React.ReactNode => (
    <input type={type} disabled={!editable} value={String(head[k] ?? '')} onChange={(e) => setHead((h) => ({ ...h, [k]: e.target.value }))} style={IN} />
  );
  const khoSel = (k: 'warehouse_code' | 'to_warehouse'): React.ReactNode => (
    <select disabled={!editable || (k === 'warehouse_code' && lines.length > 0 && cfg.dir !== 'in')} value={String(head[k] ?? '')} onChange={(e) => setHead((h) => ({ ...h, [k]: e.target.value }))} style={IN}>
      <option value="">—</option>
      {kho.map((o) => (
        <option key={o.code} value={o.code}>
          {o.name}
        </option>
      ))}
    </select>
  );
  const cell = (i: number, k: keyof VoucherLine, type = 'number', w = 70): React.ReactNode => (
    <input
      type={type}
      disabled={!editable}
      value={String(lines[i][k] ?? '')}
      onChange={(e) => setLine(i, k, type === 'number' ? e.target.value : e.target.value)}
      style={{ ...IN, width: w, textAlign: type === 'number' ? 'right' : 'left' }}
    />
  );

  return (
    <Box style={{ display: 'flex', gap: 6, height: 'calc(100vh - 120px)', fontSize: 12 }}>
      <WsGroup title="Danh sách phiếu" style={{ width: 330 }} bodyStyle={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <Group gap={4} mb={4}>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ height: 22 }} />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ height: 22 }} />
          <button type="button" style={BTN} onClick={() => void reload()}>
            Tìm
          </button>
        </Group>
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid
            height="100%"
            rows={list as unknown as Record<string, unknown>[]}
            selectedKey={head.id}
            rowKey={(r) => String(r.id)}
            onRowClick={(r) => void open(r as unknown as Voucher)}
            columns={[
              { field: 'doc_number', caption: 'Số phiếu', width: 150, render: (r) => String(r.doc_number).replace(/^.*-(\d{4}-\d+)$/, '$1') },
              { field: 'doc_date', caption: 'Ngày', width: 70, render: (r) => dmy(String(r.doc_date).slice(0, 10)) },
              { field: 'status', caption: 'TT', width: 70, render: (r) => STATUS_LABEL[r.status as Voucher['status']] },
              { field: 'amount', caption: 'Tiền', width: 80, align: 'right', render: (r) => money(r.amount) },
            ]}
          />
        </Box>
      </WsGroup>
      <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
        <WsGroup title={`${cfg.title.toUpperCase()} — ${cfg.winsoft}`}>
          <Group gap={10} wrap="wrap">
            {field('Số phiếu', <input value={head.doc_number || '(tự sinh khi lưu)'} disabled style={IN} />)}
            {field('Ng.Chứng từ', hIn('doc_date', 'date'), 200)}
            {field(cfg.fromLabel || 'Kho', khoSel('warehouse_code'), 260)}
            {cfg.fields.includes('toWarehouse') ? field(cfg.toLabel || 'Kho nhận', khoSel('to_warehouse'), 260) : null}
            {cfg.fields.includes('supplier')
              ? field(
                  'Nhà C.cấp',
                  <select
                    disabled={!editable}
                    value={head.supplier_code || ''}
                    onChange={(e) => setHead((h) => ({ ...h, supplier_code: e.target.value, supplier_name: ncc.find((x) => x.code === e.target.value)?.name || '' }))}
                    style={IN}
                  >
                    <option value="">—</option>
                    {ncc.map((o) => (
                      <option key={o.code} value={o.code}>
                        {o.name}
                      </option>
                    ))}
                  </select>,
                  340
                )
              : null}
            {cfg.fields.includes('invoice') ? (
              <>
                {field('Số HĐ', hIn('invoice_no'), 180)}
                {field('Ký hiệu', hIn('invoice_symbol'), 160)}
                {field('Mẫu số', hIn('invoice_form'), 160)}
                {field('Ngày HĐ', hIn('invoice_date', 'date'), 200)}
              </>
            ) : null}
            {cfg.fields.includes('department') ? field('Khoa/phòng', hIn('department_code'), 240) : null}
            {cfg.fields.includes('shipper') ? field(cfg.dir === 'in' ? 'Người giao' : cfg.dir === 'count' ? 'NV kiểm' : 'Người nhận', hIn('shipper'), 240) : null}
            {cfg.fields.includes('source') ? field('Nguồn', hIn('source'), 200) : null}
            {cfg.fields.includes('reason') ? field(cfg.dir === 'in' ? 'Lý do nhập' : 'Lý do', hIn('reason'), 300) : null}
            {field('Ghi chú', hIn('note'), 320)}
          </Group>
          <Group gap={6} mt={6}>
            <button type="button" style={BTN} onClick={fresh}>
              Nhập mới
            </button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!editable || !!busy} onClick={() => void save()}>
              Lưu
            </button>
            {cfg.approve ? (
              <button type="button" style={BTN} disabled={head.status !== 'luu' || !head.id || !!busy} onClick={() => act('gui', 'Đã gửi duyệt')}>
                Gửi duyệt
              </button>
            ) : null}
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!head.id || !!busy || !(cfg.approve ? head.status === 'gui' : head.status === 'luu')} onClick={() => act('ghi-so', cfg.approve ? 'Đã duyệt & ghi sổ' : 'Đã ghi sổ')}>
              {cfg.approve ? 'Duyệt & ghi sổ' : cfg.dir === 'in' ? 'Ghi sổ nhập' : 'Ghi sổ'}
            </button>
            <button type="button" style={BTN} disabled={head.status !== 'ghi_so' || !!busy} onClick={() => act('huy-ghi-so', 'Hủy ghi sổ')}>
              Hủy ghi sổ
            </button>
            <button type="button" style={BTN} disabled={!head.id || !editable || !!busy} onClick={() => act('huy', 'Hủy phiếu')}>
              Hủy phiếu
            </button>
            <button type="button" style={BTN} disabled={!head.id} onClick={print}>
              In
            </button>
            {head.status ? <Badge variant="light" color={head.status === 'ghi_so' ? 'green' : head.status === 'huy' ? 'gray' : head.status === 'gui' ? 'orange' : 'blue'}>{STATUS_LABEL[head.status]}</Badge> : null}
            {busy ? <Text size="xs">{busy}...</Text> : null}
          </Group>
          {err ? (
            <Alert color="red" p={6} mt={6}>
              <Text size="xs">{err}</Text>
            </Alert>
          ) : null}
        </WsGroup>
        <WsGroup title="CHI TIẾT" style={{ flex: 1, minHeight: 0 }} bodyStyle={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          {editable ? (
            <Box style={{ position: 'relative', marginBottom: 4 }}>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={cfg.dir === 'in' ? 'Thêm thuốc: gõ mã/tên (danh mục WinSoft)...' : `Thêm thuốc: gõ mã/tên (lô đang tồn ở kho ${khoName(head.warehouse_code)})...`}
                style={{ ...IN, height: 24, width: 420 }}
              />
              {found.length ? (
                <Box style={{ position: 'absolute', zIndex: 10, background: '#fff', border: '1px solid #999', maxHeight: 260, overflow: 'auto', width: 640 }}>
                  {found.map((x, i) => (
                    <div key={i} onClick={() => addFound(x)} style={{ padding: '2px 6px', cursor: 'pointer', borderBottom: '1px solid #eee' }}>
                      {'lot_number' in x
                        ? `${x.medication_code} · ${x.medication_name} · lô ${x.lot_number} · HD ${dmy(x.expiry_date?.slice(0, 10))} · tồn ${num(x.qty_on_hand)}`
                        : `${(x as DuocItem).code} · ${(x as DuocItem).name} · ${(x as DuocItem).unit || ''} · giá ${money((x as DuocItem).unitCost)}`}
                    </div>
                  ))}
                </Box>
              ) : null}
            </Box>
          ) : null}
          <Box style={{ flex: 1, overflow: 'auto', border: '1px solid #ccc' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 12 }}>
              <thead style={{ position: 'sticky', top: 0, background: '#e8eef7' }}>
                <tr>
                  {['STT', 'Mã thuốc', 'Tên thuốc - VTTH', 'ĐVT', 'Số lô', 'Hạn dùng', ...(cfg.dir === 'in' ? ['Ngày SX'] : []), ...(props.type === 'DU_TRU' ? ['SL yêu cầu'] : []), cfg.dir === 'count' ? 'SL thực tế' : props.type === 'DU_TRU' ? 'SL duyệt' : 'Số lượng', 'Giá mua', ...(cfg.dir === 'in' ? ['% VAT', '% CK', 'Giá bán', 'Giá BHYT'] : []), 'Thành tiền', 'Ghi chú', ''].map((h) => (
                    <th key={h} style={{ border: '1px solid #bbb', padding: '2px 4px', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td style={{ textAlign: 'right', padding: '0 4px' }}>{i + 1}</td>
                    <td>{l.medication_code}</td>
                    <td style={{ minWidth: 180 }}>{l.medication_name}</td>
                    <td>{l.unit}</td>
                    <td>
                      {head.status === 'ghi_so' && l.allocations?.length && cfg.dir !== 'in' && cfg.dir !== 'count'
                        ? l.allocations.map((a) => `${a.lot} (${a.qty})`).join(', ')
                        : cfg.dir === 'in'
                          ? cell(i, 'lot_number', 'text', 90)
                          : l.lot_number || <i style={{ color: '#888' }}>hạn gần trước</i>}
                    </td>
                    <td>{cfg.dir === 'in' ? cell(i, 'expiry_date', 'date', 120) : dmy(l.expiry_date)}</td>
                    {cfg.dir === 'in' ? <td>{cell(i, 'mfg_date', 'date', 120)}</td> : null}
                    {props.type === 'DU_TRU' ? <td>{cell(i, 'qty_request')}</td> : null}
                    <td>{cell(i, 'qty')}</td>
                    <td>{cfg.dir === 'in' ? cell(i, 'unit_cost', 'number', 90) : <span style={{ display: 'block', textAlign: 'right' }}>{money(l.unit_cost)}</span>}</td>
                    {cfg.dir === 'in' ? (
                      <>
                        <td>{cell(i, 'vat_pct', 'number', 50)}</td>
                        <td>{cell(i, 'discount_pct', 'number', 50)}</td>
                        <td>{cell(i, 'sell_price', 'number', 90)}</td>
                        <td>{cell(i, 'bhyt_price', 'number', 90)}</td>
                      </>
                    ) : null}
                    <td style={{ textAlign: 'right', padding: '0 4px' }}>{money(lineAmount(l))}</td>
                    <td>{cell(i, 'note', 'text', 140)}</td>
                    <td>
                      {editable ? (
                        <button type="button" style={{ ...BTN, height: 20, padding: '0 6px' }} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>
                          ✕
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
          <Group gap={16} mt={4} justify="flex-end">
            <Text size="xs">Tiền hàng: {money(totals.tt)}</Text>
            <Text size="xs">Tổng CK: {money(totals.ck)}</Text>
            <Text size="xs">Tổng thuế: {money(totals.vat)}</Text>
            <Text size="sm" fw={700}>
              Tổng cộng: {money(totals.sau)}
            </Text>
          </Group>
        </WsGroup>
      </Box>
    </Box>
  );
}
