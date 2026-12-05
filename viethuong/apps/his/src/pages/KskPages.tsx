/**
 * Khám sức khỏe theo hợp đồng — các màn như WinSoft (ribbon "Khám sức khỏe"):
 *  /ksk/hop-dong  frmKSK_HopDong + frmKSK_DanhSachHopDong + frmKSK_PayContract + frmKSK_ThemMoiNhanVien_FileExcel
 *  /ksk/goi       frmKSK_DMGoiKSK
 *  /ksk/danh-muc  frmKSK_ChucVu, frmKSK_DMPhongNhanVienCongTy
 *  /ksk/ket-qua   frmKSK_DuyetChiTietGoiDVNhanVien + frmKSK_DanhSachKSK_TienSuBenh + nhập kết quả, duyệt, in
 *  /ksk/bao-cao/:kind  bảng kê CP phát sinh, DS chưa duyệt HS, DS chỉ định thêm CLS, DS KSK tổng quát, công nợ
 * Ghi vào CSDL HIS mới (core), không ghi WinSoft.
 */
import { Alert, Badge, Box, Group, Modal, Tabs, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { activeCatalogItems } from '../lib/bhyt-catalog';
import {
  KSK_SPECIALTIES,
  STATUS_LABEL,
  addPayment,
  approveResult,
  approveServices,
  bangKe,
  checkinMember,
  congNo,
  deleteMembers,
  deletePayment,
  getContract,
  listContracts,
  listDm,
  listMembers,
  listPackages,
  lockContract,
  memberDetail,
  memberHistory,
  membersFromSheet,
  performService,
  saveContract,
  saveDm,
  saveMembers,
  savePackage,
  saveResult,
  type BangKeRow,
  type KskContract,
  type KskContractFull,
  type KskMember,
  type KskMemberDetail,
  type KskMemberRow,
  type KskPackage,
  type KskResult,
} from '../lib/ksk-hd';
import { PRICE_CATALOG } from '../lib/price-catalog';
import { readSheetFile } from '../lib/xlsx-read';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, width: '100%', boxSizing: 'border-box' };
const iso = (d: Date): string => d.toISOString().slice(0, 10);
const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const dmy = (s?: string | null): string => (s ? String(s).slice(0, 10).split('-').reverse().join('/') : '');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const GENDER: Record<string, string> = { nam: 'Nam', nu: 'Nữ', khac: 'Khác' };

function F(props: { label: string; children: React.ReactNode; w?: number }): React.JSX.Element {
  return (
    <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, width: props.w ?? 260 }}>
      <span style={{ whiteSpace: 'nowrap', minWidth: 92 }}>{props.label}</span>
      {props.children}
    </label>
  );
}

function useCode(): { code: string; siteName: string } {
  const { site } = useActiveSite();
  return { code: site?.cskcbCode || '', siteName: site?.organizationRef.display || '' };
}

function serviceCatalog(): { code: string; name: string; group: string; price: number }[] {
  const site = activeCatalogItems().filter((i) => i.kind === 'dvkt' || i.kind === 'kham');
  if (site.length) return site.map((i) => ({ code: i.code, name: i.name, group: i.groupName || i.group || '', price: Number(i.priceVp) || 0 }));
  return PRICE_CATALOG.filter((p) => p.category !== 'thuoc').map((p) => ({ code: p.code, name: p.label, group: p.category, price: p.priceVnd }));
}

