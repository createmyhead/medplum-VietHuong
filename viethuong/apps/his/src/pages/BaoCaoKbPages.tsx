/**
 * Báo cáo khám bệnh / CLS / PTTT như WinSoft (đợt 4c) — dữ liệu Medplum của cơ sở đang làm việc.
 *  /bao-cao/kb/luot-kham-bn    frmBaoCao_TKeLuotKhamBenh (pro_ViewCountPatientReceive) — số lượt khám (tái khám) từng BN
 *  /bao-cao/kb/chuyen-tuyen    frmRpt_DSChuyenVien (pro_DSTransfer) — danh sách chuyển viện
 *  /bao-cao/kb/gui-mau-xn      frmRpt_DSGuiMauXN + rptXN_DanhSachGuiMauXN (pro_DTListResultLabSend) — gửi mẫu XN, giá gửi mẫu
 *  /bao-cao/kb/hen-tiem-chung  frmKB_TKeDanhSachHenTiemChung — danh sách hẹn tiêm mũi tiếp theo
 *  /bao-cao/kb/7925            frmKB_BC_TK_KCB_7925_TT_142013 — số lượt KCB tại đơn vị, so cùng kỳ năm trước
 *  /bao-cao/kb/so-pttt         rptPTTT_BCSoPTTT — sổ phẫu thuật thủ thuật; in giấy cam đoan rptKB_CamDoanPTTT (A4) / A5
 *  Đợt 6b (lib/bc-medplum.ts): doanh-so-khoa (frmVP_DoanhSoKhoaPhong), doanh-thu-bs (frmVP_DoanhThuBSThucHien),
 *  doanh-thu-dv (frmVP_DoanhThuTheoDV), xn-doanh-thu (frmXN_BC_ThongKeDoanhThu), toa-bs (frmThongKeToaBS),
 *  duyet-toa-bs (frmThongKeDuyetToaBS)
 *  Đợt 7: dhst (frmTheoDoiDauHieuSinhTon) — sinh hiệu sáng / chiều từng BN theo ngày
 *  Đợt 8: bs-chi-dinh (frmVP_DoanhThuBSChiDinh, frmVP_DoanhThuBS_KhamBenh_ChiDinh), cp-phat-sinh (frmVP_BangKeTrongNgay),
 *  tam-ung (frmVP_BangKeHDTamUng — core phiếu thu tạm ứng / hoàn), hoa-don-ngay (frmVP_BangKeHDNgay — core hóa đơn)
 *  giay-to (DS giấy ra viện / hội chẩn / tử vong / thương tích… — lib/giay-to, in lại), so-nghi-bhxh (frmBC_KB_SoNghiHuongBHXH)
 *  Đợt 8e (lib/bc-icd.ts): benh-theo-icd, chi-phi-icd, bm03, bm06, tg-lam-viec
 * Nút In mở frmReportEditGeneral (xem & sửa trước khi in, Excel, gửi mail).
 */
import { Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Coverage, Encounter, Observation, Patient, Specimen } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { BHYT_CARD_SYSTEM } from '../lib/bhyt';
import { chargeAmountVnd } from '../lib/bhyt-share';
import { henMuiTiep } from '../lib/immunization';
import { tongHopTiem } from '../lib/tiem-chung';
import type { Immunization } from '@medplum/fhirtypes';
import { CHUYEN_TUYEN_ID_SYSTEM } from '../lib/lien-thong';
import { PTTT_SYSTEM } from '../lib/pttt';
import { VLTL_SYSTEM } from '../lib/vltl';
import { formatThongSo, mayOf, performerBy, thongSoOf, YV_TH_TAG } from '../lib/yhct-vltl';
import { tongHopDhst } from '../lib/vitals';
import { aggregateBenhTheoIcd, aggregateBm03, aggregateBm06, aggregateChiPhiIcd, aggregateTgLamViec, loadEncDx } from '../lib/bc-icd';
import { claimsByMaLk, claimStatusOf, isBhytEncounter, maLkFromEncounter } from '../lib/bhyt-claim';
import { CCCD_SYSTEM, DOI_TUONG_SYSTEM, type ActiveSite } from '../lib/site';
import { PrintPreviewEditModal } from './HeThongPages';
import { listInvoices, listReceipts } from '../lib/vien-phi';
import { thongKeGoi } from '../lib/vp-goi';
import { aggregateBm04, aggregateBm05, dsTntt } from '../lib/bc-skss';
import { dmList } from '../lib/dm-chung';
import { TNTT_SYSTEM } from '../lib/tntt';
import type { Condition } from '@medplum/fhirtypes';
import { GIAY_TO_BY, listGiayTo, type GiayTo } from '../lib/giay-to';
import { NGHI_BHXH_SYSTEM } from '../lib/lien-thong';
import { printGiayTo } from '../components/GiayToModal';
import type { Composition } from '@medplum/fhirtypes';
import { gcnDs } from '../lib/giay-9k';
import { GIOI_THIEU_EXT } from '../lib/chiet-khau';
import {
  aggregateBacSi,
  aggregateBacSiChiDinh,
  aggregateDichVu, aggregateKeToanNgay,
  aggregateDuyetToa,
  aggregateKhoaPhong,
  aggregatePhatSinhNgay,
  aggregateToaBs,
  byIds,
  fetchAll,
  loadChargeLines,
  loadToaLines,
} from '../lib/bc-medplum';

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
/** Sổ khám thai / đẻ / phá thai: cột = thông tin người bệnh + các trường của phiếu cùng loại (lib/giay-to). */
function soSan(loai: string, title: string, printTitle: string): Report {
  const def = GIAY_TO_BY.get(loai);
  const fields = def?.fields || [];
  return {
    title,
    printTitle,
    columns: [
      { field: 'stt', caption: 'STT', width: 40, align: 'right' },
      { field: 'ngay', caption: fields[0]?.c || 'Ngày', width: 110 },
      { field: 'ten', caption: 'Họ và tên', width: 170 },
      { field: 'tuoi', caption: 'Tuổi', width: 45, align: 'right' },
      { field: 'the', caption: 'Thẻ BHYT', width: 130 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 200 },
      ...fields.slice(1).map((f) => ({ field: `f_${f.k}`, caption: f.c, width: f.t === 'area' ? 200 : f.t === 'number' ? 70 : 110, align: f.t === 'number' ? ('right' as const) : undefined })),
      { field: 'nguoi_lap', caption: def?.ky[0] || 'Người lập', width: 140 },
    ],
    load: async (c) => {
      const list = (await listGiayTo(c.medplum, c.site, { loai, from: c.from, to: c.to })).sort((a, b) => String(a.data[fields[0]?.k] || a.date).localeCompare(String(b.data[fields[0]?.k] || b.date)));
      const refs = [...new Set(list.map((g) => g.patient).filter((x): x is string => !!x))];
      const [pats, covs] = await Promise.all([
        byIds<Patient>(c.medplum, 'Patient', refs),
        refs.length ? fetchAll<Coverage>(c.medplum, 'Coverage', { beneficiary: refs.slice(0, 100).join(',') }) : Promise.resolve([] as Coverage[]),
      ]);
      const the = new Map(covs.map((v) => [v.beneficiary?.reference || '', v.subscriberId || v.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value || '']));
      return list.map((g, i) => {
        const p = pats.get(g.patient || '');
        const at = g.data[fields[0]?.k] ? new Date(g.data[fields[0].k]) : new Date();
        return {
          _key: g.id || String(i),
          _g: g,
          stt: i + 1,
          ngay: g.data[fields[0]?.k] ? dmyhm(new Date(g.data[fields[0].k]).toISOString()) : dmyhm(g.date),
          ten: pName(p, g.patientName || ''),
          tuoi: age(p, at),
          the: the.get(g.patient || '') || '',
          dia_chi: pAddr(p),
          ...Object.fromEntries(fields.slice(1).map((f) => [`f_${f.k}`, f.t === 'date' && g.data[f.k] ? dmy(`${g.data[f.k]}T12:00:00`) : f.t === 'datetime' && g.data[f.k] ? dmyhm(new Date(g.data[f.k]).toISOString()) : g.data[f.k] || ''])),
          nguoi_lap: g.author || '',
        };
      });
    },
    rowActions: (r, _reload, site) => <GiayToPrintButton g={r._g as GiayTo} site={site} />,
  };
}

/** Encounter có biên bản tử vong (để đếm tử vong TNTT). */
async function encTuVong(c: Ctx): Promise<Set<string>> {
  const tv = await listGiayTo(c.medplum, c.site, { loai: 'tu-vong' });
  return new Set(tv.map((g) => g.encounter).filter((x): x is string => !!x));
}
const loadTntt = (c: Ctx): Promise<Condition[]> =>
  fetchAll<Condition>(c.medplum, 'Condition', { _compartment: comp(c), category: `${TNTT_SYSTEM}|tntt`, 'onset-date': range('onset-date', c) });

