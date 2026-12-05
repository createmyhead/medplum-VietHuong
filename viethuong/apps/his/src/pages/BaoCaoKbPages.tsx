/**
 * Báo cáo khám bệnh / CLS / PTTT như WinSoft (đợt 4c) — dữ liệu Medplum của cơ sở đang làm việc.
 *  /bao-cao/kb/luot-kham-bn    frmBaoCao_TKeLuotKhamBenh (pro_ViewCountPatientReceive) — số lượt khám (tái khám) từng BN
 *  /bao-cao/kb/chuyen-tuyen    frmRpt_DSChuyenVien (pro_DSTransfer) — danh sách chuyển viện
 *  /bao-cao/kb/gui-mau-xn      frmRpt_DSGuiMauXN + rptXN_DanhSachGuiMauXN (pro_DTListResultLabSend) — gửi mẫu XN, giá gửi mẫu
 *  /bao-cao/kb/hen-tiem-chung  frmKB_TKeDanhSachHenTiemChung — danh sách hẹn tiêm mũi tiếp theo
 *  /bao-cao/kb/7925            frmKB_BC_TK_KCB_7925_TT_142013 — số lượt KCB tại đơn vị, so cùng kỳ năm trước
 *  /bao-cao/kb/so-pttt         rptPTTT_BCSoPTTT — sổ phẫu thuật thủ thuật; in giấy cam đoan rptKB_CamDoanPTTT (A4) / A5
 * Nút In mở frmReportEditGeneral (xem & sửa trước khi in, Excel, gửi mail).
 */
import { Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Coverage, Encounter, Patient, Resource, Specimen } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { BHYT_CARD_SYSTEM } from '../lib/bhyt';
import { chargeAmountVnd } from '../lib/bhyt-share';
import { henMuiTiep } from '../lib/immunization';
import { CHUYEN_TUYEN_ID_SYSTEM } from '../lib/lien-thong';
import { PTTT_SYSTEM } from '../lib/pttt';
import { CCCD_SYSTEM, DOI_TUONG_SYSTEM, type ActiveSite } from '../lib/site';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 22, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
export const GUI_MAU_EXT = 'https://viethuong.vn/fhir/StructureDefinition/gui-mau-xn';
const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const dmy = (iso?: string): string => (iso ? new Date(iso).toLocaleDateString('vi-VN') : '');
const dmyhm = (iso?: string): string => (iso ? new Date(iso).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);

type Row = Record<string, unknown> & { _key: string };
type Ctx = { medplum: MedplumClient; site: ActiveSite; from: string; to: string; opt: boolean };
type Report = {
  title: string;
  printTitle: string;
  optLabel?: string;
  columns: WsColumn<Row>[];
  load: (c: Ctx) => Promise<Row[]>;
  /** cột tính tổng khi in */
  sum?: string[];
  rowActions?: (r: Row, reload: () => void, site: ActiveSite) => React.ReactNode;
};

// ---------------- Tải dữ liệu ----------------
async function fetchAll<T extends Resource>(medplum: MedplumClient, type: T['resourceType'], params: Record<string, string | string[]>, max = 5000): Promise<T[]> {
  const out: T[] = [];
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) for (const x of Array.isArray(v) ? v : [v]) q.append(k, x);
  if (!q.has('_count')) q.set('_count', '500');
  for await (const page of medplum.searchResourcePages(type as never, q)) {
    out.push(...(page as unknown as T[]));
    if (out.length >= max) break;
  }
  return out;
}
async function byIds<T extends Resource>(medplum: MedplumClient, type: T['resourceType'], refs: (string | undefined)[]): Promise<Map<string, T>> {
  const ids = [...new Set(refs.filter((r): r is string => !!r && r.startsWith(`${type}/`)).map((r) => r.split('/')[1]))];
  const m = new Map<string, T>();
  for (let i = 0; i < ids.length; i += 100) {
    const list = await fetchAll<T>(medplum, type, { _id: ids.slice(i, i + 100).join(',') });
    list.forEach((x) => m.set(`${type}/${x.id}`, x));
  }
  return m;
}
const range = (_param: string, c: Pick<Ctx, 'from' | 'to'>): string[] => [`ge${c.from}T00:00:00+07:00`, `le${c.to}T23:59:59+07:00`];
const comp = (c: Ctx): string => `Organization/${c.site.organizationId}`;

