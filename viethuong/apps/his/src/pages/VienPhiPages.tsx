/**
 * Viện phí — các màn như WinSoft (ribbon "Viện phí"):
 *  - Danh sách phiếu thu (frmVP_DSPhieuThu): tìm theo ngày/loại/tình trạng, xem chi tiết + nhật ký, hủy phiếu (frmLyDoHuyPhieuThu),
 *    xuất hóa đơn (frmNoInvoice), in phiếu.
 *  - Hóa đơn: danh sách, in, hủy có lý do.
 *  - Quyển sổ (VP_QuyenSo), Khai báo ghi chú cảnh báo DVKT (frmVP_KhaiBaoGhiChuDVKT), Sổ thu tổng hợp.
 * Ghi vào CSDL HIS mới (core), không ghi WinSoft.
 */
import { Alert, Badge, Box, Group, Modal, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CancelReceiptModal, ReasonModal } from '../components/CancelReasonModal';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { activeCatalogItems } from '../lib/bhyt-catalog';
import { PRICE_CATALOG } from '../lib/price-catalog';
import {
  BOOK_LABEL,
  METHOD_LABEL,
  cancelInvoice,
  deleteDvktNote,
  getInvoice,
  getReceipt,
  issueInvoice,
  listBooks,
  listDvktNotes,
  listInvoices,
  listReceipts,
  saveBook,
  saveDvktNote,
  soThu,
  type DvktNote,
  type Invoice,
  type Receipt,
  type ReceiptBook,
  type SoThuRow,
} from '../lib/vien-phi';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, width: '100%', boxSizing: 'border-box' };
const iso = (d: Date): string => d.toISOString().slice(0, 10);
const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const dt = (s?: string | null): string => (s ? new Date(s).toLocaleString('vi-VN', { hour12: false }) : '');
const who = (s?: string | null): string => (s ? s.replace(/^Practitioner\//, '') : '');

function Field(props: { label: string; children: React.ReactNode; w?: number }): React.JSX.Element {
  return (
    <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, width: props.w ?? 240 }}>
      <span style={{ whiteSpace: 'nowrap', minWidth: 90 }}>{props.label}</span>
      {props.children}
    </label>
  );
}

function useSiteCode(): { code: string; siteName: string } {
  const { site } = useActiveSite();
  return { code: site?.cskcbCode || '', siteName: site?.organizationRef.display || '' };
}