function ServicePicker(props: { onPick: (s: { code: string; name: string; group: string; price: number }) => void }): React.JSX.Element {
  const [q, setQ] = useState('');
  const all = useMemo(serviceCatalog, []);
  const hits = q.length >= 1 ? all.filter((s) => `${s.code} ${s.name}`.toLowerCase().includes(q.toLowerCase())).slice(0, 30) : [];
  return (
    <Box style={{ position: 'relative' }}>
      <input placeholder="Dịch vụ: gõ mã hoặc tên…" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, width: 320 }} />
      {hits.length ? (
        <Box style={{ position: 'absolute', zIndex: 20, background: '#fff', border: '1px solid #9db4d6', width: 460, maxHeight: 260, overflow: 'auto' }}>
          {hits.map((s) => (
            <div
              key={s.code}
              style={{ padding: '2px 6px', cursor: 'pointer', fontSize: 12 }}
              onMouseDown={() => {
                props.onPick(s);
                setQ('');
              }}
            >
              {s.code} — {s.name} · {money(s.price)}
            </div>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

// ======================= Gói khám =======================
export function KskGoiPage(): React.JSX.Element {
  const { code } = useCode();
  const [list, setList] = useState<KskPackage[]>([]);
  const [showHidden, setShowHidden] = useState(false);
  const [p, setP] = useState<{ code: string; name: string; hidden: boolean; items: { serviceCode: string; serviceName: string; groupName?: string; price: number }[] }>({ code: '', name: '', hidden: false, items: [] });
  const reload = useCallback(async () => {
    if (code) setList(await listPackages(code, showHidden).catch(() => []));
  }, [code, showHidden]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const save = async (): Promise<void> => {
    try {
      await savePackage(code, p);
      showNotification({ color: 'teal', message: `Đã lưu gói ${p.code}` });
      void reload();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const total = p.items.reduce((a, i) => a + Number(i.price || 0), 0);
  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Danh sách gói" style={{ width: 360 }} right={<label style={{ fontSize: 11 }}><input type="checkbox" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} /> DS Ẩn</label>}>
        <WsGrid
          height={520}
          rows={list as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.code)}
          selectedKey={p.code}
          onRowClick={(r) => {
            const x = r as unknown as KskPackage;
            setP({ code: x.code, name: x.name, hidden: x.hidden, items: x.items.map((i) => ({ serviceCode: i.service_code, serviceName: i.service_name, groupName: i.group_name || undefined, price: Number(i.price) })) });
          }}
          columns={[
            { field: 'code', caption: 'Mã gói', width: 80 },
            { field: 'name', caption: 'Tên gói', width: 170 },
            { field: 'total', caption: 'Giá gói', width: 90, align: 'right', render: (r) => money(r.total) },
            { field: 'hidden', caption: 'Ẩn', width: 40, align: 'center' },
          ]}
        />
      </WsGroup>
      <WsGroup title="Chi tiết dịch vụ trong gói" style={{ flex: 1 }}>
        <Group gap={8} mb={6}>
          <F label="Mã gói" w={200}><input value={p.code} onChange={(e) => setP({ ...p, code: e.target.value })} style={IN} /></F>
          <F label="Tên gói cần khai báo" w={380}><input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} style={IN} /></F>
          <label><input type="checkbox" checked={p.hidden} onChange={(e) => setP({ ...p, hidden: e.target.checked })} /> Ẩn</label>
        </Group>
        <Group gap={6} mb={6}>
          <Text size="xs" fw={600}>Chọn dịch vụ theo gói:</Text>
          <ServicePicker onPick={(s) => !p.items.some((i) => i.serviceCode === s.code) && setP({ ...p, items: [...p.items, { serviceCode: s.code, serviceName: s.name, groupName: s.group, price: s.price }] })} />
        </Group>
        <WsGrid
          height={400}
          rows={p.items.map((i, k) => ({ ...i, stt: k + 1 })) as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.serviceCode)}
          columns={[
            { field: 'stt', caption: 'STT', width: 40, align: 'right' },
            { field: 'serviceCode', caption: 'Mã VP', width: 100 },
            { field: 'serviceName', caption: 'Tên viện phí', width: 260 },
            { field: 'groupName', caption: 'Nhóm dịch vụ, kỹ thuật, ...', width: 150 },
            {
              field: 'price',
              caption: 'Giá Dịch Vụ',
              width: 100,
              align: 'right',
              render: (r) => (
                <input type="number" value={String(r.price)} style={{ ...IN, width: 90, textAlign: 'right' }} onChange={(e) => setP({ ...p, items: p.items.map((i) => (i.serviceCode === r.serviceCode ? { ...i, price: Number(e.target.value) } : i)) })} />
              ),
            },
            { field: 'x', caption: 'Xóa', width: 40, render: (r) => <button type="button" style={{ ...BTN, height: 20 }} onClick={() => setP({ ...p, items: p.items.filter((i) => i.serviceCode !== r.serviceCode) })}>✕</button> },
          ]}
        />
        <Group justify="space-between" mt={6}>
          <Text size="sm">Tổng giá gói: <b>{money(total)}</b> đ · {p.items.length} dịch vụ</Text>
          <Group gap={6}>
            <button type="button" style={BTN} onClick={() => setP({ code: '', name: '', hidden: false, items: [] })}>Thêm mới</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void save()}>Lưu</button>
          </Group>
        </Group>
      </WsGroup>
    </Box>
  );
}

// ======================= Danh mục chức vụ / phòng ban =======================
export function KskDanhMucPage(): React.JSX.Element {
  const { code } = useCode();
  const [rows, setRows] = useState<{ kind: string; code: string; name: string }[]>([]);
  const [kind, setKind] = useState('chuc_vu');
  const [f, setF] = useState({ code: '', name: '' });
  const reload = useCallback(async () => {
    if (code) setRows(await listDm(code, kind).catch(() => []));
  }, [code, kind]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const run = async (del = false): Promise<void> => {
    try {
      await saveDm(code, { kind, ...f, delete: del });
      setF({ code: '', name: '' });
      void reload();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  return (
    <WsGroup title={kind === 'chuc_vu' ? 'KSK - Khai báo chức vụ nhân viên' : 'KSK - Khai báo phòng ban công ty'} style={{ maxWidth: 720 }}>
      <Tabs value={kind} onChange={(v) => setKind(v || 'chuc_vu')} mb={6}>
        <Tabs.List>
          <Tabs.Tab value="chuc_vu">Chức vụ</Tabs.Tab>
          <Tabs.Tab value="phong_ban">Phòng ban</Tabs.Tab>
        </Tabs.List>
      </Tabs>
      <Group gap={6} mb={6}>
        <F label="Mã" w={180}><input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} style={IN} /></F>
        <F label="Tên" w={300}><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} style={IN} /></F>
        <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void run()}>Lưu</button>
        <button type="button" style={BTN} disabled={!f.code} onClick={() => void run(true)}>Xóa</button>
      </Group>
      <WsGrid height={400} rows={rows as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.code)} selectedKey={f.code} onRowClick={(r) => setF({ code: String(r.code), name: String(r.name) })}
        columns={[{ field: 'code', caption: 'Mã', width: 120 }, { field: 'name', caption: 'Tên', width: 400 }]} />
    </WsGroup>
  );
}

// ======================= Hợp đồng =======================
const EMPTY_C: Partial<KskContract> = { company_name: '', contract_value: 0, pay_installments: 1, company_pays_all: false };
const EMPTY_M: KskMember = { full_name: '', gender: '', birth_date: '', package_code: '' };

function PaymentModal(props: { code: string; c: KskContractFull; onClose: () => void; onDone: (c: KskContractFull) => void }): React.JSX.Element {
  const [f, setF] = useState({ amount: props.c.totals.remaining > 0 ? props.c.totals.remaining : 0, payDate: iso(new Date()), method: 'Chuyển khoản', payer: props.c.company_name, receiver: '', invoiceNo: '', note: '' });
  const set = (k: keyof typeof f, v: unknown): void => setF((x) => ({ ...x, [k]: v }));
  const add = async (): Promise<void> => {
    try {
      props.onDone(await addPayment(props.code, props.c.id, { ...f, amount: Number(f.amount) }));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  return (
    <Modal opened onClose={props.onClose} title="Thanh toán hợp đồng" size="xl" centered>
      <WsGroup title={`Số hợp đồng ${props.c.contract_number || props.c.contract_code} · ${props.c.title || ''}`}>
        <Group gap={8} wrap="wrap">
          <Text size="sm">Giá trị HĐ: <b>{money(props.c.totals.value)}</b></Text>
          <Text size="sm">Đã T.Toán: <b>{money(props.c.totals.paid)}</b></Text>
          <Text size="sm">Tiền cần T.Toán: <b>{money(props.c.totals.remaining)}</b></Text>
        </Group>
        <Box style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 6 }}>
          <F label="Số tiền T.Toán:"><input type="number" value={f.amount} onChange={(e) => set('amount', e.target.value)} style={IN} /></F>
          <F label="Ngày T.Toán:"><input type="date" value={f.payDate} onChange={(e) => set('payDate', e.target.value)} style={IN} /></F>
          <F label="Phương thức T.Toán:"><select value={f.method} onChange={(e) => set('method', e.target.value)} style={IN}>{['Chuyển khoản', 'Tiền mặt'].map((m) => <option key={m}>{m}</option>)}</select></F>
          <F label="Số hóa đơn:"><input value={f.invoiceNo} onChange={(e) => set('invoiceNo', e.target.value)} style={IN} /></F>
          <F label="Người T.Toán:"><input value={f.payer} onChange={(e) => set('payer', e.target.value)} style={IN} /></F>
          <F label="Người nhận T.Toán:"><input value={f.receiver} onChange={(e) => set('receiver', e.target.value)} style={IN} /></F>
          <F label="Nội dung:" w={520}><input value={f.note} onChange={(e) => set('note', e.target.value)} style={IN} /></F>
        </Box>
        <Group gap={6} mt={6}>
          <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void add()}>F1 - Thêm mới</button>
          <button type="button" style={BTN} onClick={props.onClose}>Thoát</button>
        </Group>
      </WsGroup>
      <WsGroup title="Chi tiết các đợt thanh toán" style={{ marginTop: 6 }}>
        <WsGrid
          height={200}
          rows={props.c.payments as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          columns={[
            { field: 'serial', caption: 'Đợt TT', width: 60 },
            { field: 'pay_date', caption: 'Ngày TT', width: 90, render: (r) => dmy(String(r.pay_date)) },
            { field: 'amount', caption: 'Đã thanh toán', width: 110, align: 'right', render: (r) => money(r.amount) },
            { field: 'method', caption: 'Phương thức', width: 100 },
            { field: 'payer', caption: 'Người trả', width: 140 },
            { field: 'receiver', caption: 'Người nhận', width: 120 },
            { field: 'invoice_no', caption: 'Số HĐ', width: 90 },
            { field: 'x', caption: 'Xóa', width: 40, render: (r) => <button type="button" style={{ ...BTN, height: 20 }} onClick={async () => window.confirm('Xóa đợt thanh toán?') && props.onDone(await deletePayment(props.code, String(r.id)))}>✕</button> },
          ]}
        />
      </WsGroup>
    </Modal>
  );
}

export function KskHopDongPage(): React.JSX.Element {
  const { code } = useCode();
  const [byDate, setByDate] = useState(false);
  const [locked, setLocked] = useState(false);
  const [from, setFrom] = useState(iso(new Date(Date.now() - 90 * 864e5)));
  const [to, setTo] = useState(iso(new Date()));
  const [q, setQ] = useState('');
  const [list, setList] = useState<KskContract[]>([]);
  const [c, setC] = useState<Partial<KskContractFull>>(EMPTY_C);
  const [m, setM] = useState<KskMember>(EMPTY_M);
  const [pk, setPk] = useState<KskPackage[]>([]);
  const [dm, setDm] = useState<{ kind: string; code: string; name: string }[]>([]);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [pay, setPay] = useState(false);
  const [preview, setPreview] = useState<KskMember[]>();
  const [err, setErr] = useState('');
  const editable = !c.locked;

  const reload = useCallback(async () => {
    if (!code) return;
    setList(await listContracts(code, { locked, byDate, from, to, q }).catch((e: Error) => (setErr(e.message), [])));
  }, [code, locked, byDate, from, to, q]);
  useEffect(() => {
    void reload();
  }, [reload]);
  useEffect(() => {
    if (!code) return;
    void listPackages(code).then(setPk).catch(() => undefined);
    void listDm(code).then(setDm).catch(() => undefined);
  }, [code]);

  const run = async (fn: () => Promise<KskContractFull>, msg: string): Promise<void> => {
    setErr('');
    try {
      const x = await fn();
      setC(x);
      showNotification({ color: 'teal', message: msg });
      void reload();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const open = async (id: string): Promise<void> => {
    setSel(new Set());
    setC(await getContract(code, id));
  };
  const set = (k: keyof KskContract, v: unknown): void => setC((x) => ({ ...x, [k]: v }));
  const cIn = (k: keyof KskContract, type = 'text'): React.ReactNode => (
    <input type={type} disabled={!editable} value={type === 'date' ? String(c[k] ?? '').slice(0, 10) : String(c[k] ?? '')} onChange={(e) => set(k, e.target.value)} style={IN} />
  );
  const mIn = (k: keyof KskMember, type = 'text', w?: number): React.ReactNode => (
    <input type={type} value={String(m[k] ?? '')} onChange={(e) => setM({ ...m, [k]: e.target.value })} style={{ ...IN, ...(w ? { width: w } : {}) }} />
  );
  const importFile = async (file: File): Promise<void> => {
    try {
      const rows = await readSheetFile(file);
      const ms = membersFromSheet(rows, pk[0]?.code || '');
      if (!ms.length) throw new Error('Không đọc được nhân viên nào (cần cột Họ tên)');
      setPreview(ms);
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const printList = (): void => {
    if (!c.id) return;
    openPrintHtml(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(c.contract_code)}</title><style>body{font-family:'Times New Roman';font-size:11pt} table{border-collapse:collapse;width:100%} th,td{border:1px solid #000;padding:2px 4px}</style></head><body>
<h3 style="text-align:center">DANH SÁCH NHÂN VIÊN KHÁM SỨC KHỎE<br>${esc(c.company_name)} — HĐ ${esc(c.contract_number || c.contract_code)}</h3>
<table><tr><th>STT</th><th>Mã NV</th><th>Họ tên</th><th>Giới</th><th>Ngày sinh</th><th>Phòng ban</th><th>Gói</th><th>Tình trạng</th><th>PL SK</th></tr>
${(c.members || []).map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.staff_code)}</td><td>${esc(x.full_name)}</td><td>${GENDER[x.gender] || ''}</td><td>${dmy(x.birth_date)}</td><td>${esc(x.department)}</td><td>${esc(x.package_code)}</td><td>${STATUS_LABEL[x.status || 'cho_kham']}</td><td>${esc(x.health_class)}</td></tr>`).join('')}
</table><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`);
  };

  return (
    <Box style={{ display: 'flex', gap: 6, height: 'calc(100vh - 120px)', fontSize: 12 }}>
      {pay && c.id ? <PaymentModal code={code} c={c as KskContractFull} onClose={() => setPay(false)} onDone={(x) => setC(x)} /> : null}
      {preview ? (
        <Modal opened onClose={() => setPreview(undefined)} title={`Lấy dữ liệu từ file Excel — ${preview.length} nhân viên`} size="90%">
          <WsGrid height={420} rows={preview as unknown as Record<string, unknown>[]} rowKey={(_r, i) => String(i)}
            columns={[
              { field: 'staff_code', caption: 'Mã NV CTy', width: 90 },
              { field: 'full_name', caption: 'Tên NV', width: 180 },
              { field: 'gender', caption: 'Giới', width: 50, render: (r) => GENDER[String(r.gender)] || <span style={{ color: '#c00' }}>?</span> },
              { field: 'birth_date', caption: 'Ngày sinh', width: 90, render: (r) => dmy(String(r.birth_date)) || <span style={{ color: '#c00' }}>?</span> },
              { field: 'id_number', caption: 'CMND', width: 110 },
              { field: 'department', caption: 'Phòng ban', width: 110 },
              { field: 'position', caption: 'Chức vụ', width: 100 },
              { field: 'package_code', caption: 'Mã gói', width: 80 },
            ]} />
          <Group justify="flex-end" mt={8}>
            <button type="button" style={BTN} onClick={() => setPreview(undefined)}>Bỏ qua</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={async () => {
              const list2 = preview;
              setPreview(undefined);
              await run(() => saveMembers(code, c.id as string, list2), `Đã thêm ${list2.length} nhân viên`);
            }}>Lưu danh sách</button>
          </Group>
        </Modal>
      ) : null}
      <WsGroup title="Danh Sách HĐ" style={{ width: 360 }} bodyStyle={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Group gap={4} mb={4}>
          <label><input type="checkbox" checked={byDate} onChange={(e) => setByDate(e.target.checked)} /> Tìm theo ngày</label>
          <label><input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} /> Danh sách khóa</label>
        </Group>
        <Group gap={4} mb={4}>
          <input type="date" value={from} disabled={!byDate} onChange={(e) => setFrom(e.target.value)} style={{ height: 22 }} />
          <span>đến ngày</span>
          <input type="date" value={to} disabled={!byDate} onChange={(e) => setTo(e.target.value)} style={{ height: 22 }} />
        </Group>
        <Group gap={4} mb={4}>
          <input placeholder="Tìm HĐ / công ty" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, width: 230 }} />
          <button type="button" style={BTN} onClick={() => void reload()}>Tìm</button>
        </Group>
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid height="100%" rows={list as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.id)} selectedKey={c.id} onRowClick={(r) => void open(String(r.id))}
            columns={[
              { field: 'contract_code', caption: 'Mã hợp đồng', width: 90 },
              { field: 'company_name', caption: 'Tên công ty', width: 150 },
              { field: 'contract_number', caption: 'Số HĐ', width: 80 },
              { field: 'sign_date', caption: 'Ngày ký HĐ', width: 80, render: (r) => dmy(r.sign_date as string) },
              { field: 'member_count', caption: 'Số NV', width: 50, align: 'right' },
              { field: 'contract_value', caption: 'Giá trị HĐ', width: 90, align: 'right', render: (r) => money(r.contract_value) },
              { field: 'paid', caption: 'CTY TT', width: 90, align: 'right', render: (r) => money(r.paid) },
            ]} />
        </Box>
      </WsGroup>
      <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
        <WsGroup title="THÔNG TIN CHI TIẾT HỢP ĐỒNG KSK" right={c.locked ? <Badge color="gray" size="sm">Đã khóa</Badge> : null}>
          <Box style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
            <F label="Mã HĐ:"><input disabled value={c.contract_code || '(tự cấp)'} style={IN} /></F>
            <F label="Công ty:"><input disabled={!editable} list="ksk-cty" value={c.company_name || ''} onChange={(e) => set('company_name', e.target.value)} style={IN} /></F>
            <F label="Mã số thuế:">{cIn('tax_code')}</F>
            <F label="Số hợp đồng:">{cIn('contract_number')}</F>
            <F label="Tiêu đề:">{cIn('title')}</F>
            <F label="Ngày ký:">{cIn('sign_date', 'date')}</F>
            <F label="Ngày bắt đầu:">{cIn('start_date', 'date')}</F>
            <F label="Ngày kết thúc:">{cIn('end_date', 'date')}</F>
            <F label="G.Trị HĐ:">{cIn('contract_value', 'number')}</F>
            <F label="Người ký:">{cIn('signer')}</F>
            <F label="Người phụ trách HĐ:">{cIn('manager')}</F>
            <F label="Đợt T.Toán:">{cIn('pay_installments', 'number')}</F>
            <F label="Nội dung:" w={520}>{cIn('content')}</F>
            <label style={{ gridColumn: 'span 2' }}><input type="checkbox" disabled={!editable} checked={!!c.company_pays_all} onChange={(e) => set('company_pays_all', e.target.checked)} /> CTy chi trả tất cả DVKT phát sinh</label>
          </Box>
          <datalist id="ksk-cty">{[...new Set(list.map((x) => x.company_name))].map((x) => <option key={x} value={x} />)}</datalist>
          <Group gap={6} mt={6}>
            <button type="button" style={BTN} onClick={() => { setC(EMPTY_C); setSel(new Set()); }}>Tạo mới</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!editable} onClick={() => void run(() => saveContract(code, c.id, c), 'Đã lưu hợp đồng')}>Lưu</button>
            <button type="button" style={BTN} disabled={!c.id} onClick={() => setPay(true)}>Thanh toán HĐ</button>
            <button type="button" style={BTN} disabled={!c.id} onClick={() => void run(() => lockContract(code, c.id as string, !c.locked), c.locked ? 'Đã mở khóa' : 'Đã khóa hợp đồng')}>{c.locked ? 'Mở khóa' : 'Khóa HĐ'}</button>
            <button type="button" style={BTN} disabled={!c.id} onClick={printList}>In DS</button>
            {c.totals ? <Text size="xs">DV công ty trả {money(c.totals.company_total)} · NV trả {money(c.totals.patient_total)} · Đã TT {money(c.totals.paid)} · Còn {money(c.totals.remaining)}</Text> : null}
          </Group>
          {err ? <Alert color="red" p={6} mt={4}>{err}</Alert> : null}
        </WsGroup>
        <WsGroup title="Nhập thông tin để thêm nhân viên">
          <Group gap={6} wrap="wrap">
            <F label="Mã NV CTy" w={190}>{mIn('staff_code')}</F>
            <F label="Tên NV" w={250}>{mIn('full_name')}</F>
            <F label="Giới" w={140}><select value={m.gender} onChange={(e) => setM({ ...m, gender: e.target.value as KskMember['gender'] })} style={IN}><option value="">—</option><option value="nam">Nam</option><option value="nu">Nữ</option></select></F>
            <F label="Ngày sinh" w={210}>{mIn('birth_date', 'date')}</F>
            <F label="CMND" w={200}>{mIn('id_number')}</F>
            <F label="Số ĐT" w={180}>{mIn('phone')}</F>
            <F label="Phòng ban" w={210}><select value={m.department || ''} onChange={(e) => setM({ ...m, department: e.target.value })} style={IN}><option value="" />{dm.filter((x) => x.kind === 'phong_ban').map((x) => <option key={x.code} value={x.name}>{x.name}</option>)}</select></F>
            <F label="Chức vụ" w={200}><select value={m.position || ''} onChange={(e) => setM({ ...m, position: e.target.value })} style={IN}><option value="" />{dm.filter((x) => x.kind === 'chuc_vu').map((x) => <option key={x.code} value={x.name}>{x.name}</option>)}</select></F>
            <F label="Địa chỉ nhân viên" w={340}>{mIn('address')}</F>
            <F label="Mã gói" w={240}><select value={m.package_code || ''} onChange={(e) => setM({ ...m, package_code: e.target.value })} style={IN}><option value="">—</option>{pk.map((x) => <option key={x.code} value={x.code}>{x.code} — {x.name}</option>)}</select></F>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!c.id || !editable} onClick={() => void run(() => saveMembers(code, c.id as string, [m]), m.id ? 'Đã sửa nhân viên' : 'Đã thêm nhân viên').then(() => setM(EMPTY_M))}>{m.id ? 'Sửa' : 'Thêm'}</button>
            <label style={{ ...BTN, display: 'inline-flex', alignItems: 'center', opacity: c.id && editable ? 1 : 0.5 }}>
              Lấy dữ liệu từ file Excel
              <input type="file" accept=".xlsx,.csv,.txt" hidden disabled={!c.id || !editable} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importFile(f); }} />
            </label>
            <button type="button" style={{ ...BTN, color: '#b00' }} disabled={!sel.size || !editable} onClick={() => window.confirm(`Hủy ${sel.size} nhân viên khỏi hợp đồng?`) && void run(() => deleteMembers(code, [...sel]), 'Đã hủy DS NV').then(() => setSel(new Set()))}>Hủy DS NV ({sel.size})</button>
          </Group>
        </WsGroup>
        <WsGroup title={`Nhân viên (${c.members?.length || 0})`} style={{ flex: 1 }} bodyStyle={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WsGrid height="100%" rows={(c.members || []) as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.id)} selectedKey={m.id}
            onRowDoubleClick={(r) => setM({ ...(r as unknown as KskMember), birth_date: String(r.birth_date).slice(0, 10) })}
            groupBy={['package_code']} groupLabel={{ package_code: 'Gói' }}
            columns={[
              { field: 'sel', caption: '', width: 24, render: (r) => <input type="checkbox" checked={sel.has(String(r.id))} onChange={(e) => setSel((s) => { const x = new Set(s); if (e.target.checked) x.add(String(r.id)); else x.delete(String(r.id)); return x; })} /> },
              { field: 'staff_code', caption: 'Mã NV CTy', width: 80 },
              { field: 'full_name', caption: 'Tên NV', width: 160 },
              { field: 'gender', caption: 'Giới', width: 45, render: (r) => GENDER[String(r.gender)] },
              { field: 'birth_date', caption: 'Ngày sinh', width: 80, render: (r) => dmy(r.birth_date as string) },
              { field: 'id_number', caption: 'CMND', width: 100 },
              { field: 'department', caption: 'Phòng ban', width: 100 },
              { field: 'position', caption: 'Chức vụ', width: 90 },
              { field: 'service_count', caption: 'Số DV', width: 50, align: 'right', render: (r) => `${r.performed_count}/${r.service_count}` },
              { field: 'amount', caption: 'T.Tiền', width: 80, align: 'right', render: (r) => money(r.amount) },
              { field: 'status', caption: 'Tình trạng', width: 80, render: (r) => STATUS_LABEL[String(r.status)] },
              { field: 'health_class', caption: 'PL SK', width: 50 },
            ]} />
        </WsGroup>
      </Box>
    </Box>
  );
}