const pName = (p?: Patient, fb = ''): string => p?.name?.[0]?.text || [p?.name?.[0]?.family, ...(p?.name?.[0]?.given || [])].filter(Boolean).join(' ') || fb;
const pGender = (p?: Patient): string => (p?.gender === 'male' ? 'Nam' : p?.gender === 'female' ? 'Nữ' : '');
const pCode = (p?: Patient): string => p?.identifier?.find((i) => i.system !== CCCD_SYSTEM && i.system !== BHYT_CARD_SYSTEM)?.value || (p?.id ? p.id.slice(0, 8).toUpperCase() : '');
const pAddr = (p?: Patient): string => p?.address?.[0]?.text || p?.address?.[0]?.line?.join(', ') || '';
const pPhone = (p?: Patient): string => p?.telecom?.find((t) => t.system === 'phone')?.value || '';
const encObj = (e?: Encounter): string => e?.type?.find((t) => t.coding?.some((c) => c.system === DOI_TUONG_SYSTEM))?.text || '';
const age = (p?: Patient, at = new Date()): string => {
  if (!p?.birthDate) return '';
  const y = at.getFullYear() - Number(p.birthDate.slice(0, 4));
  return String(y);
};
const patientCols: WsColumn<Row>[] = [
  { field: 'ma_bn', caption: 'Mã BN', width: 80 },
  { field: 'ten', caption: 'Họ và tên', width: 170 },
  { field: 'gioi', caption: 'Giới tính', width: 55 },
];