function printReceipt(siteName: string, r: Receipt): void {
  const lines = r.lines || [];
  openPrintHtml(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(r.doc_number)}</title><style>
@page{size:A5;margin:8mm} body{font-family:'Times New Roman',serif;font-size:11pt} h1{text-align:center;font-size:14pt;margin:4px 0}
table{border-collapse:collapse;width:100%} th,td{border:1px solid #000;padding:2px 4px} td.n{text-align:right} .x{color:#b00;font-weight:bold;text-align:center;font-size:16pt}</style></head><body>
<div style="display:flex;justify-content:space-between"><b>${esc(siteName)}</b><span>Số: <b>${esc(r.doc_number)}</b></span></div>
<h1>${r.book_type === 'tam_ung' ? 'PHIẾU THU TẠM ỨNG' : r.book_type === 'hoan' ? 'PHIẾU HOÀN TRẢ' : 'PHIẾU THU TIỀN'}</h1>
${r.status === 'cancelled' ? `<div class="x">ĐÃ HỦY — ${esc(r.cancel_reason)}</div>` : ''}
<div>Họ tên: <b>${esc(r.patient_display)}</b> · Ngày: ${dt(r.posted_at)} · Hình thức: ${esc(METHOD_LABEL[r.method] || r.method)}</div>
${lines.length ? `<table style="margin-top:6px"><tr><th>STT</th><th>Nội dung</th><th>SL</th><th>Thành tiền</th><th>BN trả</th></tr>${lines.map((l, i) => `<tr><td class="n">${i + 1}</td><td>${esc(l.name)}</td><td class="n">${l.qty ?? 1}</td><td class="n">${money(l.amount)}</td><td class="n">${money(l.patient ?? l.amount)}</td></tr>`).join('')}</table>` : ''}
${Number(r.advance_used) ? `<div>Trừ tạm ứng: ${money(r.advance_used)} đ</div>` : ''}
<div style="margin-top:6px;font-size:13pt">Số tiền: <b>${money(r.amount)} đ</b></div>
<div style="display:flex;justify-content:space-around;margin-top:16px;text-align:center"><div><b>Người nộp tiền</b><br><i>(Ký, họ tên)</i></div><div><b>Người thu tiền</b><br><i>(Ký, họ tên)</i><br><br>${esc(who(r.created_by))}</div></div>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`);
}

function printInvoice(siteName: string, inv: Invoice): void {
  const receipts = Array.isArray(inv.receipts) ? inv.receipts : [];
  const lines = receipts.flatMap((r) => r.lines || [{ name: `Phiếu thu ${r.doc_number}`, amount: Number(r.amount) }]);
  openPrintHtml(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>HĐ ${esc(inv.invoice_symbol)}-${esc(inv.invoice_no)}</title><style>
@page{size:A4;margin:12mm} body{font-family:'Times New Roman',serif;font-size:12pt} h1{text-align:center;font-size:16pt;margin:4px 0}
table{border-collapse:collapse;width:100%} th,td{border:1px solid #000;padding:3px 5px} td.n{text-align:right} .x{color:#b00;font-weight:bold;text-align:center;font-size:18pt}</style></head><body>
<div style="display:flex;justify-content:space-between"><b>${esc(siteName)}</b><span>Mẫu số: ${esc(inv.invoice_form)}<br>Ký hiệu: ${esc(inv.invoice_symbol)}<br>Số: <b>${esc(inv.invoice_no)}</b></span></div>
<h1>HÓA ĐƠN BÁN HÀNG</h1><div style="text-align:center">Ngày ${esc(String(inv.invoice_date).slice(0, 10).split('-').reverse().join('/'))}</div>
${inv.status === 'cancelled' ? `<div class="x">HÓA ĐƠN ĐÃ HỦY — ${esc(inv.cancel_reason)}</div>` : ''}
<div>Họ tên khách hàng: <b>${esc(inv.customer_name)}</b><br>Đơn vị: ${esc(inv.company_name)}<br>Mã số thuế: ${esc(inv.tax_code)}<br>Địa chỉ: ${esc(inv.address)}<br>Hình thức thanh toán: ${esc(inv.method)}</div>
<table style="margin-top:6px"><tr><th>STT</th><th>Tên hàng hóa, dịch vụ</th><th>SL</th><th>Thành tiền</th></tr>${lines.map((l, i) => `<tr><td class="n">${i + 1}</td><td>${esc(l.name)}</td><td class="n">${l.qty ?? 1}</td><td class="n">${money(l.patient ?? l.amount)}</td></tr>`).join('')}
<tr><td colspan="3" class="n">Cộng tiền hàng</td><td class="n">${money(inv.amount)}</td></tr><tr><td colspan="3" class="n">Thuế GTGT ${Number(inv.vat_pct)}%</td><td class="n">${money(inv.vat_amount)}</td></tr>
<tr><td colspan="3" class="n"><b>Tổng cộng thanh toán</b></td><td class="n"><b>${money(inv.total)}</b></td></tr></table>
<div style="display:flex;justify-content:space-around;margin-top:20px;text-align:center"><div><b>Người mua hàng</b><br><i>(Ký, họ tên)</i></div><div><b>Người bán hàng</b><br><i>(Ký, họ tên)</i></div></div>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`);
}