// ======================= Nhập kết quả / duyệt =======================
function printKsk(siteName: string, d: KskMemberDetail): void {
  const r = d.result || {};
  const v = r.vitals || {};
  const sp = r.specialties || {};
  openPrintHtml(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>KSK ${esc(d.full_name)}</title><style>@page{size:A4;margin:12mm} body{font-family:'Times New Roman';font-size:12pt} h2{text-align:center} td{vertical-align:top;padding:2px 4px} table.b{border-collapse:collapse;width:100%} table.b td,table.b th{border:1px solid #000}</style></head><body>
<div style="display:flex;justify-content:space-between"><b>${esc(siteName)}</b><span>Số: ${esc(d.staff_code)}</span></div>
<h2>GIẤY KHÁM SỨC KHỎE</h2>
<div>Họ và tên: <b>${esc(d.full_name)}</b> · Giới: ${GENDER[d.gender] || ''} · Ngày sinh: ${dmy(d.birth_date)}<br>CMND/CCCD: ${esc(d.id_number)} · Đơn vị: ${esc(d.contract.company_name)} · Phòng ban: ${esc(d.department)}</div>
<h4>I. TIỀN SỬ BỆNH</h4><div>${esc(r.history) || 'Không'}${r.family_history ? `<br>Gia đình: ${esc(r.family_history)}` : ''}</div>
<h4>II. KHÁM THỂ LỰC</h4><div>Chiều cao: ${v.height ?? ''} cm · Cân nặng: ${v.weight ?? ''} kg · BMI: ${v.bmi ?? ''} · Mạch: ${v.pulse ?? ''} l/ph · Huyết áp: ${esc(v.bp)} mmHg</div>
<h4>III. KHÁM LÂM SÀNG</h4><table class="b">${KSK_SPECIALTIES.map((s) => `<tr><td style="width:40%">${esc(s.label)}</td><td>${esc(sp[s.key])}</td></tr>`).join('')}</table>
<h4>IV. KHÁM CẬN LÂM SÀNG</h4><table class="b">${d.services.filter((s) => s.result_text).map((s) => `<tr><td style="width:40%">${esc(s.service_name)}</td><td>${esc(s.result_text)}</td></tr>`).join('')}</table>${r.cls_summary ? `<div>${esc(r.cls_summary)}</div>` : ''}
<h4>V. KẾT LUẬN</h4><div>Phân loại sức khỏe: <b>Loại ${esc(r.health_class)}</b><br>Các bệnh, tật (nếu có): ${esc(r.diseases)}<br>${esc(r.conclusion)}${r.advice ? `<br>Đề nghị: ${esc(r.advice)}` : ''}</div>
<div style="text-align:right;margin-top:20px">Ngày ${new Date().toLocaleDateString('vi-VN')}<br><b>NGƯỜI KẾT LUẬN</b><br><br><br>${esc(r.doctor)}</div>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`);
}

export function KskKetQuaPage(): React.JSX.Element {
  const { code, siteName } = useCode();
  const [contracts, setContracts] = useState<KskContract[]>([]);
  const [cid, setCid] = useState('');
  const [kind, setKind] = useState('');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<KskMemberRow[]>([]);
  const [d, setD] = useState<KskMemberDetail>();
  const [r, setR] = useState<KskResult>({});
  const [tab, setTab] = useState<string | null>('dv');
  const [err, setErr] = useState('');
  const [hist, setHist] = useState<Awaited<ReturnType<typeof memberHistory>>>([]);
  useEffect(() => {
    if (code) void listContracts(code, {}).then(setContracts).catch(() => undefined);
  }, [code]);
  const reload = useCallback(async () => {
    if (code) setRows(await listMembers(code, { contractId: cid || undefined, kind: kind || undefined, q: q || undefined }).catch(() => []));
  }, [code, cid, kind, q]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const show = (x: KskMemberDetail): void => {
    setD(x);
    setR(x.result || { vitals: {}, specialties: {} });
  };
  const open = async (id: string): Promise<void> => {
    show(await memberDetail(code, id));
    setHist(await memberHistory(code, id).catch(() => []));
  };
  const act = async (fn: () => Promise<KskMemberDetail>, msg: string): Promise<void> => {
    setErr('');
    try {
      show(await fn());
      showNotification({ color: 'teal', message: msg });
      void reload();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const locked = d?.status === 'da_duyet';
  const svcPayload = (list: KskMemberDetail['services']): Parameters<typeof approveServices>[2] =>
    list.map((s) => ({ serviceCode: s.service_code, serviceName: s.service_name, groupName: s.group_name, price: Number(s.price), qty: Number(s.qty), source: s.source, payer: s.payer }));
  const vit = (k: keyof NonNullable<KskResult['vitals']>, w = 80): React.ReactNode => (
    <input disabled={locked} value={String(r.vitals?.[k] ?? '')} onChange={(e) => setR({ ...r, vitals: { ...(r.vitals || {}), [k]: k === 'bp' || k === 'visionL' || k === 'visionR' ? e.target.value : Number(e.target.value) || undefined, bmi: undefined } })} style={{ ...IN, width: w }} />
  );
  const txt = (k: keyof KskResult, rows2 = 2): React.ReactNode => (
    <textarea disabled={locked} rows={rows2} value={String(r[k] ?? '')} onChange={(e) => setR({ ...r, [k]: e.target.value })} style={{ width: '100%', fontSize: 12 }} />
  );

  return (
    <Box style={{ display: 'flex', gap: 6, height: 'calc(100vh - 120px)', fontSize: 12 }}>
      <WsGroup title="KSK | Danh sách nhân viên" style={{ width: 420 }} bodyStyle={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <select value={cid} onChange={(e) => setCid(e.target.value)} style={{ ...IN, marginBottom: 4 }}>
          <option value="">— Tất cả hợp đồng —</option>
          {contracts.map((c) => <option key={c.id} value={c.id}>{c.contract_code} · {c.company_name}</option>)}
        </select>
        <Group gap={4} mb={4}>
          <select value={kind} onChange={(e) => setKind(e.target.value)} style={{ ...IN, width: 150 }}>
            <option value="">Tất cả</option>
            <option value="tien_su">Đã tiếp nhận</option>
            <option value="chua_duyet">Chưa duyệt HS</option>
            <option value="da_duyet">Đã duyệt</option>
          </select>
          <input placeholder="Tìm N.Viên" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, width: 150 }} />
          <button type="button" style={BTN} onClick={() => void reload()}>Tìm</button>
        </Group>
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid height="100%" rows={rows as unknown as Record<string, unknown>[]} rowKey={(x) => String(x.id)} selectedKey={d?.id} onRowClick={(x) => void open(String(x.id))}
            columns={[
              { field: 'staff_code', caption: 'Mã NV', width: 70 },
              { field: 'full_name', caption: 'Họ & tên', width: 150 },
              { field: 'birth_date', caption: 'Ngày Sinh', width: 80, render: (x) => dmy(x.birth_date as string) },
              { field: 'status', caption: 'Tình trạng', width: 75, render: (x) => STATUS_LABEL[String(x.status)] },
              { field: 'health_class', caption: 'PL', width: 35 },
            ]} />
        </Box>
      </WsGroup>
      <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, overflow: 'auto' }}>
        {d ? (
          <>
            <WsGroup title={`${d.full_name} · ${GENDER[d.gender] || ''} · ${dmy(d.birth_date)} · ${d.contract.company_name} (${d.contract.contract_code})`} right={<Badge size="sm" color={locked ? 'teal' : 'blue'}>{STATUS_LABEL[d.status || 'cho_kham']}</Badge>}>
              <Group gap={6}>
                <button type="button" style={BTN} disabled={d.status !== 'cho_kham'} onClick={() => void act(() => checkinMember(code, d.id as string), 'Đã tiếp nhận')}>Tiếp nhận</button>
                <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={locked} onClick={() => void act(() => saveResult(code, d.id as string, r), 'Đã lưu kết quả')}>Lưu kết quả</button>
                {locked ? (
                  <button type="button" style={BTN} onClick={() => void act(() => approveResult(code, d.id as string, true), 'Đã hủy duyệt')}>Hủy duyệt</button>
                ) : (
                  <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void act(async () => {
                    await saveResult(code, d.id as string, r);
                    return approveResult(code, d.id as string);
                  }, 'Đã duyệt hồ sơ khám')}>Duyệt HS khám</button>
                )}
                <button type="button" style={BTN} onClick={() => printKsk(siteName, d)}>In hồ sơ trả kết quả</button>
              </Group>
              {err ? <Alert color="red" p={6} mt={4}>{err}</Alert> : null}
            </WsGroup>
            <Tabs value={tab} onChange={setTab}>
              <Tabs.List>
                <Tabs.Tab value="dv">Chi tiết gói Nh.Viên / chỉ định thêm</Tabs.Tab>
                <Tabs.Tab value="ts">Tiền sử bệnh - DHST</Tabs.Tab>
                <Tabs.Tab value="ck">Khám lâm sàng</Tabs.Tab>
                <Tabs.Tab value="kl">Kết luận</Tabs.Tab>
                <Tabs.Tab value="cu">Kết quả xét nghiệm cũ ({hist.length})</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="cu" pt={6}>
                <WsGrid height={360} rows={hist as unknown as Record<string, unknown>[]} rowKey={(_x, i) => String(i)} groupBy={['contract_code']} groupLabel={{ contract_code: 'Đợt KSK' }}
                  columns={[
                    { field: 'performed_at', caption: 'Ngày', width: 110 },
                    { field: 'service_name', caption: 'Dịch vụ', width: 220 },
                    { field: 'result_text', caption: 'Kết quả', width: 260 },
                    { field: 'health_class', caption: 'PL SK', width: 50 },
                  ]} />
              </Tabs.Panel>
              <Tabs.Panel value="dv" pt={6}>
                <Group gap={6} mb={6}>
                  <Text size="xs" fw={600}>Dịch vụ chỉ định thêm:</Text>
                  {!locked ? <ServicePicker onPick={(s) => !d.services.some((x) => x.service_code === s.code) && void act(() => approveServices(code, d.id as string, [...svcPayload(d.services), { serviceCode: s.code, serviceName: s.name, groupName: s.group, price: s.price, source: 'them' }]), `Đã chỉ định thêm ${s.name}`)} /> : null}
                  <Text size="xs">Ngày duyệt gói: {d.services_approved_at ? new Date(d.services_approved_at).toLocaleString('vi-VN') : '—'}</Text>
                  <button type="button" style={BTN} disabled={locked} onClick={() => void act(() => approveServices(code, d.id as string, svcPayload(d.services)), 'Đã lưu CT gói')}>Lưu CT Gói</button>
                </Group>
                <WsGrid height={320} rows={d.services as unknown as Record<string, unknown>[]} rowKey={(x) => String(x.id)} groupBy={['source']} groupLabel={{ source: 'Nguồn' }}
                  columns={[
                    { field: 'service_code', caption: 'Mã DV', width: 90 },
                    { field: 'service_name', caption: 'Tên dịch vụ', width: 220 },
                    { field: 'group_name', caption: 'Nhóm', width: 90 },
                    { field: 'price', caption: 'Đơn giá', width: 80, align: 'right', render: (x) => money(x.price) },
                    { field: 'payer', caption: 'Hình thức TT', width: 80, render: (x) => (x.payer === 'bn' ? 'NV trả' : 'Công ty') },
                    { field: 'performed', caption: 'T.Trạng', width: 70, render: (x) => <label><input type="checkbox" disabled={locked} checked={!!x.performed} onChange={(e) => void act(() => performService(code, String(x.id), e.target.checked), e.target.checked ? 'Đã thực hiện' : 'Bỏ thực hiện')} /> {x.performed ? 'Đã TH' : 'Chưa'}</label> },
                    { field: 'result_text', caption: 'Kết quả', width: 200, render: (x) => <input disabled={locked} defaultValue={String(x.result_text || '')} onBlur={(e) => e.target.value !== (x.result_text || '') && void act(() => performService(code, String(x.id), true, e.target.value), 'Đã lưu kết quả DV')} style={IN} /> },
                    { field: 'x', caption: 'Xóa', width: 40, render: (x) => (!x.performed && !locked ? <button type="button" style={{ ...BTN, height: 20 }} onClick={() => void act(() => approveServices(code, d.id as string, svcPayload(d.services.filter((s) => s.id !== x.id))), 'Đã bỏ DV')}>✕</button> : null) },
                  ]} />
              </Tabs.Panel>
              <Tabs.Panel value="ts" pt={6}>
                <WsGroup title="Tiền sử bệnh">
                  <Text size="xs">Tiền sử bản thân</Text>
                  {txt('history', 3)}
                  <Text size="xs">Tiền sử gia đình</Text>
                  {txt('family_history', 2)}
                </WsGroup>
                <WsGroup title="Dấu hiệu sinh tồn / thể lực" style={{ marginTop: 6 }}>
                  <Group gap={10}>
                    <F label="Chiều cao (cm)" w={180}>{vit('height')}</F>
                    <F label="Cân nặng (kg)" w={180}>{vit('weight')}</F>
                    <Text size="xs">BMI: <b>{r.vitals?.height && r.vitals?.weight ? (Number(r.vitals.weight) / (Number(r.vitals.height) / 100) ** 2).toFixed(2) : r.vitals?.bmi ?? ''}</b></Text>
                    <F label="Mạch (l/ph)" w={170}>{vit('pulse')}</F>
                    <F label="Huyết áp" w={180}>{vit('bp')}</F>
                    <F label="Nhiệt độ" w={160}>{vit('temp')}</F>
                    <F label="Nhịp thở" w={160}>{vit('resp')}</F>
                    <F label="Thị lực P / T" w={240}><>{vit('visionR', 60)}{vit('visionL', 60)}</></F>
                  </Group>
                </WsGroup>
              </Tabs.Panel>
              <Tabs.Panel value="ck" pt={6}>
                {KSK_SPECIALTIES.map((s) => (
                  <Box key={s.key} mb={4}>
                    <Text size="xs" fw={600}>{s.label}</Text>
                    <input disabled={locked} value={r.specialties?.[s.key] || ''} onChange={(e) => setR({ ...r, specialties: { ...(r.specialties || {}), [s.key]: e.target.value } })} style={IN} />
                  </Box>
                ))}
              </Tabs.Panel>
              <Tabs.Panel value="kl" pt={6}>
                <Text size="xs">Tóm tắt cận lâm sàng</Text>
                {txt('cls_summary', 2)}
                <Group gap={8} my={4}>
                  <F label="Phân loại sức khỏe" w={260}>
                    <select disabled={locked} value={r.health_class || ''} onChange={(e) => setR({ ...r, health_class: e.target.value })} style={IN}>
                      <option value="">—</option>
                      {['I', 'II', 'III', 'IV', 'V'].map((x) => <option key={x} value={x}>Loại {x}</option>)}
                    </select>
                  </F>
                  <F label="Bác sĩ kết luận" w={300}><input disabled={locked} value={r.doctor || ''} onChange={(e) => setR({ ...r, doctor: e.target.value })} style={IN} /></F>
                </Group>
                <Text size="xs">Các bệnh, tật (nếu có)</Text>
                {txt('diseases', 2)}
                <Text size="xs">Kết luận</Text>
                {txt('conclusion', 2)}
                <Text size="xs">Đề nghị / lời khuyên</Text>
                {txt('advice', 2)}
                {d.result?.approved_at ? <Text size="xs" c="teal">Duyệt lúc {new Date(d.result.approved_at).toLocaleString('vi-VN')} bởi {d.result.approved_by}</Text> : null}
              </Tabs.Panel>
            </Tabs>
          </>
        ) : (
          <Text c="dimmed" size="sm">Chọn nhân viên ở danh sách bên trái.</Text>
        )}
      </Box>
    </Box>
  );
}

// ======================= Báo cáo =======================
const REPORTS: Record<string, string> = {
  'bang-ke': 'KSK - Bảng kê chi phí phát sinh chi tiết CLS',
  'chua-duyet': 'KSK - DS Nhân viên chưa duyệt HS khám bệnh',
  'chi-dinh-them': 'KSK - DS nhân viên chỉ định thêm CLS',
  'tong-quat': 'KSK - DS Nhân viên KSK tổng quát',
  'cong-no': 'KSK - Theo dõi công nợ KH',
};

function exportCsv(name: string, header: string[], rows: (string | number)[][]): void {
  const csv = '﻿' + [header, ...rows].map((r) => r.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `${name}.csv`;
  a.click();
}

export function KskBaoCaoPage(): React.JSX.Element {
  const { kind = 'bang-ke' } = useParams();
  const { code } = useCode();
  const [from, setFrom] = useState(iso(new Date(Date.now() - 30 * 864e5)));
  const [to, setTo] = useState(iso(new Date()));
  const [contracts, setContracts] = useState<KskContract[]>([]);
  const [cid, setCid] = useState('');
  const [perf, setPerf] = useState('');
  const [bk, setBk] = useState<{ rows: BangKeRow[]; totals: { all: number; company: number; patient: number; performed: number; members: number } }>();
  const [ms, setMs] = useState<KskMemberRow[]>([]);
  const [cn, setCn] = useState<Awaited<ReturnType<typeof congNo>>>([]);
  useEffect(() => {
    if (code) void listContracts(code, {}).then(setContracts).catch(() => undefined);
  }, [code]);
  const load = useCallback(async () => {
    if (!code) return;
    if (kind === 'bang-ke') setBk(await bangKe(code, { contractId: cid || undefined, from, to, performed: perf || undefined }));
    else if (kind === 'cong-no') setCn(await congNo(code, {}));
    else setMs(await listMembers(code, { contractId: cid || undefined, from, to, kind: kind === 'chua-duyet' ? 'chua_duyet' : kind === 'chi-dinh-them' ? 'them' : 'tien_su' }));
  }, [code, kind, cid, from, to, perf]);
  useEffect(() => {
    void load().catch(() => undefined);
  }, [load]);
  const memberCols = [
    { field: 'company_name', caption: 'Tên công ty/ Cơ quan', width: 170 },
    { field: 'staff_code', caption: 'Mã NV', width: 70 },
    { field: 'full_name', caption: 'Họ tên', width: 160 },
    { field: 'gender', caption: 'Giới tính', width: 55, render: (r: Record<string, unknown>) => GENDER[String(r.gender)] },
    { field: 'birth_date', caption: 'Năm sinh', width: 60, render: (r: Record<string, unknown>) => String(r.birth_date).slice(0, 4) },
    { field: 'id_number', caption: 'CMND', width: 100 },
    { field: 'package_code', caption: 'Gói khám SK', width: 80 },
    { field: 'checkin_at', caption: 'Ngày vào', width: 110 },
    { field: 'services_approved_at', caption: 'Ngày duyệt gói KSK', width: 110 },
    { field: 'todo', caption: 'DV chưa TH', width: 70, align: 'right' as const },
    { field: 'health_class', caption: 'PL SK', width: 50 },
    { field: 'status', caption: 'Tình trạng', width: 80, render: (r: Record<string, unknown>) => STATUS_LABEL[String(r.status)] },
  ];
  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
      <WsGroup title={REPORTS[kind] || 'Báo cáo KSK'}>
        <Group gap={8}>
          {kind !== 'cong-no' ? (
            <>
              <F label="Từ ngày :" w={190}><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={IN} /></F>
              <F label="đến ngày :" w={190}><input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={IN} /></F>
              <select value={cid} onChange={(e) => setCid(e.target.value)} style={{ ...IN, width: 260 }}>
                <option value="">— Tất cả hợp đồng —</option>
                {contracts.map((c) => <option key={c.id} value={c.id}>{c.contract_code} · {c.company_name}</option>)}
              </select>
            </>
          ) : null}
          {kind === 'bang-ke' ? (
            <select value={perf} onChange={(e) => setPerf(e.target.value)} style={{ ...IN, width: 140 }}>
              <option value="">Tất cả</option>
              <option value="done">Đã thực hiện</option>
              <option value="todo">Chưa thực hiện</option>
            </select>
          ) : null}
          <button type="button" style={BTN} onClick={() => void load()}>Xem</button>
          <button type="button" style={BTN} onClick={() => {
            if (kind === 'bang-ke' && bk) exportCsv('ksk-bang-ke', ['Công ty', 'Mã NV', 'Họ tên', 'Năm sinh', 'Gói', 'Mã KT', 'Tên DVKT', 'SL', 'Đơn giá', 'T.Tiền', 'Đối tượng chi trả', 'Tình trạng'],
              bk.rows.map((r) => [r.company_name, r.staff_code, r.full_name, r.birth_year, r.package_code || '', r.service_code, r.service_name, r.qty, r.price, r.amount, r.payer === 'bn' ? 'Nhân viên' : 'Công ty', r.performed ? 'Đã thực hiện' : 'Chưa thực hiện']));
            else if (kind === 'cong-no') exportCsv('ksk-cong-no', ['Mã HĐ', 'Số HĐ', 'Công ty', 'Giá trị', 'Đã TT', 'Còn lại'], cn.map((r) => [r.contract_code, r.contract_number || '', r.company_name, r.value, r.paid, r.remaining]));
            else exportCsv(`ksk-${kind}`, memberCols.map((c) => c.caption), ms.map((r) => memberCols.map((c) => String((r as unknown as Record<string, unknown>)[c.field] ?? ''))));
          }}>File Excel</button>
          {kind === 'bang-ke' && bk ? <Text size="sm">{bk.totals.members} NV · Tổng {money(bk.totals.all)} · Công ty {money(bk.totals.company)} · NV trả {money(bk.totals.patient)} · Đã TH {money(bk.totals.performed)}</Text> : null}
        </Group>
      </WsGroup>
      {kind === 'bang-ke' ? (
        <WsGrid height={560} rows={(bk?.rows || []) as unknown as Record<string, unknown>[]} rowKey={(_r, i) => String(i)} groupBy={['company_name', 'full_name']} groupLabel={{ company_name: 'Công ty', full_name: 'Nhân viên' }}
          columns={[
            { field: 'staff_code', caption: 'Mã NV', width: 70 },
            { field: 'birth_year', caption: 'Năm sinh', width: 60 },
            { field: 'package_code', caption: 'Mã gói', width: 70 },
            { field: 'service_code', caption: 'Mã KT', width: 90 },
            { field: 'service_name', caption: 'Tên DVKT BYT', width: 220 },
            { field: 'qty', caption: 'Số lượng', width: 55, align: 'right' },
            { field: 'price', caption: 'Đơn giá', width: 80, align: 'right', render: (r) => money(r.price) },
            { field: 'amount', caption: 'T.Tiền', width: 90, align: 'right', render: (r) => money(r.amount) },
            { field: 'payer', caption: 'Đối tượng chi trả', width: 90, render: (r) => (r.payer === 'bn' ? 'Nhân viên' : 'Công ty') },
            { field: 'source', caption: 'Nguồn', width: 60, render: (r) => (r.source === 'them' ? 'CĐ thêm' : 'Gói') },
            { field: 'performed', caption: 'Tình trạng', width: 90, render: (r) => (r.performed ? 'Đã thực hiện' : 'Chưa thực hiện') },
            { field: 'performed_at', caption: 'Ngày TH', width: 110 },
          ]} />
      ) : kind === 'cong-no' ? (
        <WsGrid height={560} rows={cn as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.id)}
          columns={[
            { field: 'contract_code', caption: 'Mã HĐ', width: 90 },
            { field: 'contract_number', caption: 'Số HĐ', width: 100 },
            { field: 'company_name', caption: 'Công ty', width: 220 },
            { field: 'sign_date', caption: 'Ngày ký', width: 80, render: (r) => dmy(r.sign_date as string) },
            { field: 'value', caption: 'Giá trị HĐ', width: 110, align: 'right', render: (r) => money(r.value) },
            { field: 'company_performed', caption: 'DV đã TH (CTy)', width: 110, align: 'right', render: (r) => money(r.company_performed) },
            { field: 'paid', caption: 'Đã thanh toán', width: 110, align: 'right', render: (r) => money(r.paid) },
            { field: 'remaining', caption: 'Còn nợ', width: 110, align: 'right', render: (r) => money(r.remaining) },
          ]} />
      ) : (
        <WsGrid height={560} rows={ms as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.id)} groupBy={['company_name']} groupLabel={{ company_name: 'Công ty' }} columns={memberCols.slice(1)} />
      )}
    </Box>
  );
}