// ---------------- Định nghĩa báo cáo ----------------
const REPORTS: Record<string, Report> = {
  'luot-kham-bn': {
    title: 'Báo cáo & Thống kê bệnh nhân khám chữa bệnh',
    printTitle: 'THỐNG KÊ LƯỢT KHÁM BỆNH',
    optLabel: 'Chỉ bệnh nhân tái khám (≥ 2 lượt)',
    sum: ['so_luot'],
    columns: [
      ...patientCols,
      { field: 'nam_sinh', caption: 'N.Sinh', width: 55 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 260 },
      { field: 'dien_thoai', caption: 'Mobile', width: 95 },
      { field: 'so_luot', caption: 'Lượt khám (tái khám)', width: 110, align: 'right' },
      { field: 'lan_cuoi', caption: 'Lần khám cuối', width: 110 },
    ],
    load: async (c) => {
      const enc = await fetchAll<Encounter>(c.medplum, 'Encounter', { _compartment: comp(c), date: range('date', c) });
      const valid = enc.filter((e) => !['cancelled', 'entered-in-error'].includes(e.status));
      const g = new Map<string, Encounter[]>();
      valid.forEach((e) => e.subject?.reference && g.set(e.subject.reference, [...(g.get(e.subject.reference) || []), e]));
      const pats = await byIds<Patient>(c.medplum, 'Patient', [...g.keys()]);
      return [...g.entries()]
        .map(([ref, list]) => {
          const p = pats.get(ref);
          const last = list.map((e) => e.period?.start || '').sort().pop();
          return { _key: ref, ma_bn: pCode(p), ten: pName(p, list[0].subject?.display), gioi: pGender(p), nam_sinh: p?.birthDate?.slice(0, 4) || '', dia_chi: pAddr(p), dien_thoai: pPhone(p), so_luot: list.length, lan_cuoi: dmyhm(last) };
        })
        .filter((r) => !c.opt || r.so_luot >= 2)
        .sort((a, b) => b.so_luot - a.so_luot || a.ten.localeCompare(b.ten, 'vi'));
    },
  },
  'chuyen-tuyen': {
    title: 'Thống kê chuyển tuyến',
    printTitle: 'DANH SÁCH BỆNH NHÂN CHUYỂN TUYẾN',
    columns: [
      { field: 'noi_den', caption: 'Nơi chuyển đến', width: 150 },
      ...patientCols,
      { field: 'ngay_sinh', caption: 'Ngày sinh', width: 80 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 200 },
      { field: 'ma_the', caption: 'Mã thẻ BHYT', width: 125 },
      { field: 'doi_tuong', caption: 'Đối tượng', width: 70 },
      { field: 'ngay_vao', caption: 'Ngày vào', width: 110 },
      { field: 'chan_doan', caption: 'Chẩn đoán', width: 200 },
      { field: 'ly_do', caption: 'Lí do CV', width: 180 },
      { field: 'ngay_cv', caption: 'Ngày chuyển viện', width: 110 },
      { field: 'so_cv', caption: 'Số chuyển viện', width: 110 },
      { field: 'bac_si', caption: 'Bác sỹ điều trị', width: 140 },
      { field: 'phong', caption: 'Phòng điều trị', width: 120 },
      { field: 'tinh_trang', caption: 'Tình trạng CV', width: 90 },
    ],
    load: async (c) => {
      const srs = (await fetchAll<import('@medplum/fhirtypes').ServiceRequest>(c.medplum, 'ServiceRequest', { _compartment: comp(c), authored: range('authored', c) })).filter(
        (s) => s.category?.some((x) => x.text === 'referral') || s.identifier?.some((i) => i.system === CHUYEN_TUYEN_ID_SYSTEM)
      );
      const [pats, encs, covs] = await Promise.all([
        byIds<Patient>(c.medplum, 'Patient', srs.map((s) => s.subject.reference)),
        byIds<Encounter>(c.medplum, 'Encounter', srs.map((s) => s.encounter?.reference)),
        srs.length ? fetchAll<Coverage>(c.medplum, 'Coverage', { beneficiary: [...new Set(srs.map((s) => s.subject.reference).filter(Boolean))].slice(0, 100).join(',') }) : Promise.resolve([] as Coverage[]),
      ]);
      const card = new Map(covs.map((v) => [v.beneficiary?.reference, v.subscriberId || v.identifier?.[0]?.value || '']));
      return srs.map((s) => {
        const p = pats.get(s.subject.reference || '');
        const e = encs.get(s.encounter?.reference || '');
        return {
          _key: s.id as string,
          noi_den: s.performer?.[0]?.display || '',
          ma_bn: pCode(p),
          ten: pName(p, s.subject.display),
          gioi: pGender(p),
          ngay_sinh: p?.birthDate ? p.birthDate.split('-').reverse().join('/') : '',
          dia_chi: pAddr(p),
          ma_the: card.get(s.subject.reference) || '',
          doi_tuong: encObj(e),
          ngay_vao: dmyhm(e?.period?.start),
          chan_doan: e?.reasonCode?.map((r) => r.text || r.coding?.[0]?.display).filter(Boolean).join('; ') || '',
          ly_do: s.reasonCode?.[0]?.text || '',
          ngay_cv: dmyhm(s.authoredOn),
          so_cv: s.identifier?.find((i) => i.system === CHUYEN_TUYEN_ID_SYSTEM)?.value || '',
          bac_si: e?.participant?.[0]?.individual?.display || '',
          phong: e?.location?.[0]?.location?.display || '',
          tinh_trang: s.status === 'completed' ? 'Đã chuyển' : s.status === 'revoked' ? 'Hủy' : 'Đã cấp giấy',
        };
      });
    },
  },
  'gui-mau-xn': {
    title: 'XN | Thống kê gửi mẫu xét nghiệm',
    printTitle: 'DANH SÁCH GỬI MẪU XÉT NGHIỆM',
    optLabel: 'Chỉ mẫu đã gửi ngoài',
    sum: ['gia_pk', 'gia_gui'],
    columns: [
      { field: 'ngay_gui', caption: 'Ngày gửi', width: 110 },
      ...patientCols,
      { field: 'dien_thoai', caption: 'Số điện thoại', width: 95 },
      { field: 'ngay_sinh', caption: 'Ngày sinh', width: 80 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 180 },
      { field: 'dich_vu', caption: 'Tên dịch vụ', width: 200 },
      { field: 'gia_pk', caption: 'Giá PK', width: 85, align: 'right', render: (r) => money(r.gia_pk) },
      { field: 'noi_gui', caption: 'Nơi gửi', width: 130 },
      { field: 'gia_gui', caption: 'Giá gửi mẫu', width: 85, align: 'right', render: (r) => money(r.gia_gui) },
    ],
    load: async (c) => {
      const sps = await fetchAll<Specimen>(c.medplum, 'Specimen', { _compartment: comp(c), collected: range('collected', c) });
      const srMap = await byIds<import('@medplum/fhirtypes').ServiceRequest>(c.medplum, 'ServiceRequest', sps.map((s) => s.request?.[0]?.reference));
      const pats = await byIds<Patient>(c.medplum, 'Patient', sps.map((s) => s.subject?.reference));
      const encRefs = [...new Set([...srMap.values()].map((s) => s.encounter?.reference).filter((x): x is string => !!x))];
      const charges: ChargeItem[] = [];
      for (let i = 0; i < encRefs.length; i += 50) charges.push(...(await fetchAll<ChargeItem>(c.medplum, 'ChargeItem', { context: encRefs.slice(i, i + 50).join(',') })));
      const price = new Map<string, number>();
      charges.forEach((ch) => ch.supportingInformation?.forEach((r) => r.reference && price.set(r.reference, chargeAmountVnd(ch))));
      return sps
        .map((s) => {
          const sr = srMap.get(s.request?.[0]?.reference || '');
          const p = pats.get(s.subject?.reference || '');
          const ext = s.extension?.find((e) => e.url === GUI_MAU_EXT);
          return {
            _key: s.id as string,
            _specimen: s,
            ngay_gui: dmyhm(s.collection?.collectedDateTime),
            ma_bn: pCode(p),
            ten: pName(p, s.subject?.display),
            gioi: pGender(p),
            dien_thoai: pPhone(p),
            ngay_sinh: p?.birthDate ? p.birthDate.split('-').reverse().join('/') : '',
            dia_chi: pAddr(p),
            dich_vu: sr?.code?.text || sr?.code?.coding?.[0]?.display || s.type?.text || '',
            gia_pk: (sr && price.get(`ServiceRequest/${sr.id}`)) || 0,
            noi_gui: ext?.extension?.find((x) => x.url === 'noi-gui')?.valueString || '',
            gia_gui: ext?.extension?.find((x) => x.url === 'gia')?.valueDecimal || 0,
          };
        })
        .filter((r) => !c.opt || r.noi_gui);
    },
    rowActions: (r, reload) => <GuiMauButton row={r} onSaved={reload} />,
  },
  'hen-tiem-chung': {
    title: 'Thống kê danh sách hẹn tiêm chủng',
    printTitle: 'DANH SÁCH HẸN TIÊM CHỦNG',
    columns: [
      ...patientCols,
      { field: 'nam_sinh', caption: 'Năm sinh', width: 60 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 220 },
      { field: 'dien_thoai', caption: 'Điện thoại', width: 95 },
      { field: 'mui', caption: 'Mũi tiêm', width: 60 },
      { field: 'ngay_tiem', caption: 'Ngày tiêm', width: 85 },
      { field: 'ngay_hen', caption: 'Ngày hẹn', width: 85 },
      { field: 'dich_vu', caption: 'Dịch vụ tiêm ngừa', width: 200 },
      { field: 'da_tiem', caption: 'Đã tiêm mũi hẹn', width: 90, align: 'center' },
    ],
    load: async (c) => {
      const all = await fetchAll<import('@medplum/fhirtypes').Immunization>(c.medplum, 'Immunization', { _compartment: comp(c), _sort: '-date' });
      const due = all.filter((i) => i.status === 'completed' && (henMuiTiep(i) || '') >= c.from && (henMuiTiep(i) || '') <= c.to);
      const pats = await byIds<Patient>(c.medplum, 'Patient', due.map((i) => i.patient.reference));
      return due
        .map((i) => {
          const p = pats.get(i.patient.reference || '');
          const hen = henMuiTiep(i) as string;
          const done = all.some((x) => x.id !== i.id && x.patient.reference === i.patient.reference && x.vaccineCode?.text === i.vaccineCode?.text && (x.occurrenceDateTime || '') > (i.occurrenceDateTime || ''));
          return {
            _key: i.id as string,
            ma_bn: pCode(p),
            ten: pName(p, i.patient.display),
            gioi: pGender(p),
            nam_sinh: p?.birthDate?.slice(0, 4) || '',
            dia_chi: pAddr(p),
            dien_thoai: pPhone(p),
            mui: i.protocolApplied?.[0]?.doseNumberString || i.protocolApplied?.[0]?.doseNumberPositiveInt || '',
            ngay_tiem: dmy(i.occurrenceDateTime),
            ngay_hen: hen.split('-').reverse().join('/'),
            _hen: hen,
            dich_vu: i.vaccineCode?.text || '',
            da_tiem: done,
          };
        })
        .sort((a, b) => a._hen.localeCompare(b._hen));
    },
  },
  '7925': {
    title: '7925 Thông tư 14/2013 — KCB tại đơn vị',
    printTitle: 'BÁO CÁO SỐ LƯỢT KHÁM BỆNH (CV 7925 / TT 14/2013)',
    sum: ['nam_nay', 'nam_truoc'],
    columns: [
      { field: 'dia_diem', caption: 'Địa điểm', width: 260 },
      { field: 'nam_nay', caption: 'Tổng SKB hiện tại', width: 120, align: 'right' },
      { field: 'nam_truoc', caption: 'Tổng SKB năm trước', width: 120, align: 'right' },
      { field: 'so_sanh', caption: 'So sánh (%)', width: 100, align: 'right' },
    ],
    load: async (c) => {
      const shift = (d: string): string => `${Number(d.slice(0, 4)) - 1}${d.slice(4)}`;
      const [cur, last] = await Promise.all([
        fetchAll<Encounter>(c.medplum, 'Encounter', { _compartment: comp(c), date: range('date', c) }, 50000),
        fetchAll<Encounter>(c.medplum, 'Encounter', { _compartment: comp(c), date: range('date', { ...c, from: shift(c.from), to: shift(c.to) }) }, 50000),
      ]);
      const ok = (e: Encounter): boolean => !['cancelled', 'entered-in-error'].includes(e.status);
      const g = new Map<string, { a: number; b: number }>();
      const add = (list: Encounter[], k: 'a' | 'b'): void =>
        list.filter(ok).forEach((e) => {
          const loc = e.location?.[0]?.location?.display || 'Không rõ phòng';
          const v = g.get(loc) || { a: 0, b: 0 };
          v[k]++;
          g.set(loc, v);
        });
      add(cur, 'a');
      add(last, 'b');
      const pct = (a: number, b: number): string => (b ? `${((a / b) * 100).toFixed(1)}` : a ? '—' : '0');
      const rows: Row[] = [...g.entries()].sort((x, y) => y[1].a - x[1].a).map(([loc, v]) => ({ _key: loc, dia_diem: loc, nam_nay: v.a, nam_truoc: v.b, so_sanh: pct(v.a, v.b) }));
      const ta = rows.reduce((s, r) => s + Number(r.nam_nay), 0);
      const tb = rows.reduce((s, r) => s + Number(r.nam_truoc), 0);
      rows.unshift({ _key: '__tong', dia_diem: `KCB tại đơn vị — ${c.site.organizationRef.display || ''}`, nam_nay: ta, nam_truoc: tb, so_sanh: pct(ta, tb) });
      return rows;
    },
  },
  'so-pttt': {
    title: 'Sổ phẫu thuật - thủ thuật',
    printTitle: 'SỔ PHẪU THUẬT - THỦ THUẬT',
    columns: [
      { field: 'stt', caption: 'STT', width: 40, align: 'right' },
      ...patientCols,
      { field: 'tuoi', caption: 'Tuổi', width: 45, align: 'right' },
      { field: 'doi_tuong', caption: 'Đối tượng', width: 70 },
      { field: 'ngay_gio', caption: 'Ngày giờ PTTT', width: 115 },
      { field: 'chan_doan', caption: 'Chẩn đoán', width: 180 },
      { field: 'ten_pttt', caption: 'Tên PTTT', width: 200 },
      { field: 'phuong_phap', caption: 'Phương pháp', width: 150 },
      { field: 'ptv', caption: 'PTV chính', width: 130 },
      { field: 'phu', caption: 'Phụ / gây mê / dụng cụ', width: 180 },
      { field: 'ghi_chu', caption: 'Ghi chú', width: 160 },
    ],
    load: async (c) => {
      const procs = await fetchAll<import('@medplum/fhirtypes').Procedure>(c.medplum, 'Procedure', { _compartment: comp(c), category: `${PTTT_SYSTEM}|pttt`, date: range('date', c) });
      const [pats, encs] = await Promise.all([byIds<Patient>(c.medplum, 'Patient', procs.map((p) => p.subject.reference)), byIds<Encounter>(c.medplum, 'Encounter', procs.map((p) => p.encounter?.reference))]);
      return procs
        .filter((p) => p.status !== 'entered-in-error')
        .sort((a, b) => (a.performedPeriod?.start || '').localeCompare(b.performedPeriod?.start || ''))
        .map((pr, i) => {
          const p = pats.get(pr.subject.reference || '');
          const e = encs.get(pr.encounter?.reference || '');
          const role = (code: string): string[] => (pr.performer || []).filter((x) => x.function?.coding?.some((c2) => c2.code === code)).map((x) => x.actor.display || '');
          const notes = pr.note?.map((n) => n.text) || [];
          return {
            _key: pr.id as string,
            _proc: pr,
            _patient: p,
            _enc: e,
            stt: i + 1,
            ma_bn: pCode(p),
            ten: pName(p, pr.subject.display),
            gioi: pGender(p),
            tuoi: age(p, new Date(pr.performedPeriod?.start || Date.now())),
            doi_tuong: encObj(e),
            ngay_gio: dmyhm(pr.performedPeriod?.start),
            chan_doan: e?.reasonCode?.map((r) => r.text || r.coding?.[0]?.display).filter(Boolean).join('; ') || '',
            ten_pttt: pr.code?.text || '',
            phuong_phap: notes.find((n) => n?.startsWith('Phương pháp:'))?.slice(12).trim() || '',
            ptv: role('phau-thuat-vien').join(', '),
            phu: [...role('phu'), ...role('gay-me').map((x) => `GM: ${x}`), ...role('dung-cu').map((x) => `DC: ${x}`)].join(', '),
            ghi_chu: notes.filter((n) => !n?.startsWith('Phương pháp:')).join(' ').slice(0, 200),
          };
        });
    },
    rowActions: (r, _reload, site) => (
      <Group gap={2} wrap="nowrap">
        <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => camDoan(r, site, 'A4')}>
          Cam đoan A4
        </button>
        <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => camDoan(r, site, 'A5')}>
          A5
        </button>
      </Group>
    ),
  },
};