/** frmBaoCao_ThongKeBenhNhan — mỗi lượt khám một dòng: BN, phòng, người giới thiệu, tiền khám / giảm, tự đến hay tái khám. */
async function thongKeBenhNhan(c: Ctx): Promise<Row[]> {
  const enc = (await fetchAll<Encounter>(c.medplum, 'Encounter', { _compartment: comp(c), date: range('date', c) })).filter((e) => !['entered-in-error'].includes(e.status));
  const refs = [...new Set(enc.map((e) => e.subject?.reference).filter((x): x is string => !!x))];
  const [pats, charges, truoc] = await Promise.all([
    byIds<Patient>(c.medplum, 'Patient', refs),
    fetchAll<ChargeItem>(c.medplum, 'ChargeItem', { _compartment: comp(c), occurrence: range('occurrence', c) }, 20000),
    // lượt khám trước kỳ (365 ngày) để nhận biết tái khám
    refs.length ? fetchAll<Encounter>(c.medplum, 'Encounter', { _compartment: comp(c), subject: refs.slice(0, 200).join(','), date: `lt${c.from}T00:00:00+07:00`, _elements: 'subject' }, 5000).catch(() => [] as Encounter[]) : Promise.resolve([] as Encounter[]),
  ]);
  const coTruoc = new Set(truoc.map((e) => e.subject?.reference));
  const kham = new Map<string, ChargeItem>();
  for (const ch of charges) {
    const ref = ch.context?.reference || '';
    const ten = (ch.code?.text || ch.code?.coding?.[0]?.display || '').toLowerCase();
    if (ref && !kham.has(ref) && ch.status !== 'entered-in-error' && /khám/.test(ten)) kham.set(ref, ch);
  }
  const daGap = new Set<string>();
  return enc
    .sort((a, b) => (a.period?.start || '').localeCompare(b.period?.start || ''))
    .map((e) => {
      const ref = e.subject?.reference || '';
      const p = pats.get(ref);
      const ch = kham.get(`Encounter/${e.id}`);
      const gia = ch ? chargeAmountVnd(ch) : 0;
      const goc = ch?.priceOverride?.value != null && ch.quantity?.value ? ch.priceOverride.value * ch.quantity.value : gia;
      const loai = e.basedOn?.length ? 'Hẹn tái khám' : coTruoc.has(ref) || daGap.has(ref) ? 'Tái khám' : 'Tự đến';
      daGap.add(ref);
      const ngay = e.period?.start ? new Date(new Date(e.period.start).getTime() + 7 * 3600000).toISOString().slice(0, 10) : '';
      return {
        _key: e.id as string,
        _ngay: ngay,
        ma_bn: pCode(p),
        ten: pName(p, e.subject?.display),
        gioi: pGender(p),
        ngay_sinh: p?.birthDate ? p.birthDate.split('-').reverse().join('/') : '',
        tuoi: age(p, e.period?.start ? new Date(e.period.start) : new Date()),
        ngay_kham: dmyhm(e.period?.start),
        phong: e.location?.[0]?.location?.display || '',
        nguoi_gt: e.extension?.find((x) => x.url === GIOI_THIEU_EXT)?.valueCoding?.display || '',
        dich_vu: ch?.code?.text || ch?.code?.coding?.[0]?.display || e.serviceType?.text || '',
        don_gia: goc,
        giam: Math.max(0, goc - gia),
        tinh_trang: e.status === 'cancelled' ? 'Hủy' : e.status === 'finished' ? 'Đã khám' : e.status === 'in-progress' ? 'Đang khám' : 'Chờ khám',
        ly_do: e.reasonCode?.map((r) => r.text || r.coding?.[0]?.display).filter(Boolean).join('; ') || '',
        loai_den: loai,
        dien_thoai: pPhone(p),
        dia_chi: pAddr(p),
        doi_tuong: isBhytEncounter(e) ? 'BHYT' : encObj(e) || 'Dịch vụ',
      };
    })
    .filter((r) => !c.opt || r.loai_den !== 'Tự đến');
}