/** Xuất hóa đơn — bố cục frmNoInvoice "Thông Tin Xuất Hoá Đơn". */
function InvoiceDialog(props: { code: string; receipts: Receipt[]; siteName: string; onClose: () => void; onDone: () => void }): React.JSX.Element {
  const first = props.receipts[0];
  const [f, setF] = useState({
    customerName: first?.patient_display || '',
    companyName: '',
    taxCode: '',
    address: '',
    phone: '',
    email: '',
    invoiceForm: localStorage.getItem('vp.hd.form') || '1',
    invoiceSymbol: localStorage.getItem('vp.hd.symbol') || '',
    invoiceNo: '',
    method: 'TM/CK',
    vatPct: 0,
    print: true,
  });
  const [busy, setBusy] = useState(false);
  const total = props.receipts.reduce((a, r) => a + Number(r.amount), 0);
  const set = (k: keyof typeof f, v: unknown): void => setF((x) => ({ ...x, [k]: v }));
  const save = async (): Promise<void> => {
    setBusy(true);
    try {
      localStorage.setItem('vp.hd.form', f.invoiceForm);
      localStorage.setItem('vp.hd.symbol', f.invoiceSymbol);
      const inv = await issueInvoice(props.code, { ...f, vatPct: Number(f.vatPct) || 0, receiptIds: props.receipts.map((r) => r.id) });
      showNotification({ color: 'teal', message: `Đã xuất hóa đơn ${inv.invoice_symbol}-${inv.invoice_no}` });
      if (f.print) printInvoice(props.siteName, inv);
      props.onDone();
      props.onClose();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const inp = (k: keyof typeof f, w = 360, type = 'text'): React.ReactNode => (
    <input type={type} value={String(f[k])} onChange={(e) => set(k, e.target.value)} style={{ ...IN, width: w }} />
  );
  return (
    <Modal opened onClose={props.onClose} title="Xuất hóa đơn" size="lg" centered>
      <WsGroup title="Thông Tin Xuất Hoá Đơn">
        <Box style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 4 }}>
          <Field label="Họ tên khách hàng :" w={520}>{inp('customerName')}</Field>
          <Field label="Đơn vị :" w={520}>{inp('companyName')}</Field>
          <Field label="Mã số thuế :" w={520}>{inp('taxCode', 200)}</Field>
          <Field label="Địa chỉ :" w={520}>{inp('address')}</Field>
          <Field label="Điện thoại :" w={520}>{inp('phone', 200)}</Field>
          <Field label="Email :" w={520}>{inp('email', 260)}</Field>
          <Group gap={8}>
            <Field label="Mẫu số :" w={200}>{inp('invoiceForm', 100)}</Field>
            <Field label="Ký hiệu :" w={220}>{inp('invoiceSymbol', 120)}</Field>
          </Group>
          <Group gap={8}>
            <Field label="Số hoá đơn :" w={260}>
              <input value={f.invoiceNo} placeholder="(tự cấp)" onChange={(e) => set('invoiceNo', e.target.value)} style={{ ...IN, width: 150 }} />
            </Field>
            <Field label="VAT :" w={150}>{inp('vatPct', 60, 'number')}</Field>
          </Group>
          <Field label="Hình thức TT :" w={300}>
            <select value={f.method} onChange={(e) => set('method', e.target.value)} style={{ ...IN, width: 160 }}>
              {['TM/CK', 'TM', 'CK', 'Thẻ'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Text size="sm">
            {props.receipts.length} phiếu thu · Tổng tiền <b>{money(total)}</b> đ
          </Text>
          <label style={{ fontSize: 12 }}>
            <input type="checkbox" checked={f.print} onChange={(e) => set('print', e.target.checked)} /> In hóa đơn
          </label>
        </Box>
        <Group justify="flex-end" mt={8} gap={6}>
          <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void save()}>
            Lưu
          </button>
          <button type="button" style={BTN} onClick={props.onClose}>
            Thoát
          </button>
        </Group>
      </WsGroup>
    </Modal>
  );
}

/** Danh sách phiếu thu (frmVP_DSPhieuThu / tra cứu phiếu thu). */
export function VienPhiPhieuThuPage(): React.JSX.Element {
  const { code, siteName } = useSiteCode();
  const [from, setFrom] = useState(iso(new Date()));
  const [to, setTo] = useState(iso(new Date()));
  const [bookType, setBookType] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Receipt[]>([]);
  const [sel, setSel] = useState<Receipt>();
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [cancelId, setCancelId] = useState<string>();
  const [invFor, setInvFor] = useState<Receipt[]>();
  const [err, setErr] = useState('');

  const reload = useCallback(async () => {
    if (!code) return;
    try {
      setRows(await listReceipts(code, { from, to, bookType: bookType || undefined, status: status || undefined, q: q || undefined }));
      setErr('');
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code, from, to, bookType, status, q]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const open = async (r: Receipt): Promise<void> => setSel(await getReceipt(code, r.id));
  const tot = useMemo(() => {
    const ok = rows.filter((r) => r.status === 'posted');
    return {
      thu: ok.filter((r) => r.direction === 'I').reduce((a, r) => a + Number(r.amount), 0),
      chi: ok.filter((r) => r.direction === 'O').reduce((a, r) => a + Number(r.amount), 0),
      huy: rows.filter((r) => r.status === 'cancelled').length,
    };
  }, [rows]);
  const invoiceable = (r: Receipt): boolean => r.status === 'posted' && r.book_type === 'thu' && !r.invoice && Number(r.amount) > 0;

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 6, height: 'calc(100vh - 120px)', fontSize: 12 }}>
      <CancelReceiptModal cskcbCode={code} receiptId={cancelId} onClose={() => setCancelId(undefined)} onDone={(r) => {
        setSel(r);
        void reload();
      }} />
      {invFor ? <InvoiceDialog code={code} receipts={invFor} siteName={siteName} onClose={() => setInvFor(undefined)} onDone={() => {
        setChecked(new Set());
        void reload();
      }} /> : null}
      <WsGroup title="DANH SÁCH PHIẾU THU — VP_DSPhieuThu">
        <Group gap={8} wrap="wrap">
          <Field label="Từ ngày" w={190}><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={IN} /></Field>
          <Field label="đến ngày" w={190}><input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={IN} /></Field>
          <Field label="Loại phiếu" w={210}>
            <select value={bookType} onChange={(e) => setBookType(e.target.value)} style={IN}>
              <option value="">Tất cả</option>
              {Object.entries(BOOK_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Tình trạng" w={200}>
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={IN}>
              <option value="">Tất cả</option>
              <option value="posted">Đã thu</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </Field>
          <Field label="Số phiếu / BN" w={260}><input value={q} onChange={(e) => setQ(e.target.value)} style={IN} /></Field>
          <button type="button" style={BTN} onClick={() => void reload()}>Tìm</button>
          <button
            type="button"
            style={{ ...BTN, fontWeight: 600 }}
            disabled={!checked.size}
            onClick={() => setInvFor(rows.filter((r) => checked.has(r.id) && invoiceable(r)))}
          >
            Xuất hóa đơn ({checked.size})
          </button>
        </Group>
        {err ? <Alert color="red" mt={4}>{err}</Alert> : null}
      </WsGroup>
      <Box style={{ display: 'flex', gap: 6, flex: 1, minHeight: 0 }}>
        <WsGroup title={`Phiếu thu (${rows.length}) · Thu ${money(tot.thu)} · Chi ${money(tot.chi)} · Còn ${money(tot.thu - tot.chi)} · Hủy ${tot.huy}`} style={{ flex: 1 }} bodyStyle={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WsGrid
            height="100%"
            rows={rows as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r.id)}
            selectedKey={sel?.id}
            onRowClick={(r) => void open(r as unknown as Receipt)}
            groupBy={['book_type']}
            groupLabel={{ book_type: 'Loại' }}
            columns={[
              {
                field: 'chk',
                caption: '',
                width: 26,
                render: (r) =>
                  invoiceable(r as unknown as Receipt) ? (
                    <input
                      type="checkbox"
                      checked={checked.has(String(r.id))}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setChecked((s) => {
                        const n = new Set(s);
                        if (e.target.checked) n.add(String(r.id));
                        else n.delete(String(r.id));
                        return n;
                      })}
                    />
                  ) : null,
              },
              { field: 'doc_number', caption: 'Số phiếu', width: 100 },
              { field: 'posted_at', caption: 'Ngày thu', width: 120, render: (r) => dt(String(r.posted_at)) },
              { field: 'patient_display', caption: 'Họ tên', width: 170 },
              { field: 'amount', caption: 'Số tiền', width: 90, align: 'right', render: (r) => money(r.amount) },
              { field: 'advance_used', caption: 'Trừ TU', width: 80, align: 'right', render: (r) => (Number(r.advance_used) ? money(r.advance_used) : '') },
              { field: 'method', caption: 'H.Thức', width: 80, render: (r) => METHOD_LABEL[String(r.method)] || String(r.method) },
              { field: 'created_by', caption: 'Người thu', width: 100, render: (r) => who(r.created_by as string) },
              { field: 'invoice', caption: 'Hóa đơn', width: 100 },
              {
                field: 'status',
                caption: 'Tình trạng',
                width: 90,
                render: (r) => (r.status === 'cancelled' ? <span style={{ color: '#c00' }}>Đã hủy</span> : 'Đã thu'),
              },
            ]}
          />
        </WsGroup>
        <WsGroup title="Chi tiết phiếu" style={{ width: 380 }}>
          {sel ? (
            <Box>
              <Group justify="space-between">
                <Text fw={700}>{sel.doc_number}</Text>
                <Badge color={sel.status === 'cancelled' ? 'red' : 'teal'}>{sel.status === 'cancelled' ? 'Đã hủy' : 'Đã thu'}</Badge>
              </Group>
              <Text size="xs">{BOOK_LABEL[sel.book_type]} · {dt(sel.posted_at)} · {who(sel.created_by)}</Text>
              <Text size="xs">BN: {sel.patient_display}</Text>
              <Text size="xs">Số tiền: <b>{money(sel.amount)}</b>{Number(sel.advance_used) ? ` · trừ tạm ứng ${money(sel.advance_used)}` : ''}</Text>
              {sel.invoice ? <Text size="xs">Hóa đơn: {sel.invoice}</Text> : null}
              {sel.status === 'cancelled' ? (
                <Alert color="red" p={6} mt={4}>
                  Hủy lúc {dt(sel.cancelled_at)} bởi {who(sel.cancelled_by)} — Lý do: {sel.cancel_reason}
                </Alert>
              ) : null}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 6 }}>
                <tbody>
                  {(sel.lines || []).map((l, i) => (
                    <tr key={i}>
                      <td style={{ borderBottom: '1px solid #ddd' }}>{l.name}</td>
                      <td style={{ borderBottom: '1px solid #ddd', textAlign: 'right' }}>{money(l.patient ?? l.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Text size="xs" fw={600} mt={6}>Nhật ký</Text>
              {(sel.audit || []).map((a, i) => (
                <Text size="xs" key={i}>
                  {dt(a.at)} · {a.action === 'lap' ? 'Lập' : a.action === 'huy' ? 'Hủy' : a.action} · {who(a.by_user)}{a.reason ? ` · ${a.reason}` : ''}
                </Text>
              ))}
              <Group gap={6} mt={8}>
                <button type="button" style={BTN} onClick={() => printReceipt(siteName, sel)}>In phiếu</button>
                <button type="button" style={BTN} disabled={!invoiceable(sel)} onClick={() => setInvFor([sel])}>Xuất hóa đơn</button>
                <button type="button" style={{ ...BTN, color: '#b00' }} disabled={sel.status !== 'posted'} onClick={() => setCancelId(sel.id)}>
                  Hủy phiếu thu
                </button>
              </Group>
            </Box>
          ) : (
            <Text size="xs" c="dimmed">Chọn một phiếu thu.</Text>
          )}
        </WsGroup>
      </Box>
    </Box>
  );
}

/** Danh sách hóa đơn đã xuất — in lại, hủy hóa đơn (bắt buộc lý do). */
export function VienPhiHoaDonPage(): React.JSX.Element {
  const { code, siteName } = useSiteCode();
  const [from, setFrom] = useState(iso(new Date(Date.now() - 7 * 864e5)));
  const [to, setTo] = useState(iso(new Date()));
  const [rows, setRows] = useState<Invoice[]>([]);
  const [sel, setSel] = useState<Invoice>();
  const [cancel, setCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async () => {
    if (code) setRows(await listInvoices(code, { from, to }).catch(() => []));
  }, [code, from, to]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 6, height: 'calc(100vh - 120px)', fontSize: 12 }}>
      <ReasonModal
        opened={cancel}
        title="Lý do hủy hóa đơn"
        busy={busy}
        onClose={() => setCancel(false)}
        onConfirm={async (reason) => {
          if (!sel) return;
          setBusy(true);
          try {
            setSel(await cancelInvoice(code, sel.id, reason));
            setCancel(false);
            void reload();
          } catch (e) {
            showNotification({ color: 'red', message: (e as Error).message });
          } finally {
            setBusy(false);
          }
        }}
      />
      <WsGroup title="HÓA ĐƠN ĐÃ XUẤT — VP_XuatHoaDon / NoInvoice">
        <Group gap={8}>
          <Field label="Từ ngày" w={190}><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={IN} /></Field>
          <Field label="đến ngày" w={190}><input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={IN} /></Field>
          <button type="button" style={BTN} onClick={() => void reload()}>Tìm</button>
          <button type="button" style={BTN} disabled={!sel} onClick={async () => sel && printInvoice(siteName, await getInvoice(code, sel.id))}>In hóa đơn</button>
          <button type="button" style={{ ...BTN, color: '#b00' }} disabled={!sel || sel.status !== 'issued'} onClick={() => setCancel(true)}>Hủy hóa đơn</button>
        </Group>
        {sel?.status === 'cancelled' ? (
          <Alert color="red" p={6} mt={4}>
            {sel.invoice_symbol}-{sel.invoice_no} hủy lúc {dt(sel.cancelled_at)} bởi {who(sel.cancelled_by)} — Lý do: {sel.cancel_reason}
          </Alert>
        ) : null}
      </WsGroup>
      <WsGroup title={`Hóa đơn (${rows.length})`} style={{ flex: 1 }} bodyStyle={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <WsGrid
          height="100%"
          rows={rows as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={sel?.id}
          onRowClick={(r) => setSel(r as unknown as Invoice)}
          columns={[
            { field: 'invoice_form', caption: 'Mẫu số', width: 60 },
            { field: 'invoice_symbol', caption: 'Ký hiệu', width: 80 },
            { field: 'invoice_no', caption: 'Số HĐ', width: 80 },
            { field: 'invoice_date', caption: 'Ngày HĐ', width: 85, render: (r) => String(r.invoice_date).slice(0, 10).split('-').reverse().join('/') },
            { field: 'customer_name', caption: 'Khách hàng', width: 170 },
            { field: 'company_name', caption: 'Đơn vị', width: 170 },
            { field: 'tax_code', caption: 'MST', width: 100 },
            { field: 'total', caption: 'Tổng tiền', width: 100, align: 'right', render: (r) => money(r.total) },
            { field: 'receipts', caption: 'Phiếu thu', width: 150 },
            { field: 'status', caption: 'Tình trạng', width: 90, render: (r) => (r.status === 'cancelled' ? <span style={{ color: '#c00' }}>Đã hủy</span> : 'Đã xuất') },
            { field: 'cancel_reason', caption: 'Lý do hủy', width: 160 },
          ]}
        />
      </WsGroup>
    </Box>
  );
}

/** Quyển sổ thu (VP_QuyenSo / VP_ChonQuyenSo). */
export function VienPhiQuyenSoPage(): React.JSX.Element {
  const { code } = useSiteCode();
  const [rows, setRows] = useState<ReceiptBook[]>([]);
  const empty = { id: '', symbol: '', name: '', book_type: 'thu', from_no: 1, to_no: 999999, current_no: 0, active: true, users: '' } as unknown as ReceiptBook;
  const [f, setF] = useState<ReceiptBook>(empty);
  const reload = useCallback(async () => {
    if (code) setRows(await listBooks(code).catch(() => []));
  }, [code]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const save = async (): Promise<void> => {
    try {
      await saveBook(code, { id: f.id || undefined, symbol: f.symbol, name: f.name, bookType: f.book_type, fromNo: Number(f.from_no), toNo: Number(f.to_no), active: f.active, users: f.users } as never);
      showNotification({ color: 'teal', message: 'Đã lưu quyển sổ' });
      setF(empty);
      void reload();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const set = (k: keyof ReceiptBook, v: unknown): void => setF((x) => ({ ...x, [k]: v }));
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Danh sách quyển sổ" style={{ flex: 1 }}>
        <WsGrid
          height={480}
          rows={rows as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={f.id}
          onRowClick={(r) => setF(r as unknown as ReceiptBook)}
          columns={[
            { field: 'symbol', caption: 'Ký hiệu', width: 80 },
            { field: 'name', caption: 'Tên quyển sổ', width: 180 },
            { field: 'book_type', caption: 'Loại', width: 90, render: (r) => BOOK_LABEL[String(r.book_type)] },
            { field: 'from_no', caption: 'Từ số', width: 70, align: 'right' },
            { field: 'to_no', caption: 'Đến số', width: 80, align: 'right' },
            { field: 'current_no', caption: 'Số hiện tại', width: 80, align: 'right' },
            { field: 'active', caption: 'Đang dùng', width: 70, align: 'center' },
            { field: 'users', caption: 'Người dùng', width: 160 },
          ]}
        />
      </WsGroup>
      <WsGroup title="Thông tin quyển sổ" style={{ width: 340 }}>
        <Box style={{ display: 'grid', gap: 4 }}>
          <Field label="Ký hiệu"><input disabled={!!f.id} value={f.symbol} onChange={(e) => set('symbol', e.target.value)} style={IN} /></Field>
          <Field label="Tên"><input value={f.name || ''} onChange={(e) => set('name', e.target.value)} style={IN} /></Field>
          <Field label="Loại">
            <select disabled={!!f.id} value={f.book_type} onChange={(e) => set('book_type', e.target.value)} style={IN}>
              {Object.entries(BOOK_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Từ số"><input type="number" disabled={!!f.id} value={String(f.from_no)} onChange={(e) => set('from_no', e.target.value)} style={IN} /></Field>
          <Field label="Đến số"><input type="number" value={String(f.to_no)} onChange={(e) => set('to_no', e.target.value)} style={IN} /></Field>
          <Field label="Người dùng"><input value={f.users || ''} placeholder="mã NV, cách nhau dấu phẩy" onChange={(e) => set('users', e.target.value)} style={IN} /></Field>
          <label><input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} /> Đang sử dụng</label>
          <Group gap={6}>
            <button type="button" style={BTN} onClick={() => setF(empty)}>Thêm mới</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void save()}>Lưu</button>
          </Group>
        </Box>
      </WsGroup>
    </Box>
  );
}

/** Khai báo cảnh báo ghi chú chỉ định (frmVP_KhaiBaoGhiChuDVKT): 2 lưới — danh sách DVKT | DVKT đã khai báo. */
export function VienPhiGhiChuDvktPage(): React.JSX.Element {
  const { code } = useSiteCode();
  const [rows, setRows] = useState<DvktNote[]>([]);
  const [q, setQ] = useState('');
  const reload = useCallback(async () => {
    if (code) setRows(await listDvktNotes(code).catch(() => []));
  }, [code]);
  useEffect(() => {
    void reload();
  }, [reload]);
  // Danh mục DVKT của cơ sở (nhập từ WinSoft ở Danh mục BHYT); chưa có thì dùng danh mục mẫu
  const site = activeCatalogItems().filter((i) => i.kind === 'dvkt' || i.kind === 'kham').map((i) => ({ code: i.code, label: i.name, category: i.groupName || i.group || '' }));
  const all = site.length ? site : PRICE_CATALOG.filter((p) => p.category !== 'thuoc').map((p) => ({ code: p.code, label: p.label, category: p.category as string }));
  const services = all.filter((p) => !q || `${p.code} ${p.label}`.toLowerCase().includes(q.toLowerCase())).slice(0, 500);
  const add = async (code2: string, name: string, cat: string, note: string): Promise<void> => {
    try {
      await saveDvktNote(code, { serviceCode: code2, serviceName: name, categoryName: cat, note });
      void reload();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Danh sách DVKT" style={{ width: 460 }}>
        <input placeholder="Tìm DVKT…" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, marginBottom: 4 }} />
        <WsGrid
          height={480}
          rows={services as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.code)}
          columns={[
            { field: 'code', caption: 'Mã DVKT', width: 90 },
            { field: 'label', caption: 'Tên dịch vụ kỹ thuật', width: 220 },
            { field: 'category', caption: 'Loại DVKT', width: 70 },
            {
              field: 'add',
              caption: 'Thêm',
              width: 50,
              render: (r) => (
                <button type="button" style={{ ...BTN, height: 20 }} onClick={() => {
                  const note = window.prompt(`Ghi chú cảnh báo cho ${String(r.label)}:`, '');
                  if (note != null) void add(String(r.code), String(r.label), String(r.category), note);
                }}>+</button>
              ),
            },
          ]}
        />
      </WsGroup>
      <WsGroup title="Danh sách DVKT khai báo cảnh báo" style={{ flex: 1 }}>
        <WsGrid
          height={510}
          rows={rows as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.service_code)}
          columns={[
            { field: 'service_code', caption: 'Mã DVKT', width: 90 },
            { field: 'service_name', caption: 'Tên dịch vụ kỹ thuật', width: 200 },
            { field: 'category_name', caption: 'Loại DVKT', width: 80 },
            { field: 'note', caption: 'Ghi chú', width: 240 },
            {
              field: 'edit',
              caption: 'C.Nhật',
              width: 50,
              render: (r) => (
                <button type="button" style={{ ...BTN, height: 20 }} onClick={() => {
                  const note = window.prompt('Ghi chú:', String(r.note || ''));
                  if (note != null) void add(String(r.service_code), String(r.service_name || ''), String(r.category_name || ''), note);
                }}>✎</button>
              ),
            },
            {
              field: 'del',
              caption: 'Xóa',
              width: 40,
              render: (r) => (
                <button type="button" style={{ ...BTN, height: 20, color: '#b00' }} onClick={() => {
                  if (window.confirm('Xóa khai báo?')) void deleteDvktNote(code, String(r.service_code)).then(reload);
                }}>✕</button>
              ),
            },
          ]}
        />
      </WsGroup>
    </Box>
  );
}

/** Sổ thu tổng hợp theo ngày / người thu / loại phiếu (BC thu tiền). */
export function VienPhiSoThuPage(): React.JSX.Element {
  const { code } = useSiteCode();
  const [from, setFrom] = useState(iso(new Date()));
  const [to, setTo] = useState(iso(new Date()));
  const [data, setData] = useState<{ rows: SoThuRow[]; thu: number; chi: number; conLai: number }>();
  const reload = useCallback(async () => {
    if (code) setData(await soThu(code, from, to).catch(() => undefined));
  }, [code, from, to]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
      <WsGroup title="SỔ THU TỔNG HỢP — VP_BaoCaoThuTien">
        <Group gap={8}>
          <Field label="Từ ngày" w={190}><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={IN} /></Field>
          <Field label="đến ngày" w={190}><input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={IN} /></Field>
          <button type="button" style={BTN} onClick={() => void reload()}>Xem</button>
          {data ? <Text size="sm">Thu <b>{money(data.thu)}</b> · Chi <b>{money(data.chi)}</b> · Còn lại <b>{money(data.conLai)}</b></Text> : null}
        </Group>
      </WsGroup>
      <WsGrid
        height={520}
        rows={(data?.rows || []) as unknown as Record<string, unknown>[]}
        groupBy={['ngay', 'nguoi_thu']}
        groupLabel={{ ngay: 'Ngày', nguoi_thu: 'Người thu' }}
        columns={[
          { field: 'book_type', caption: 'Loại phiếu', width: 110, render: (r) => BOOK_LABEL[String(r.book_type)] },
          { field: 'so_phieu', caption: 'Số phiếu', width: 80, align: 'right' },
          { field: 'tien', caption: 'Số tiền', width: 120, align: 'right', render: (r) => money(r.tien) },
          { field: 'tru_tam_ung', caption: 'Trừ tạm ứng', width: 110, align: 'right', render: (r) => money(r.tru_tam_ung) },
          { field: 'so_huy', caption: 'Phiếu hủy', width: 80, align: 'right' },
          { field: 'tien_huy', caption: 'Tiền phiếu hủy', width: 120, align: 'right', render: (r) => money(r.tien_huy) },
        ]}
      />
    </Box>
  );
}