// ---------------- Gửi mẫu: nơi gửi + giá gửi mẫu (Specimen extension, Medplum) ----------------
function GuiMauButton(props: { row: Row; onSaved: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const s = props.row._specimen as Specimen;
  const save = async (): Promise<void> => {
    const noi = window.prompt('Nơi gửi mẫu (để trống = bỏ gửi ngoài)', String(props.row.noi_gui || ''));
    if (noi == null) return;
    let gia = 0;
    if (noi.trim()) {
      const g = window.prompt('Giá gửi mẫu (đồng)', String(props.row.gia_gui || ''));
      if (g == null) return;
      gia = Number(g.replace(/[^\d.]/g, ''));
      if (!Number.isFinite(gia) || gia < 0) {
        showNotification({ color: 'red', message: 'Giá gửi mẫu không hợp lệ' });
        return;
      }
    }
    try {
      const fresh = await medplum.readResource('Specimen', s.id as string);
      const ext = (fresh.extension || []).filter((e) => e.url !== GUI_MAU_EXT);
      if (noi.trim()) ext.push({ url: GUI_MAU_EXT, extension: [{ url: 'noi-gui', valueString: noi.trim() }, { url: 'gia', valueDecimal: gia }] });
      await medplum.updateResource<Specimen>({ ...fresh, extension: ext.length ? ext : undefined });
      showNotification({ color: 'teal', message: 'Đã lưu thông tin gửi mẫu' });
      props.onSaved();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  return (
    <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => void save()}>
      Gửi mẫu…
    </button>
  );
}

// ---------------- Giấy cam đoan PTTT (rptKB_CamDoanPTTT / A5) ----------------
function camDoan(r: Row, site: ActiveSite, size: 'A4' | 'A5'): void {
  const p = r._patient as Patient | undefined;
  const html = `<html><head><meta charset="utf-8"><title>Giấy cam đoan PTTT</title><style>@page{size:${size};margin:12mm}body{font:${size === 'A5' ? 12 : 14}px 'Times New Roman',serif;line-height:1.5}h3{text-align:center;margin:6px 0}.c{text-align:center}.r{text-align:right}td{vertical-align:top;padding:2px 6px}</style></head><body>
<table width="100%"><tr><td><b>${esc(site.organizationRef.display || '')}</b></td><td class="r">Mã BN: ${esc(r.ma_bn)}</td></tr></table>
<div class="c"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/><u>Độc lập - Tự do - Hạnh phúc</u></div>
<h3>GIẤY CAM ĐOAN CHẤP NHẬN PHẪU THUẬT, THỦ THUẬT VÀ GÂY MÊ HỒI SỨC</h3>
<p>Tôi tên là: ........................................................ Tuổi: ........ Giới: ........</p>
<p>Là người bệnh / người nhà (quan hệ: ................) của người bệnh: <b>${esc(r.ten)}</b> — Tuổi: ${esc(r.tuoi)} — Giới: ${esc(r.gioi)}</p>
<p>Địa chỉ: ${esc(p ? pAddr(p) : '')}</p>
<p>Chẩn đoán: ${esc(r.chan_doan)}</p>
<p>Sau khi được bác sĩ giải thích rõ về tình trạng bệnh, phương pháp <b>${esc(r.ten_pttt)}</b>${r.phuong_phap ? ` (${esc(r.phuong_phap)})` : ''}, các nguy cơ, tai biến có thể xảy ra trong và sau khi phẫu thuật / thủ thuật / gây mê hồi sức, tôi đồng ý và tự nguyện xin cam đoan chấp nhận thực hiện.</p>
<p>Tôi cam đoan tuân thủ hướng dẫn của nhân viên y tế và không khiếu nại nếu xảy ra tai biến ngoài ý muốn đã được giải thích.</p>
<table width="100%" style="margin-top:16px"><tr><td class="c" width="50%"><b>BÁC SĨ GIẢI THÍCH</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/><br/>${esc(r.ptv)}</td>
<td class="c">Ngày ...... tháng ...... năm ......<br/><b>NGƯỜI CAM ĐOAN</b><br/><i>(Ký, ghi rõ họ tên)</i></td></tr></table></body></html>`;
  window.dispatchEvent(new CustomEvent('vh-print-preview', { detail: { title: `Giấy cam đoan PTTT ${size} — ${String(r.ten)}`, html } }));
}

// ---------------- Trang ----------------
export function BaoCaoKbPage(): React.JSX.Element {
  const { kind = 'luot-kham-bn' } = useParams<{ kind: string }>();
  const rep = REPORTS[kind];
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const d0 = today();
  const [from, setFrom] = useState(`${d0.slice(0, 8)}01`);
  const [to, setTo] = useState(d0);
  const [opt, setOpt] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{ title: string; html: string }>();
  React.useEffect(() => {
    const h = (e: Event): void => setPreview((e as CustomEvent<{ title: string; html: string }>).detail);
    window.addEventListener('vh-print-preview', h);
    return () => window.removeEventListener('vh-print-preview', h);
  }, []);
  React.useEffect(() => setRows([]), [kind]);
  const load = async (): Promise<void> => {
    if (!site?.organizationId || !rep) return;
    if (from > to) {
      showNotification({ color: 'red', message: 'Từ ngày phải trước đến ngày' });
      return;
    }
    setBusy(true);
    try {
      setRows(await rep.load({ medplum, site, from, to, opt }));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const cols = useMemo(
    () => (rep ? [...rep.columns, ...(rep.rowActions && site ? [{ field: '_act', caption: '', width: 150, render: (r: Row) => rep.rowActions?.(r, () => void load(), site) }] : [])] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rep, site, from, to, opt]
  );
  if (!rep) return <Text>Không có báo cáo {kind}</Text>;
  const cellOf = (r: Row, c: WsColumn<Row>): string => {
    const v = r[c.field];
    if (typeof v === 'boolean') return v ? 'x' : '';
    return c.render && typeof v === 'number' && c.field !== 'stt' ? money(v) : String(v ?? '');
  };
  const printCols = rep.columns;
  const print = (): void => {
    const sums = rep.sum || [];
    const tr = rows
      .map((r) => `<tr>${printCols.map((c) => `<td class="${c.align === 'right' ? 'r' : c.align === 'center' ? 'c' : ''}">${esc(cellOf(r, c))}</td>`).join('')}</tr>`)
      .join('');
    const tot = sums.length
      ? `<tr>${printCols.map((c, i) => `<th class="r">${sums.includes(c.field) ? money(rows.filter((r) => r._key !== '__tong').reduce((a, r) => a + (Number(r[c.field]) || 0), 0)) : i === 0 ? 'Tổng' : ''}</th>`).join('')}</tr>`
      : '';
    setPreview({
      title: rep.printTitle,
      html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(rep.printTitle)}</title><style>@page{size:A4 landscape;margin:10mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}.c{text-align:center}.r{text-align:right}h3{text-align:center;margin:4px}</style></head><body><b>${esc(site?.organizationRef.display || '')}</b><h3>${esc(rep.printTitle)}</h3><div class="c"><i>Từ ngày ${from.split('-').reverse().join('/')} đến ngày ${to.split('-').reverse().join('/')}</i></div><table><tr>${printCols.map((c) => `<th>${esc(c.caption)}</th>`).join('')}</tr>${tr}${tot}</table><p style="text-align:right;margin-top:10px">Ngày ${new Date().getDate()} tháng ${new Date().getMonth() + 1} năm ${new Date().getFullYear()}<br/><b>NGƯỜI LẬP BẢNG</b></p></body></html>`,
    });
  };
  const excel = (): void => downloadCsv(`${kind}_${from}_${to}.csv`, toCsv(printCols.map((c) => c.caption), rows.map((r) => printCols.map((c) => cellOf(r, c)))));
  return (
    <WsGroup
      title={rep.title}
      right={
        <Group gap={4}>
          <span style={{ fontSize: 12 }}>{kind === 'hen-tiem-chung' ? 'Hẹn từ ngày' : 'Từ ngày'}</span>
          <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
          <span style={{ fontSize: 12 }}>Đến ngày</span>
          <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
          {rep.optLabel && (
            <label style={{ fontSize: 12 }}>
              <input type="checkbox" checked={opt} onChange={(e) => setOpt(e.target.checked)} /> {rep.optLabel}
            </label>
          )}
          <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>
            {busy ? 'Đang lấy…' : 'Lấy số liệu'}
          </button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={print}>
            In
          </button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={excel}>
            Excel
          </button>
        </Group>
      }
    >
      <Text size="xs" mb={4}>
        {rows.length} dòng{kind === 'luot-kham-bn' ? ` · ${rows.reduce((a, r) => a + Number(r.so_luot || 0), 0)} lượt khám` : ''}
      </Text>
      <WsGrid height="calc(100dvh - 170px)" rows={rows} rowKey={(r) => r._key} columns={cols} emptyText="Bấm Lấy số liệu" />
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title={preview?.title || ''} html={preview?.html || ''} fileName={preview?.title} />
    </WsGroup>
  );
}