const REPORTS: Record<string, Report> = {
  'so-kham-thai': soSan('kham-thai', 'Sổ khám thai', 'SỔ KHÁM THAI'),
  'so-de': soSan('de', 'Sổ đẻ', 'SỔ ĐẺ'),
  'so-pha-thai': soSan('pha-thai', 'Sổ phá thai', 'SỔ PHÁ THAI'),
  bm05: {
    title: 'BM05 — Chăm sóc sức khỏe sinh sản',
    printTitle: 'BÁO CÁO HOẠT ĐỘNG CHĂM SÓC SỨC KHỎE SINH SẢN (BM05)',
    columns: [
      { field: 'muc', caption: 'Mục', width: 60 },
      { field: 'chi_tieu', caption: 'Chỉ tiêu', width: 340 },
      { field: 'so_luong', caption: 'Số lượng', width: 90, align: 'right' },
      { field: 'nguon', caption: 'Nguồn số liệu', width: 260 },
    ],
    load: async (c) => {
      const [tpl, lines, gt] = await Promise.all([
        dmList(c.site.cskcbCode || '', 'bm05-yttn').then((r) => r.rows.filter((x) => !x.an)).catch(() => []),
        loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, true),
        Promise.all(['kham-thai', 'de', 'pha-thai'].map((loai) => listGiayTo(c.medplum, c.site, { loai, from: c.from, to: c.to }))).then((x) => x.flat()),
      ]);
      return aggregateBm05(tpl, lines, gt);
    },
  },
  bm04: {
    title: 'BM04 — Tai nạn thương tích',
    printTitle: 'BÁO CÁO TAI NẠN THƯƠNG TÍCH (BM04)',
    sum: ['so_mac', 'tu_vong'],
    columns: [
      { field: 'ten', caption: 'Tên tai nạn thương tích', width: 260 },
      { field: 'so_mac', caption: 'Số lượng mắc', width: 100, align: 'right' },
      { field: 'tu_vong', caption: 'Số lượng tử vong', width: 110, align: 'right' },
    ],
    load: async (c) => {
      const [conds, tv] = await Promise.all([loadTntt(c), encTuVong(c)]);
      return aggregateBm04(conds, tv);
    },
  },
  'ds-tntt': {
    title: 'Danh sách tai nạn thương tích',
    printTitle: 'DANH SÁCH NGƯỜI BỆNH TAI NẠN THƯƠNG TÍCH',
    columns: [
      { field: 'ngay', caption: 'Ngày', width: 110 },
      ...patientCols,
      { field: 'tuoi', caption: 'Tuổi', width: 45, align: 'right' },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 200 },
      { field: 'loai', caption: 'Loại TNTT', width: 120 },
      { field: 'mo_ta', caption: 'Mô tả', width: 220 },
      { field: 'tu_vong', caption: 'Tử vong', width: 60 },
    ],
    load: async (c) => {
      const [conds, tv] = await Promise.all([loadTntt(c), encTuVong(c)]);
      const rows = dsTntt(conds, tv);
      const pats = await byIds<Patient>(c.medplum, 'Patient', rows.map((r) => r.patient));
      return rows.map((r) => {
        const p = pats.get(r.patient);
        return { ...r, ngay: dmyhm(r.ngay), ma_bn: pCode(p), ten: pName(p, r.patient), gioi: pGender(p), tuoi: age(p), dia_chi: pAddr(p) };
      });
    },
  },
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
  'thong-ke-bn': {
    title: 'Báo cáo & Thống kê bệnh nhân khám chữa bệnh — chi tiết bệnh nhân',
    printTitle: 'THỐNG KÊ BỆNH NHÂN KHÁM BỆNH',
    optLabel: 'Chỉ bệnh nhân tái khám',
    columns: [
      ...patientCols,
      { field: 'ngay_sinh', caption: 'Ngày sinh', width: 80 },
      { field: 'tuoi', caption: 'Tuổi', width: 40, align: 'right' },
      { field: 'ngay_kham', caption: 'Ngày khám', width: 110 },
      { field: 'phong', caption: 'P.Khám', width: 120 },
      { field: 'nguoi_gt', caption: 'Người GT', width: 110 },
      { field: 'dich_vu', caption: 'Dịch vụ', width: 150 },
      { field: 'don_gia', caption: 'Đơn giá', width: 80, align: 'right' },
      { field: 'giam', caption: 'Giảm giá', width: 70, align: 'right' },
      { field: 'tinh_trang', caption: 'Tình trạng', width: 80 },
      { field: 'ly_do', caption: 'Lý do', width: 150 },
      { field: 'loai_den', caption: 'Tự đến - tái khám', width: 90 },
      { field: 'dien_thoai', caption: 'Số ĐT', width: 95 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 200 },
      { field: 'doi_tuong', caption: 'Đối tượng', width: 70 },
    ],
    sum: ['don_gia', 'giam'],
    load: (c) => thongKeBenhNhan(c),
  },
  'thong-ke-bn-tong-hop': {
    title: 'Báo cáo & Thống kê bệnh nhân khám chữa bệnh — tổng hợp',
    printTitle: 'TỔNG HỢP SỐ BỆNH THEO PHÒNG KHÁM',
    optLabel: 'Tổng hợp theo phòng khám (không tách ngày)',
    columns: [
      { field: 'phong', caption: 'Phòng khám', width: 200 },
      { field: 'ngay', caption: 'Ngày', width: 90 },
      { field: 'so_benh', caption: 'Số bệnh', width: 70, align: 'right' },
      { field: 'tai_kham', caption: 'Tái khám', width: 70, align: 'right' },
      { field: 'bhyt', caption: 'BHYT', width: 60, align: 'right' },
    ],
    sum: ['so_benh', 'tai_kham', 'bhyt'],
    load: async (c) => {
      const rows = await thongKeBenhNhan({ ...c, opt: false });
      const g = new Map<string, Row>();
      for (const r of rows) {
        const k = c.opt ? String(r.phong) : `${r.phong}|${r._ngay}`;
        const x = g.get(k) || { _key: k, phong: r.phong || '(chưa gán phòng)', ngay: c.opt ? '' : dmy(`${r._ngay}T12:00:00`), _ngay: r._ngay, so_benh: 0, tai_kham: 0, bhyt: 0 };
        x.so_benh = Number(x.so_benh) + 1;
        if (r.loai_den !== 'Tự đến') x.tai_kham = Number(x.tai_kham) + 1;
        if (r.doi_tuong === 'BHYT') x.bhyt = Number(x.bhyt) + 1;
        g.set(k, x);
      }
      return [...g.values()].sort((a, b) => String(a.phong).localeCompare(String(b.phong), 'vi') || String(a._ngay).localeCompare(String(b._ngay)));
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
      // Giấy chuyển tuyến lập tại /giay-to/chuyen-tuyen (core); lượt đã có giấy core thì bỏ dòng ServiceRequest trùng
      const core = c.site.cskcbCode ? (await gcnDs(c.site.cskcbCode, 'chuyen-tuyen', c.from, c.to).catch(() => ({ rows: [] }))).rows : [];
      const coreEnc = new Set(core.map((g) => g.encounter_ref));
      const [cPats, cEncs] = await Promise.all([byIds<Patient>(c.medplum, 'Patient', core.map((g) => g.patient_ref || undefined)), byIds<Encounter>(c.medplum, 'Encounter', core.map((g) => g.encounter_ref))]);
      const coreRows: Row[] = core.map((g) => {
        const p = cPats.get(g.patient_ref || '');
        const e = cEncs.get(g.encounter_ref);
        return {
          _key: `gcn-${g.id}`,
          noi_den: `${g.data.noiDen || ''} ${g.data.tenNoiDen || ''}`.trim(),
          ma_bn: pCode(p),
          ten: pName(p, g.ho_ten),
          gioi: pGender(p),
          ngay_sinh: p?.birthDate ? p.birthDate.split('-').reverse().join('/') : '',
          dia_chi: pAddr(p),
          ma_the: String(g.data.theBhyt || card.get(g.patient_ref || '') || ''),
          doi_tuong: encObj(e),
          ngay_vao: dmyhm(e?.period?.start),
          chan_doan: `${g.data.icd ? `${g.data.icd} - ` : ''}${g.data.chanDoan || ''}`,
          ly_do: g.data.lyDo === 'theo-yeu-cau' ? 'Theo yêu cầu người bệnh' : 'Đủ điều kiện chuyển tuyến',
          ngay_cv: dmyhm(g.data.ngayGio ? new Date(`${g.data.ngayGio}:00+07:00`).toISOString() : undefined),
          so_cv: g.so,
          bac_si: String(g.data.bacSi || e?.participant?.[0]?.individual?.display || ''),
          phong: e?.location?.[0]?.location?.display || '',
          tinh_trang: g.gui_cong ? 'Đã gửi cổng' : 'Đã cấp giấy',
        };
      });
      return [...coreRows, ...srs.filter((s) => !coreEnc.has(s.encounter?.reference || '')).map((s) => {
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
      })];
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
  'tiem-chung': {
    title: 'Tổng hợp tiêm chủng (BM04 YTTN)',
    printTitle: 'DANH SÁCH NGƯỜI ĐƯỢC TIÊM CHỦNG',
    optLabel: 'Chỉ mũi có phản ứng sau tiêm',
    columns: [
      ...patientCols,
      { field: 'ngay_sinh', caption: 'Ngày sinh', width: 85 },
      { field: 'tinh', caption: 'Tỉnh', width: 100 },
      { field: 'huyen', caption: 'Quận / huyện', width: 100 },
      { field: 'xa', caption: 'Phường / xã', width: 100 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 200 },
      { field: 'ngay_tiem', caption: 'Ngày tiêm', width: 85 },
      { field: 'vaccine', caption: 'Loại vaccine', width: 180 },
      { field: 'mui', caption: 'Mũi thứ', width: 55, align: 'center' },
      { field: 'lo', caption: 'Số lô', width: 90 },
      { field: 'phan_ung', caption: 'Phản ứng sau tiêm', width: 160 },
      { field: 'ghi_chu', caption: 'Ghi chú', width: 180 },
    ],
    load: async (c) => {
      const imms = (await fetchAll<Immunization>(c.medplum, 'Immunization', { _compartment: comp(c), date: range('date', c), _sort: 'date' })).filter((i) => i.status === 'completed' && (!c.opt || i.reaction?.length));
      const pats = await byIds<Patient>(c.medplum, 'Patient', imms.map((i) => i.patient.reference));
      return imms.map((i) => {
        const p = pats.get(i.patient.reference || '');
        const a = p?.address?.[0];
        return {
          _key: i.id as string,
          ma_bn: pCode(p),
          ten: pName(p, i.patient.display),
          gioi: pGender(p),
          ngay_sinh: p?.birthDate ? p.birthDate.split('-').reverse().join('/') : '',
          tinh: a?.state || '',
          huyen: a?.district || '',
          xa: a?.city || '',
          dia_chi: pAddr(p),
          ngay_tiem: dmy(i.occurrenceDateTime),
          vaccine: i.vaccineCode?.text || '',
          mui: i.protocolApplied?.[0]?.doseNumberString || i.protocolApplied?.[0]?.doseNumberPositiveInt || '',
          lo: i.lotNumber || '',
          phan_ung: (i.reaction || []).map((r) => r.detail?.display).filter(Boolean).join('; '),
          ghi_chu: (i.note || []).map((n) => n.text).join('; '),
        };
      });
    },
  },
  'tiem-vaccin': {
    title: 'Báo cáo tiêm vaccin theo nhóm tuổi',
    printTitle: 'BÁO CÁO TÌNH HÌNH TIÊM VACCIN',
    sum: ['duoi_1', 'tu_1_5', 'tu_6', 'tong', 'phan_ung'],
    columns: [
      { field: 'vaccine', caption: 'Tên vaccin', width: 220 },
      { field: 'mui', caption: 'Mũi tiêm', width: 60, align: 'center' },
      { field: 'duoi_1', caption: 'Trẻ < 1 tuổi', width: 80, align: 'right' },
      { field: 'tu_1_5', caption: 'Trẻ 1–5 tuổi', width: 80, align: 'right' },
      { field: 'tu_6', caption: 'Từ 6 tuổi / người lớn', width: 110, align: 'right' },
      { field: 'tong', caption: 'Tổng', width: 60, align: 'right' },
      { field: 'phan_ung', caption: 'Phản ứng sau tiêm', width: 100, align: 'right' },
    ],
    load: async (c) => {
      const imms = await fetchAll<Immunization>(c.medplum, 'Immunization', { _compartment: comp(c), date: range('date', c) });
      const pats = await byIds<Patient>(c.medplum, 'Patient', imms.map((i) => i.patient.reference));
      return tongHopTiem(imms, pats);
    },
  },
  'khuyen-mai': {
    title: 'Thống kê danh sách khuyến mãi',
    printTitle: 'THỐNG KÊ DANH SÁCH KHUYẾN MÃI',
    optLabel: 'Gồm phiếu đã hủy',
    sum: ['tien_giam', 'thuc_thu'],
    columns: [
      ...patientCols,
      { field: 'nam_sinh', caption: 'Năm sinh', width: 60 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 200 },
      { field: 'ngay_kham', caption: 'Ngày vào khám', width: 95 },
      { field: 'doi_tuong', caption: 'Đối tượng', width: 90 },
      { field: 'ma_ct', caption: 'Mã ưu đãi', width: 80 },
      { field: 'ten_ct', caption: 'Ch/Tr ưu đãi', width: 180 },
      { field: 'so_phieu', caption: 'Số phiếu', width: 95 },
      { field: 'tien_giam', caption: 'Tiền giảm', width: 90, align: 'right' },
      { field: 'thuc_thu', caption: 'Thực thu', width: 90, align: 'right' },
      { field: 'nguoi_thu', caption: 'User thu', width: 130 },
      { field: 'trang_thai', caption: 'Trạng thái', width: 70 },
    ],
    load: async (c) => {
      const rc = (await listReceipts(c.site.cskcbCode || '', { from: c.from, to: c.to, bookType: 'thu' })).filter((r) => r.promotion_code && (c.opt || r.status === 'posted'));
      const [pats, encs] = await Promise.all([
        byIds<Patient>(c.medplum, 'Patient', rc.map((r) => r.patient_ref || undefined)),
        byIds<Encounter>(c.medplum, 'Encounter', rc.map((r) => (r.encounter_id ? `Encounter/${r.encounter_id}` : undefined))),
      ]);
      return rc.map((r) => {
        const p = pats.get(r.patient_ref || '');
        const e = encs.get(`Encounter/${r.encounter_id}`);
        return {
          _key: r.id,
          ma_bn: pCode(p),
          ten: pName(p, r.patient_display || ''),
          gioi: pGender(p),
          nam_sinh: p?.birthDate?.slice(0, 4) || '',
          dia_chi: pAddr(p),
          ngay_kham: dmy(e?.period?.start || r.posted_at),
          doi_tuong: encObj(e),
          ma_ct: r.promotion_code,
          ten_ct: r.promotion_name || '',
          so_phieu: r.doc_number,
          tien_giam: Number(r.discount_amount) || 0,
          thuc_thu: Number(r.amount) || 0,
          nguoi_thu: (r.created_by || '').replace(/^Practitioner\//, ''),
          trang_thai: r.status === 'cancelled' ? 'Đã hủy' : '',
        };
      });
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
  'bhyt-te': {
    title: 'Mẫu TE — KCB BHYT trẻ em dưới 6 tuổi',
    printTitle: 'BÁO CÁO KHÁM CHỮA BỆNH BHYT TRẺ EM DƯỚI 6 TUỔI (THẺ TE)',
    sum: ['tong_cp', 'bhyt_tt'],
    columns: [
      { field: 'stt', caption: 'STT', width: 40, align: 'right' },
      ...patientCols,
      { field: 'ngay_sinh', caption: 'Ngày sinh', width: 80 },
      { field: 'thang_tuoi', caption: 'Tháng tuổi', width: 60, align: 'right' },
      { field: 'the', caption: 'Mã thẻ', width: 130 },
      { field: 'ngay_kham', caption: 'Ngày khám', width: 110 },
      { field: 'chan_doan', caption: 'Chẩn đoán', width: 200 },
      { field: 'tong_cp', caption: 'Tổng chi phí', width: 90, align: 'right' },
      { field: 'bhyt_tt', caption: 'BHYT thanh toán', width: 90, align: 'right' },
      { field: 'trang_thai', caption: 'BV01', width: 80 },
    ],
    load: async (c) => {
      const encs = (await fetchAll<Encounter>(c.medplum, 'Encounter', { _compartment: comp(c), type: `${DOI_TUONG_SYSTEM}|1`, date: range('date', c) }, 5000)).filter((e) => e.status !== 'cancelled' && e.status !== 'entered-in-error');
      const refs = [...new Set(encs.map((e) => e.subject?.reference).filter((x): x is string => !!x))];
      const covs: Coverage[] = [];
      for (let i = 0; i < refs.length; i += 80) covs.push(...(await fetchAll<Coverage>(c.medplum, 'Coverage', { beneficiary: refs.slice(i, i + 80).join(',') })));
      const theOf = new Map(covs.map((v) => [v.beneficiary?.reference || '', v.subscriberId || v.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value || '']));
      const pats = await byIds<Patient>(c.medplum, 'Patient', refs);
      const te = encs.filter((e) => {
        const p = pats.get(e.subject?.reference || '');
        const the = theOf.get(e.subject?.reference || '') || p?.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value || '';
        return /^TE/i.test(the);
      });
      const encRefs = te.map((e) => `Encounter/${e.id}`);
      const charges: ChargeItem[] = [];
      for (let i = 0; i < encRefs.length; i += 40) charges.push(...(await fetchAll<ChargeItem>(c.medplum, 'ChargeItem', { _compartment: comp(c), context: encRefs.slice(i, i + 40).join(',') }, 5000)));
      const cp = new Map<string, number>();
      for (const ch of charges) if (ch.status !== 'entered-in-error') cp.set(ch.context?.reference || '', (cp.get(ch.context?.reference || '') || 0) + chargeAmountVnd(ch));
      const claims = await claimsByMaLk(c.medplum, c.site);
      return te
        .sort((a, b) => (a.period?.start || '').localeCompare(b.period?.start || ''))
        .map((e, i) => {
          const p = pats.get(e.subject?.reference || '');
          const cl = claims.get(maLkFromEncounter(e));
          let bhtt = 0;
          try {
            bhtt = Number(JSON.parse(cl?.extension?.find((x) => x.url.endsWith('/bhyt-split'))?.valueString || '{}').t_bhtt) || 0;
          } catch {
            bhtt = 0;
          }
          const bd = p?.birthDate ? Date.parse(`${p.birthDate.slice(0, 10)}T00:00:00Z`) : NaN;
          const at = Date.parse(e.period?.start || '') || Date.now();
          return {
            _key: e.id as string,
            stt: i + 1,
            ma_bn: pCode(p),
            ten: pName(p, e.subject?.display),
            gioi: pGender(p),
            ngay_sinh: p?.birthDate ? dmy(`${p.birthDate.slice(0, 10)}T12:00:00`) : '',
            thang_tuoi: Number.isFinite(bd) ? Math.floor((at - bd) / (30.4375 * 86400000)) : '',
            the: theOf.get(e.subject?.reference || '') || p?.identifier?.find((x) => x.system === BHYT_CARD_SYSTEM)?.value || '',
            ngay_kham: dmyhm(e.period?.start),
            chan_doan: e.reasonCode?.map((r) => r.text || r.coding?.[0]?.display).filter(Boolean).join('; ') || '',
            tong_cp: Math.round(cp.get(`Encounter/${e.id}`) || 0),
            bhyt_tt: Math.round(bhtt),
            trang_thai: cl ? ({ ready: 'Đã lưu', submitted: 'Đã gửi', draft: 'Nháp', 'validation-error': 'Lỗi', rejected: 'Từ chối' } as Record<string, string>)[claimStatusOf(cl)] || '' : 'Chưa lưu',
          };
        });
    },
  },
  'yhct-vltl-ds': {
    title: 'DS người bệnh đã thực hiện YHCT - VLTL',
    printTitle: 'DANH SÁCH NGƯỜI BỆNH ĐÃ THỰC HIỆN YHCT - VLTL/PHCN',
    optLabel: 'Gồm buổi đã hủy',
    columns: [
      { field: 'stt', caption: 'STT', width: 40, align: 'right' },
      ...patientCols,
      { field: 'doi_tuong', caption: 'Đối tượng', width: 70 },
      { field: 'loai', caption: 'Loại', width: 60 },
      { field: 'dich_vu', caption: 'Dịch vụ kỹ thuật', width: 200 },
      { field: 'bat_dau', caption: 'Bắt đầu', width: 110 },
      { field: 'ket_thuc', caption: 'Kết thúc', width: 110 },
      { field: 'bs_cd', caption: 'BS chỉ định', width: 120 },
      { field: 'bs_th', caption: 'BS thực hiện', width: 120 },
      { field: 'ktv', caption: 'KTV', width: 120 },
      { field: 'may', caption: 'Máy', width: 100 },
      { field: 'phong', caption: 'Phòng TH', width: 100 },
      { field: 'thong_so', caption: 'Thông số / ghi chú', width: 220 },
      { field: 'trang_thai', caption: 'Trạng thái', width: 70 },
    ],
    load: async (c) => {
      const procs = (await fetchAll<import('@medplum/fhirtypes').Procedure>(c.medplum, 'Procedure', { _compartment: comp(c), _tag: `${VLTL_SYSTEM}|${YV_TH_TAG}`, date: range('date', c) })).filter((p) => c.opt || p.status === 'completed');
      const [pats, encs] = await Promise.all([byIds<Patient>(c.medplum, 'Patient', procs.map((p) => p.subject.reference)), byIds<Encounter>(c.medplum, 'Encounter', procs.map((p) => p.encounter?.reference))]);
      return procs
        .sort((a, b) => (a.performedPeriod?.start || '').localeCompare(b.performedPeriod?.start || ''))
        .map((pr, i) => {
          const p = pats.get(pr.subject.reference || '');
          return {
            _key: pr.id as string,
            stt: i + 1,
            ma_bn: pCode(p),
            ten: pName(p, pr.subject.display),
            gioi: pGender(p),
            doi_tuong: encObj(encs.get(pr.encounter?.reference || '')),
            loai: pr.category?.coding?.[0]?.code === 'yhct' ? 'YHCT' : 'VLTL',
            dich_vu: pr.code?.text || '',
            bat_dau: dmyhm(pr.performedPeriod?.start),
            ket_thuc: dmyhm(pr.performedPeriod?.end),
            bs_cd: performerBy(pr, 'BS CĐ'),
            bs_th: performerBy(pr, 'BS'),
            ktv: performerBy(pr, 'KTV'),
            may: mayOf(pr),
            phong: pr.location?.display || '',
            thong_so: formatThongSo(thongSoOf(pr)) || pr.note?.filter((n) => !/^Lần thực hiện/.test(n.text || '')).map((n) => n.text).join('; ') || '',
            trang_thai: pr.status === 'completed' ? 'Đã TH' : 'Đã hủy',
          };
        });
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
  // ---------------- Đợt 6b: doanh thu / kê toa ----------------
  'doanh-so-khoa': {
    title: 'Thống kê doanh số khoa - phòng',
    printTitle: 'THỐNG KÊ DOANH SỐ KHOA - PHÒNG',
    optLabel: 'Gồm khoản chưa thu',
    sum: ['so_luot', 'kham', 'xn', 'cdha', 'tt', 'thuoc', 'khac', 'tong'],
    columns: [
      { field: 'phong', caption: 'Khoa / phòng', width: 200 },
      { field: 'so_luot', caption: 'Số lượt', width: 60, align: 'right' },
      ...(['kham', 'xn', 'cdha', 'tt', 'thuoc', 'khac'] as const).map((f) => ({
        field: f,
        caption: { kham: 'Khám bệnh', xn: 'Xét nghiệm', cdha: 'CĐHA-TDCN', tt: 'Thủ thuật-PT', thuoc: 'Thuốc-VTYT', khac: 'Khác' }[f],
        width: 95,
        align: 'right' as const,
        render: (r: Row) => money(r[f]),
      })),
      { field: 'tong', caption: 'Tổng cộng', width: 110, align: 'right', render: (r) => <b>{money(r.tong)}</b> },
    ],
    load: async (c) => aggregateKhoaPhong(await loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, c.opt)),
  },
  'doanh-thu-bs': {
    title: 'Thống kê số ca bác sĩ thực hiện',
    printTitle: 'THỐNG KÊ SỐ CA BÁC SĨ THỰC HIỆN',
    optLabel: 'Gồm khoản chưa thu',
    sum: ['so_ca', 'so_kham', 'so_cls', 'so_dv', 'tong'],
    columns: [
      { field: 'bac_si', caption: 'Bác sĩ', width: 200 },
      { field: 'so_ca', caption: 'Số ca (lượt)', width: 80, align: 'right' },
      { field: 'so_kham', caption: 'Số lần khám', width: 80, align: 'right' },
      { field: 'so_cls', caption: 'Số DV CLS/TT', width: 90, align: 'right' },
      { field: 'so_dv', caption: 'Tổng số DV', width: 80, align: 'right' },
      { field: 'tong', caption: 'Doanh thu', width: 110, align: 'right', render: (r) => money(r.tong) },
    ],
    load: async (c) => aggregateBacSi(await loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, c.opt)),
  },
  'bang-ke-ke-toan': {
    title: 'VP | Bảng kê CP dịch vụ - thuốc + VTYT mẫu kế toán',
    printTitle: 'BẢNG KÊ CHI PHÍ DỊCH VỤ - THUỐC - VẬT TƯ Y TẾ (MẪU KẾ TOÁN)',
    optLabel: 'Gồm khoản chưa thu',
    sum: ['so_luot', 'kham', 'cls', 'thuoc', 'khac', 'tong', 'da_thu', 'chua_thu'],
    columns: [
      { field: 'ngay', caption: 'Ngày', width: 80 },
      { field: 'so_luot', caption: 'Số lượt', width: 60, align: 'right' },
      { field: 'kham', caption: 'Tiền khám', width: 95, align: 'right', render: (r) => money(r.kham) },
      { field: 'cls', caption: 'Dịch vụ (CLS, TT)', width: 105, align: 'right', render: (r) => money(r.cls) },
      { field: 'thuoc', caption: 'Thuốc + VTYT', width: 100, align: 'right', render: (r) => money(r.thuoc) },
      { field: 'khac', caption: 'Khác', width: 80, align: 'right', render: (r) => money(r.khac) },
      { field: 'tong', caption: 'Tổng cộng', width: 105, align: 'right', render: (r) => money(r.tong) },
      { field: 'da_thu', caption: 'Đã thu', width: 100, align: 'right', render: (r) => money(r.da_thu) },
      { field: 'chua_thu', caption: 'Chưa thu', width: 95, align: 'right', render: (r) => money(r.chua_thu) },
    ],
    load: async (c) => aggregateKeToanNgay(await loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, c.opt)).map((r) => ({ ...r, ngay: dmy(`${r.ngay}T12:00:00`) })),
  },
  'doanh-thu-dv': {
    title: 'Báo cáo & thống kê doanh thu khám chữa bệnh theo dịch vụ',
    printTitle: 'BÁO CÁO DOANH THU THEO DỊCH VỤ',
    optLabel: 'Gồm khoản chưa thu',
    sum: ['so_luong', 'tong'],
    columns: [
      { field: 'nhom', caption: 'Nhóm', width: 110 },
      { field: 'ma_dv', caption: 'Mã DV', width: 90 },
      { field: 'ten_dv', caption: 'Tên dịch vụ', width: 260 },
      { field: 'so_luong', caption: 'Số lượng', width: 70, align: 'right' },
      { field: 'so_bn', caption: 'Số BN', width: 60, align: 'right' },
      { field: 'don_gia', caption: 'Đơn giá BQ', width: 90, align: 'right', render: (r) => money(r.don_gia) },
      { field: 'tong', caption: 'Thành tiền', width: 110, align: 'right', render: (r) => money(r.tong) },
    ],
    load: async (c) => aggregateDichVu(await loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, c.opt)),
  },
  'xn-doanh-thu': {
    title: 'Thống kê doanh thu xét nghiệm',
    printTitle: 'THỐNG KÊ DOANH THU XÉT NGHIỆM',
    optLabel: 'Gồm khoản chưa thu',
    sum: ['so_luong', 'tong'],
    columns: [
      { field: 'ma_dv', caption: 'Mã XN', width: 90 },
      { field: 'ten_dv', caption: 'Tên xét nghiệm', width: 280 },
      { field: 'so_luong', caption: 'Số lượng', width: 70, align: 'right' },
      { field: 'so_bn', caption: 'Số BN', width: 60, align: 'right' },
      { field: 'don_gia', caption: 'Đơn giá BQ', width: 90, align: 'right', render: (r) => money(r.don_gia) },
      { field: 'tong', caption: 'Thành tiền', width: 110, align: 'right', render: (r) => money(r.tong) },
    ],
    load: async (c) => aggregateDichVu(await loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, c.opt), 'xn'),
  },
  'toa-bs': {
    title: 'Thống kê cấp toa bác sĩ',
    printTitle: 'THỐNG KÊ CẤP TOA BÁC SĨ',
    sum: ['so_toa', 'so_bn', 'so_khoan', 'so_huy'],
    columns: [
      { field: 'bac_si', caption: 'Bác sĩ', width: 200 },
      { field: 'so_toa', caption: 'Số toa', width: 70, align: 'right' },
      { field: 'so_bn', caption: 'Số BN', width: 70, align: 'right' },
      { field: 'so_khoan', caption: 'Số khoản thuốc', width: 95, align: 'right' },
      { field: 'binh_quan', caption: 'Khoản / toa', width: 80, align: 'right' },
      { field: 'so_huy', caption: 'Khoản đã hủy', width: 85, align: 'right' },
    ],
    load: async (c) => aggregateToaBs(await loadToaLines(c.medplum, c.site.organizationId || '', c.from, c.to)),
  },
  'duyet-toa-bs': {
    title: 'Thống kê duyệt toa bác sĩ',
    printTitle: 'THỐNG KÊ DUYỆT TOA BÁC SĨ',
    sum: ['tong', 'da_cap', 'cho_cap', 'huy'],
    columns: [
      { field: 'bac_si', caption: 'Bác sĩ', width: 200 },
      { field: 'tong', caption: 'Tổng khoản kê', width: 90, align: 'right' },
      { field: 'da_cap', caption: 'Đã duyệt cấp phát', width: 110, align: 'right' },
      { field: 'cho_cap', caption: 'Chờ cấp phát', width: 90, align: 'right' },
      { field: 'huy', caption: 'Hủy / ngưng', width: 80, align: 'right' },
      { field: 'ty_le', caption: 'Tỷ lệ cấp (%)', width: 90, align: 'right' },
    ],
    load: async (c) => aggregateDuyetToa(await loadToaLines(c.medplum, c.site.organizationId || '', c.from, c.to)),
  },
  'bs-chi-dinh': {
    title: 'Thống kê doanh số bác sĩ (khám + chỉ định)',
    printTitle: 'THỐNG KÊ DOANH SỐ BÁC SĨ KHÁM BỆNH - CHỈ ĐỊNH',
    optLabel: 'Gồm khoản chưa thu',
    sum: ['so_ca', 'so_kham', 'tien_kham', 'so_cd', 'tien_cd', 'tong'],
    columns: [
      { field: 'bac_si', caption: 'Bác sĩ', width: 200 },
      { field: 'so_ca', caption: 'Số ca', width: 70, align: 'right' },
      { field: 'so_kham', caption: 'Số lần khám', width: 80, align: 'right' },
      { field: 'tien_kham', caption: 'Tiền khám', width: 100, align: 'right', render: (r) => money(r.tien_kham) },
      { field: 'so_cd', caption: 'Số DV chỉ định', width: 90, align: 'right' },
      { field: 'tien_cd', caption: 'Tiền chỉ định', width: 110, align: 'right', render: (r) => money(r.tien_cd) },
      { field: 'tong', caption: 'Doanh số', width: 110, align: 'right', render: (r) => money(r.tong) },
    ],
    load: async (c) => aggregateBacSiChiDinh(await loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, c.opt)),
  },
  'cp-phat-sinh': {
    title: 'Bảng kê chi phí phát sinh hàng ngày',
    printTitle: 'BẢNG KÊ CHI PHÍ PHÁT SINH HÀNG NGÀY',
    optLabel: 'Gồm khoản chưa thu',
    sum: ['kham', 'xn', 'cdha', 'tt', 'thuoc', 'khac', 'tong', 'da_thu', 'chua_thu'],
    columns: [
      { field: 'ngay', caption: 'Ngày', width: 80 },
      { field: 'ma_bn', caption: 'Mã BN', width: 80 },
      { field: 'ten', caption: 'Họ và tên', width: 170 },
      { field: 'kham', caption: 'Khám', width: 80, align: 'right', render: (r) => money(r.kham) },
      { field: 'xn', caption: 'Xét nghiệm', width: 80, align: 'right', render: (r) => money(r.xn) },
      { field: 'cdha', caption: 'CĐHA - TDCN', width: 85, align: 'right', render: (r) => money(r.cdha) },
      { field: 'tt', caption: 'Thủ thuật', width: 80, align: 'right', render: (r) => money(r.tt) },
      { field: 'thuoc', caption: 'Thuốc - VTYT', width: 85, align: 'right', render: (r) => money(r.thuoc) },
      { field: 'khac', caption: 'Khác', width: 70, align: 'right', render: (r) => money(r.khac) },
      { field: 'tong', caption: 'Tổng', width: 95, align: 'right', render: (r) => money(r.tong) },
      { field: 'da_thu', caption: 'Đã thu', width: 90, align: 'right', render: (r) => money(r.da_thu) },
      { field: 'chua_thu', caption: 'Chưa thu', width: 90, align: 'right', render: (r) => money(r.chua_thu) },
    ],
    load: async (c) => {
      const rows = aggregatePhatSinhNgay(await loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, c.opt));
      const pats = await byIds<Patient>(c.medplum, 'Patient', rows.map((r) => String(r.patient)));
      return rows.map((r) => {
        const p = pats.get(String(r.patient));
        return { ...r, ngay: dmy(`${r.ngay}T12:00:00`), ma_bn: pCode(p), ten: pName(p, String(r.patient)) };
      });
    },
  },
  'doanh-thu-goi': {
    title: 'Doanh thu gói dịch vụ',
    printTitle: 'THỐNG KÊ DOANH THU GÓI DỊCH VỤ',
    sum: ['so_luot', 'doanh_thu'],
    columns: [
      { field: 'ma', caption: 'Mã gói', width: 100 },
      { field: 'ten', caption: 'Tên gói', width: 260 },
      { field: 'so_luot', caption: 'Số lượt chỉ định', width: 110, align: 'right' },
      { field: 'doanh_thu', caption: 'Doanh thu (giá gói)', width: 130, align: 'right', render: (r) => money(r.doanh_thu) },
    ],
    load: async (c) => (await thongKeGoi(c.site.cskcbCode || '', c.from, c.to)).rows.map((r) => ({ _key: r.ma, ...r })),
  },
  'tam-ung': {
    title: 'Báo cáo thu tạm ứng',
    printTitle: 'BẢNG KÊ THU TẠM ỨNG',
    optLabel: 'Gồm phiếu đã hủy',
    sum: ['thu', 'hoan', 'da_dung'],
    columns: [
      { field: 'ngay', caption: 'Ngày', width: 120 },
      { field: 'so_phieu', caption: 'Số phiếu', width: 140 },
      { field: 'loai', caption: 'Loại', width: 80 },
      { field: 'ten', caption: 'Bệnh nhân', width: 180 },
      { field: 'thu', caption: 'Thu tạm ứng', width: 100, align: 'right', render: (r) => money(r.thu) },
      { field: 'hoan', caption: 'Hoàn tạm ứng', width: 100, align: 'right', render: (r) => money(r.hoan) },
      { field: 'da_dung', caption: 'Đã cấn trừ', width: 100, align: 'right', render: (r) => money(r.da_dung) },
      { field: 'trang_thai', caption: 'Trạng thái', width: 80 },
      { field: 'nguoi_thu', caption: 'Người thu', width: 140 },
    ],
    load: async (c) => {
      const code = c.site.cskcbCode || '';
      const [tu, hoan] = await Promise.all([listReceipts(code, { from: c.from, to: c.to, bookType: 'tam_ung' }), listReceipts(code, { from: c.from, to: c.to, bookType: 'hoan' })]);
      return [...tu, ...hoan.filter((r) => (r.refund_kind || 'tam_ung') === 'tam_ung')]
        .filter((r) => c.opt || r.status === 'posted')
        .sort((a, b) => a.posted_at.localeCompare(b.posted_at))
        .map((r) => {
          const huy = r.status === 'cancelled';
          const amt = huy ? 0 : Number(r.amount) || 0;
          return {
            _key: r.id,
            ngay: dmyhm(r.posted_at),
            so_phieu: `${r.receipt_symbol || ''}${r.doc_number}`,
            loai: r.book_type === 'tam_ung' ? 'Tạm ứng' : 'Hoàn ứng',
            ten: r.patient_display || '',
            thu: r.book_type === 'tam_ung' ? amt : 0,
            hoan: r.book_type === 'hoan' ? amt : 0,
            da_dung: huy ? 0 : Number(r.advance_used) || 0,
            trang_thai: huy ? 'Đã hủy' : 'Đã thu',
            nguoi_thu: r.created_by || '',
          };
        });
    },
  },
  'hoa-don-ngay': {
    title: 'Bảng kê hóa đơn nộp sổ',
    printTitle: 'BẢNG KÊ HÓA ĐƠN NỘP SỔ',
    optLabel: 'Gồm hóa đơn đã hủy',
    sum: ['tien', 'vat', 'tong'],
    columns: [
      { field: 'ngay', caption: 'Ngày HĐ', width: 85 },
      { field: 'ky_hieu', caption: 'Mẫu / ký hiệu', width: 120 },
      { field: 'so_hd', caption: 'Số HĐ', width: 80 },
      { field: 'khach', caption: 'Khách hàng', width: 200 },
      { field: 'mst', caption: 'MST', width: 100 },
      { field: 'httt', caption: 'HTTT', width: 70 },
      { field: 'tien', caption: 'Tiền hàng', width: 100, align: 'right', render: (r) => money(r.tien) },
      { field: 'vat', caption: 'Thuế GTGT', width: 90, align: 'right', render: (r) => money(r.vat) },
      { field: 'tong', caption: 'Tổng cộng', width: 100, align: 'right', render: (r) => money(r.tong) },
      { field: 'trang_thai', caption: 'Trạng thái', width: 80 },
    ],
    load: async (c) =>
      (await listInvoices(c.site.cskcbCode || '', { from: c.from, to: c.to }))
        .filter((i) => c.opt || i.status === 'issued')
        .sort((a, b) => `${a.invoice_date}${a.invoice_no}`.localeCompare(`${b.invoice_date}${b.invoice_no}`))
        .map((i) => {
          const huy = i.status === 'cancelled';
          return {
            _key: i.id,
            ngay: dmy(i.invoice_date),
            ky_hieu: `${i.invoice_form}/${i.invoice_symbol}`,
            so_hd: i.invoice_no,
            khach: i.company_name || i.customer_name || i.patient_display || '',
            mst: i.tax_code || '',
            httt: i.method,
            tien: huy ? 0 : Number(i.amount) || 0,
            vat: huy ? 0 : Number(i.vat_amount) || 0,
            tong: huy ? 0 : Number(i.total) || 0,
            trang_thai: huy ? 'Đã hủy' : 'Đã xuất',
          };
        }),
  },
  'giay-to': {
    title: 'Danh sách giấy tờ - biên bản',
    printTitle: 'DANH SÁCH GIẤY TỜ - BIÊN BẢN',
    columns: [
      { field: 'ngay', caption: 'Ngày lập', width: 110 },
      { field: 'loai_ten', caption: 'Loại', width: 210 },
      { field: 'ma_bn', caption: 'Mã BN', width: 80 },
      { field: 'ten', caption: 'Họ và tên', width: 180 },
      { field: 'tom_tat', caption: 'Nội dung', width: 300 },
      { field: 'nguoi_lap', caption: 'Người lập', width: 140 },
    ],
    load: async (c) => {
      const list = await listGiayTo(c.medplum, c.site, { from: c.from, to: c.to });
      const pats = await byIds<Patient>(c.medplum, 'Patient', list.map((g) => g.patient));
      return list.map((g) => {
        const p = pats.get(g.patient || '');
        const def = GIAY_TO_BY.get(g.loai);
        const tom = def?.fields.filter((f) => f.t === 'area' && g.data[f.k]).map((f) => g.data[f.k])[0] || '';
        return { _key: g.id || '', _g: g, ngay: dmyhm(g.date), loai_ten: def?.title || g.loai, ma_bn: pCode(p), ten: pName(p, g.patientName || ''), tom_tat: tom.slice(0, 150), nguoi_lap: g.author || '' };
      });
    },
    rowActions: (r, _reload, site) => <GiayToPrintButton g={r._g as GiayTo} site={site} />,
  },
  'ho-so-ngoai-tru': {
    title: 'Danh sách hồ sơ (bệnh án) ngoại trú',
    printTitle: 'DANH SÁCH HỒ SƠ BỆNH ÁN NGOẠI TRÚ',
    columns: [
      { field: 'stt', caption: 'STT', width: 40, align: 'right' },
      { field: 'ngay', caption: 'Ngày lập', width: 110 },
      { field: 'loai_ten', caption: 'Loại bệnh án', width: 230 },
      ...patientCols,
      { field: 'nam_sinh', caption: 'Năm sinh', width: 60 },
      { field: 'dia_chi', caption: 'Địa chỉ', width: 200 },
      { field: 'chan_doan', caption: 'Chẩn đoán', width: 220 },
      { field: 'icd', caption: 'ICD10', width: 70 },
      { field: 'ket_qua', caption: 'Kết quả ĐT', width: 90 },
      { field: 'nguoi_lap', caption: 'Bác sĩ', width: 140 },
    ],
    load: async (c) => {
      const list = (await listGiayTo(c.medplum, c.site, { from: c.from, to: c.to })).filter((g) => g.loai.startsWith('ba-'));
      const pats = await byIds<Patient>(c.medplum, 'Patient', list.map((g) => g.patient));
      return list.map((g, i) => {
        const p = pats.get(g.patient || '');
        return {
          _key: g.id || '',
          _g: g,
          stt: i + 1,
          ngay: dmyhm(g.date),
          loai_ten: GIAY_TO_BY.get(g.loai)?.title || g.loai,
          ma_bn: pCode(p),
          ten: pName(p, g.patientName || ''),
          gioi: pGender(p),
          nam_sinh: p?.birthDate?.slice(0, 4) || '',
          dia_chi: pAddr(p),
          chan_doan: g.data.chan_doan_ra || g.data.chan_doan_ban_dau || '',
          icd: g.data.icd_ra || g.data.icd || '',
          ket_qua: g.data.ket_qua || '',
          nguoi_lap: g.author || '',
        };
      });
    },
    rowActions: (r, _reload, site) => <GiayToPrintButton g={r._g as GiayTo} site={site} />,
  },
  'so-nghi-bhxh': {
    title: 'Sổ cấp giấy chứng nhận nghỉ việc hưởng BHXH',
    printTitle: 'SỔ CẤP GIẤY CHỨNG NHẬN NGHỈ VIỆC HƯỞNG BHXH',
    columns: [
      { field: 'stt', caption: 'STT', width: 45, align: 'right' },
      { field: 'ngay', caption: 'Ngày cấp', width: 90 },
      { field: 'so', caption: 'Số giấy / mã', width: 150 },
      { field: 'ma_bn', caption: 'Mã BN', width: 80 },
      { field: 'ten', caption: 'Họ và tên', width: 180 },
      { field: 'nam_sinh', caption: 'N.Sinh', width: 55 },
      { field: 'noi_dung', caption: 'Số ngày nghỉ / thời gian', width: 260 },
      { field: 'bac_si', caption: 'Y bác sĩ', width: 150 },
    ],
    load: async (c) => {
      const list = await fetchAll<Composition>(c.medplum, 'Composition', { _compartment: comp(c), type: `${NGHI_BHXH_SYSTEM}|nghi-huong`, date: range('date', c) });
      const core = c.site.cskcbCode ? (await gcnDs(c.site.cskcbCode, 'nghi-bhxh', c.from, c.to).catch(() => ({ rows: [] }))).rows : [];
      const coreEnc = new Set(core.map((g) => g.encounter_ref));
      const valid = list.filter((x) => x.status !== 'entered-in-error' && !coreEnc.has(x.encounter?.reference || '')).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      const pats = await byIds<Patient>(c.medplum, 'Patient', [...valid.map((x) => x.subject?.reference), ...core.map((g) => g.patient_ref || undefined)]);
      const coreRows = [...core].reverse().map((g) => {
        const p = pats.get(g.patient_ref || '');
        return { _key: `gcn-${g.id}`, ngay: dmy(`${g.ngay}T12:00:00`), so: g.so, ma_bn: pCode(p), ten: pName(p, g.ho_ten), nam_sinh: p?.birthDate?.slice(0, 4) || String(g.data.ngaySinh || '').slice(0, 4), noi_dung: `${g.so_ngay} ngày (${dmy(`${g.tu_ngay}T12:00:00`)} – ${dmy(`${g.den_ngay}T12:00:00`)})`, bac_si: String(g.data.bacSi || '') };
      });
      return [...coreRows, ...valid.map((x, i) => {
        const p = pats.get(x.subject?.reference || '');
        const div = x.section?.[0]?.text?.div || '';
        const tg = /Từ\s+(\S+)\s+đến\s+(\S+?)\./.exec(div.replace(/<[^>]+>/g, ''));
        return {
          _key: x.id || String(i),
          stt: i + 1,
          ngay: dmy(x.date),
          so: x.identifier?.value || '',
          ma_bn: pCode(p),
          ten: pName(p, x.subject?.display),
          nam_sinh: p?.birthDate?.slice(0, 4) || '',
          noi_dung: `${(x.title || '').split('·')[0].replace('Nghỉ BHXH', '').trim()}${tg ? ` (${tg[1]} – ${tg[2]})` : ''}`,
          bac_si: x.author?.[0]?.display || '',
        };
      })].map((r, i) => ({ ...r, stt: i + 1 }));
    },
  },
  'benh-theo-icd': {
    title: 'Thống kê bệnh theo ca khám (ICD-10)',
    printTitle: 'THỐNG KÊ BỆNH THEO CHẨN ĐOÁN ICD-10',
    sum: ['so_luot', 'so_bn', 'nam', 'nu'],
    columns: [
      { field: 'icd', caption: 'Mã ICD', width: 80 },
      { field: 'ten_benh', caption: 'Tên bệnh', width: 300 },
      { field: 'so_luot', caption: 'Số lượt', width: 70, align: 'right' },
      { field: 'so_bn', caption: 'Số BN', width: 70, align: 'right' },
      { field: 'nam', caption: 'Nam', width: 60, align: 'right' },
      { field: 'nu', caption: 'Nữ', width: 60, align: 'right' },
    ],
    load: async (c) => {
      const { encs, dx } = await loadEncDx(c.medplum, c.site.organizationId || '', c.from, c.to);
      const pats = await byIds<Patient>(c.medplum, 'Patient', encs.map((e) => e.subject?.reference));
      return aggregateBenhTheoIcd(encs, dx, pats);
    },
  },
  'chi-phi-icd': {
    title: 'Thống kê chi phí KCB theo ICD',
    printTitle: 'THỐNG KÊ CHI PHÍ KHÁM CHỮA BỆNH THEO ICD-10',
    optLabel: 'Chỉ lượt khám BHYT',
    sum: ['so_luot', 'kham', 'xn', 'cdha', 'tt', 'thuoc', 'khac', 'tong'],
    columns: [
      { field: 'icd', caption: 'Mã ICD', width: 75 },
      { field: 'ten_benh', caption: 'Tên bệnh', width: 220 },
      { field: 'so_luot', caption: 'Số lượt', width: 60, align: 'right' },
      { field: 'kham', caption: 'Khám', width: 85, align: 'right', render: (r) => money(r.kham) },
      { field: 'xn', caption: 'XN', width: 85, align: 'right', render: (r) => money(r.xn) },
      { field: 'cdha', caption: 'CĐHA', width: 85, align: 'right', render: (r) => money(r.cdha) },
      { field: 'tt', caption: 'TT - PT', width: 85, align: 'right', render: (r) => money(r.tt) },
      { field: 'thuoc', caption: 'Thuốc', width: 85, align: 'right', render: (r) => money(r.thuoc) },
      { field: 'khac', caption: 'Khác', width: 70, align: 'right', render: (r) => money(r.khac) },
      { field: 'tong', caption: 'Tổng', width: 100, align: 'right', render: (r) => money(r.tong) },
      { field: 'binh_quan', caption: 'BQ / lượt', width: 85, align: 'right', render: (r) => money(r.binh_quan) },
    ],
    load: async (c) => {
      const [{ encs, dx }, lines] = await Promise.all([loadEncDx(c.medplum, c.site.organizationId || '', c.from, c.to), loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, true)]);
      const bhyt = new Set(encs.filter(isBhytEncounter).map((e) => `Encounter/${e.id}`));
      return aggregateChiPhiIcd(c.opt ? lines.filter((l) => bhyt.has(l.encounter)) : lines, dx);
    },
  },
  bm03: {
    title: 'BM03 — Hoạt động khám chữa bệnh và cận lâm sàng',
    printTitle: 'BÁO CÁO HOẠT ĐỘNG KHÁM CHỮA BỆNH VÀ CẬN LÂM SÀNG (BM03)',
    columns: [
      { field: 'stt', caption: 'STT', width: 50 },
      { field: 'chi_tieu', caption: 'Chỉ tiêu', width: 320 },
      { field: 'so_luong', caption: 'Số lượng', width: 100, align: 'right' },
    ],
    load: async (c) => {
      const [{ encs }, lines, srs] = await Promise.all([
        loadEncDx(c.medplum, c.site.organizationId || '', c.from, c.to),
        loadChargeLines(c.medplum, c.site.organizationId || '', c.from, c.to, true),
        fetchAll<import('@medplum/fhirtypes').ServiceRequest>(c.medplum, 'ServiceRequest', { _compartment: comp(c), authored: range('authored', c) }),
      ]);
      const ct = new Set(srs.filter((s) => s.category?.some((x) => x.text === 'referral') || s.identifier?.some((i) => i.system === CHUYEN_TUYEN_ID_SYSTEM)).map((s) => s.encounter?.reference));
      const pats = await byIds<Patient>(c.medplum, 'Patient', encs.map((e) => e.subject?.reference));
      return aggregateBm03(encs, lines, pats, isBhytEncounter, (e) => ct.has(`Encounter/${e.id}`), new Date(`${c.to}T12:00:00`));
    },
  },
  bm06: {
    title: 'BM06 — Tình hình bệnh truyền nhiễm',
    printTitle: 'BÁO CÁO TÌNH HÌNH BỆNH TRUYỀN NHIỄM (BM06)',
    sum: ['so_mac', 'tre_duoi_15', 'tu_vong'],
    columns: [
      { field: 'icd', caption: 'Mã ICD', width: 70 },
      { field: 'ten_benh', caption: 'Tên bệnh', width: 300 },
      { field: 'so_mac', caption: 'Số mắc', width: 70, align: 'right' },
      { field: 'tre_duoi_15', caption: 'Trẻ < 15 tuổi', width: 90, align: 'right' },
      { field: 'tu_vong', caption: 'Tử vong', width: 70, align: 'right' },
    ],
    load: async (c) => {
      const [{ encs, dx }, nhom] = await Promise.all([
        loadEncDx(c.medplum, c.site.organizationId || '', c.from, c.to),
        dmList(c.site.cskcbCode || '', 'icd-btn').then((r) => r.rows.filter((x) => !x.an).map((x) => ({ ma: x.ma, ten: x.ten, icd: String(x.icd || '') }))).catch(() => []),
      ]);
      const pats = await byIds<Patient>(c.medplum, 'Patient', encs.map((e) => e.subject?.reference));
      return aggregateBm06(encs, dx, pats, new Date(`${c.to}T12:00:00`), nhom);
    },
  },
  'tg-lam-viec': {
    title: 'Thống kê thời gian làm việc bác sĩ',
    printTitle: 'THỐNG KÊ THỜI GIAN LÀM VIỆC BÁC SĨ',
    sum: ['so_ca', 'tong_phut', 'tong_gio'],
    columns: [
      { field: 'bac_si', caption: 'Bác sĩ', width: 200 },
      { field: 'so_ngay', caption: 'Số ngày', width: 70, align: 'right' },
      { field: 'so_ca', caption: 'Số ca', width: 70, align: 'right' },
      { field: 'tong_phut', caption: 'Tổng phút', width: 80, align: 'right' },
      { field: 'tong_gio', caption: 'Tổng giờ', width: 80, align: 'right' },
      { field: 'tb_phut', caption: 'TB phút / ca', width: 90, align: 'right' },
    ],
    load: async (c) => aggregateTgLamViec((await loadEncDx(c.medplum, c.site.organizationId || '', c.from, c.to)).encs),
  },
  dhst: {
    title: 'Theo dõi dấu hiệu sinh tồn',
    printTitle: 'THEO DÕI DẤU HIỆU SINH TỒN',
    columns: [
      { field: 'ma_bn', caption: 'Mã BN', width: 80 },
      { field: 'ten', caption: 'Họ và Tên', width: 180 },
      { field: 'ngay', caption: 'Ngày', width: 85 },
      { field: 'sang', caption: 'Sáng', width: 300 },
      { field: 'chieu', caption: 'Chiều', width: 300 },
    ],
    load: async (c) => {
      const obs = await fetchAll<Observation>(c.medplum, 'Observation', { _compartment: comp(c), category: 'vital-signs', date: range('date', c) });
      const rows = tongHopDhst(obs);
      const pats = await byIds<Patient>(c.medplum, 'Patient', rows.map((r) => r.patient));
      return rows
        .map((r) => {
          const p = pats.get(r.patient);
          return { _key: `${r.patient}|${r.ngay}`, ma_bn: pCode(p), ten: pName(p, r.patient), ngay: dmy(`${r.ngay}T12:00:00`), _ngay: r.ngay, sang: r.sang, chieu: r.chieu };
        })
        .sort((a, b) => a.ten.localeCompare(b.ten, 'vi') || a._ngay.localeCompare(b._ngay));
    },
  },
};

// ---------------- Gửi mẫu: nơi gửi + giá gửi mẫu (Specimen extension, Medplum) ----------------
function GiayToPrintButton(props: { g: GiayTo; site: ActiveSite }): React.JSX.Element {
  const medplum = useMedplum();
  return (
    <button type="button" style={{ ...BTN, height: 18, padding: '0 6px' }} onClick={() => void printGiayTo(medplum, props.site, props.g).catch((e: Error) => showNotification({ color: 'red', message: e.message }))}>
      In
    </button>
  );
}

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
