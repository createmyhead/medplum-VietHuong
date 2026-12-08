import { Alert, Box, Text, Tooltip } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { openPrintHtml } from '@viethuong/print-templates';
import type { Qd130HoSo, Qd130Row } from '@viethuong/xml130';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { formatWsDate, WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { legacyBv01Xml130, legacyHsba, type HsbaOp, type HsbaRow } from '../lib/legacy-api';
import { getLegacyConnForRequest } from '../lib/legacy-session';
import { renderBv01Html } from '../lib/bv01-print';
import { HSBA_PRINT_MAP, renderHsbaPrint, type HsbaPrintCtx, type HsbaPrintKind } from '../lib/hsba-print';

/**
 * WinSoft frmHis_HSBA_HoSo — HỒ SƠ KHÁM BỆNH (1268×782). Mở từ Tra cứu HSBA (double-click).
 *  - THÔNG TIN BỆNH NHÂN (prView_HSBA_VaoVien) + đến khám / ra viện / lý do / q.trình bệnh lý / chẩn đoán RV
 *  - Lịch sử KCB: chọn Năm → cây Ngày vào viện › Phòng khám (prView_HSBA_LanVaoVien_AllowYear, prViewHSBA_New_Medical)
 *  - Tab: KQ CLS · Dịch vụ CLS CĐ · Toa Thuốc PK · Thuốc Tủ Trực · Toa Mua Ngoài
 *  - Cột phải: các nút in (mẫu in làm ở bước sau)
 * Chỉ đọc CSDL WinSoft của cơ sở đang làm việc.
 */

type Node = {
  patientReceiveId: string;
  patientCode: string;
  medicalRecordCode: string;
  isOld: boolean;
  typeHS: string;
  label: string;
  dateText: string;
  children?: Node[];
};

type TabKey = 'kq' | 'cd' | 'toa' | 'tutruc' | 'muangoai';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'kq', label: 'KQ CLS, XN, PTTT, ...' },
  { key: 'cd', label: 'Dịch vụ CSL CĐ' },
  { key: 'toa', label: 'Toa Thuốc PK' },
  { key: 'tutruc', label: 'Thuốc Tủ Trực' },
  { key: 'muangoai', label: 'Toa Mua Ngoài' },
];

const COLS: Record<TabKey, WsColumn<HsbaRow>[]> = {
  kq: [
    { field: 'ServiceName', caption: 'Dịch Vụ', width: 277 },
    { field: 'CreateDateCD', caption: 'Ngày CĐ', width: 157 },
    { field: 'EmployeeNameDoctor', caption: 'BS Chỉ định', width: 162 },
    { field: 'PostingDateTH', caption: 'Ngày Th.Hiện', width: 147 },
    { field: 'EmployeeNameDoctorTH', caption: 'B.Sỹ Thực hiện', width: 121 },
    { field: 'ServiceMenuName', caption: 'Nhóm', width: 173 },
  ],
  cd: [
    { field: 'ServiceName', caption: 'Tên dịch vụ', width: 247 },
    { field: 'UnitOfMeasureName', caption: 'ĐVT', width: 44 },
    { field: 'ObjectName', caption: 'Đối tượng', width: 69 },
    { field: 'Quantity', caption: 'SL', width: 40, align: 'right' },
    { field: 'DateIn', caption: 'Ngày vào', width: 88 },
    { field: 'EmployeeNameDoctor', caption: 'BS. Ch.Định', width: 126 },
    { field: 'CreateDateCD', caption: 'Ngày Ch.Định', width: 121 },
    { field: 'StatusName', caption: 'Tình trạng', width: 93 },
    { field: 'EmployeeNameDoctor_TH', caption: 'BS.Th.Hiện', width: 132 },
    { field: 'PostingDateTH', caption: 'Ngày Th.Hiện', width: 120 },
    { field: 'DepartmentNameCD', caption: 'Phòng Ch.Định', width: 131 },
    { field: 'DepartmentNameTH', caption: 'Phòng Th.Hiện', width: 226 },
    { field: 'Paid', caption: 'TT. VP', width: 54, align: 'center' },
    { field: 'KSK_Cty_isDuyet', caption: 'KSK', width: 53, align: 'center' },
    { field: 'STT', caption: 'STT', width: 50, align: 'right' },
    { field: 'ServicePackageCode', caption: 'Mã gói', width: 80 },
  ],
  toa: [
    { field: 'PostingDate', caption: 'Ngày', width: 113 },
    { field: 'ItemName', caption: 'Thuốc - VTYT', width: 267 },
    { field: 'DateOfIssues', caption: 'Ng. Cấp', width: 67, align: 'right' },
    { field: 'UnitOfMeasureName', caption: 'ĐVT', width: 60 },
    { field: 'UsageName', caption: 'Đường dùng', width: 89 },
    { field: 'Quantity', caption: 'SL', width: 55, align: 'right' },
    { field: 'S_Tr_Ch_T', caption: 'S_Tr_Ch_T', width: 172 },
    { field: 'Cach_Dung', caption: 'Cách dùng', width: 190 },
    { field: 'isToaYHCT', caption: 'Toa YHCT', width: 61, align: 'center' },
    { field: 'isToaDungTrucTiep', caption: 'Toa Tại Chỗ', width: 82, align: 'center' },
    { field: 'ICD10_Name', caption: 'Mã ICD10', width: 204 },
    { field: 'EmployeeNameDoctor', caption: 'BS', width: 200 },
    { field: 'isBV01', caption: 'BV01', width: 40, align: 'center' },
  ],
  tutruc: [
    { field: 'DateApproved', caption: 'Ngày', width: 145 },
    { field: 'DateApproved_Text', caption: 'Ngày KĐ', width: 140 },
    { field: 'ItemName', caption: 'Thuốc - VTYT', width: 326 },
    { field: 'UnitOfMeasureName', caption: 'ĐVT', width: 87 },
    { field: 'UsageName', caption: 'Đường dùng', width: 85 },
    { field: 'DateOfIssues', caption: 'Ng. Cấp', width: 71, align: 'right' },
    { field: 'Quantity', caption: 'SL', width: 45, align: 'right' },
    { field: 'EmployeeNameDoctor', caption: 'BS. Khám', width: 270 },
    { field: 'DepartmentName', caption: 'Phòng khám', width: 384 },
  ],
  muangoai: [
    { field: 'PostingDate', caption: 'Ngày', width: 123 },
    { field: 'ItemName', caption: 'Thuốc - VTYT', width: 235 },
    { field: 'DateOfIssues', caption: 'Ng. Cấp', width: 62, align: 'right' },
    { field: 'UnitOfMeasureName', caption: 'ĐVT', width: 81 },
    { field: 'UsageName', caption: 'Đường dùng', width: 96 },
    { field: 'Quantity', caption: 'SL', width: 50, align: 'right' },
    { field: 'S_Tr_Ch_T', caption: 'Liều dùng', width: 189 },
    { field: 'Instruction', caption: 'Cách dùng', width: 178 },
    { field: 'EmployeeNameDoctor', caption: 'BS', width: 197 },
  ],
};

const TAB_OP: Record<TabKey, HsbaOp> = {
  kq: 'clsResults',
  cd: 'clsOrders',
  toa: 'prescriptions',
  tutruc: 'realMedicines',
  muangoai: 'prescriptionsOut',
};

// Nhóm như gridView.Columns[x].Group() trong form gốc
const TAB_GROUP: Partial<Record<TabKey, { by: string[]; desc: Record<string, boolean>; label: Record<string, string> }>> = {
  kq: { by: ['ServiceMenuName', 'CreateDateCD'], desc: { CreateDateCD: true }, label: { ServiceMenuName: 'Nhóm', CreateDateCD: 'Ngày CĐ' } },
  toa: { by: ['PostingDate'], desc: { PostingDate: true }, label: { PostingDate: 'Ngày' } },
  muangoai: { by: ['PostingDate'], desc: { PostingDate: true }, label: { PostingDate: 'Ngày' } },
  tutruc: { by: ['DateApproved'], desc: {}, label: { DateApproved: 'Ngày' } },
};

/** Nút in cột phải — theo thứ tự trên form gốc. Mẫu in sẽ làm ở bước sau. */
export const HSBA_PRINT_BUTTONS = [
  'In - Hồ sơ ngoại trú',
  'In - Phiếu khám bệnh',
  'In - Phiếu chăm sóc',
  'In - Phiếu công khai sử dụng DVKT',
  'In - Phiếu công khai sử dụng thuốc',
  'In - Phiếu công khai DVKT và Thuốc',
  'In - Phiếu công khai PTTT',
  'In - Theo dõi dõi chỉ số sinh tồn',
  'In - Phiếu theo dõi chức năng sống',
  'In - Phiếu theo dõi truyền dịch',
  'In - Giấy cam đoan',
  'BK - Chi phí KCB',
  'In - Chỉ định',
  'In - Chỉ Định Trước VLTL - YHCT',
  'In - Phiếu Khám và CĐ PHCN',
  'In - Phiếu lượng giá hoạt động chức năng',
  'In - Tóm tắt HSBA KCB',
  'In - Giấy xin ra viện',
  'In - Giấy Chuyển tuyến',
  'Dị ứng thuốc',
  'BB Hội Chẩn',
  'BB Tử Vong',
  'HS Thông Tuyến',
];

const OUTPUT_OP: Record<string, HsbaOp> = {
  HS_KB: 'outputKB',
  HS_MAT: 'outputMAT',
  HS_RHM: 'outputRHM',
  HS_TMH: 'outputTMH',
  HS_YHCT: 'outputYHCT',
};

const same = (a?: Node, b?: Node): boolean =>
  !!a && !!b && a.patientReceiveId === b.patientReceiveId && a.medicalRecordCode === b.medicalRecordCode && !!a.children === !!b.children;

const s = (v: unknown): string => (v == null ? '' : v instanceof Date ? formatWsDate(v) : String(v));

/** Ngày dd/MM/yyyy từ giá trị SQL (Date / chuỗi ISO / chuỗi sẵn). */
export function dmy(v: unknown): string {
  if (v == null || v === '') return '';
  const d = v instanceof Date ? v : typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? new Date(v) : null;
  if (!d) return String(v);
  return formatWsDate(d).slice(0, 10);
}

/** Ghép chẩn đoán ra viện như LoadData_HSBA: ICD chính; + bệnh kèm theo (chỉ giữ dòng cuối như WinSoft). */
export function chanDoanRaVien(mr: HsbaRow | undefined, enclosed: HsbaRow[]): string {
  let main = '';
  if (mr) {
    main = mr.ICD10_Custom ? `${s(mr.ICD10_Custom)} - ${s(mr.ICD10Name_Custom)}` : s(mr.DiagnosisCustom);
  }
  let extra = '';
  for (const r of enclosed) extra = `${s(r.ICD10)} ${s(r.ICD10Name)}; `;
  return extra ? `${main}; ${extra}` : main;
}

/** Địa chỉ đầy đủ như GetInfoPatient. */
export function diaChiDayDu(p: HsbaRow): string {
  let a = s(p.DIACHI).replace(/,+$/, '');
  for (const k of ['PHUONG_XA', 'QUAN_HUYEN', 'TINH_THANHPHO']) if (s(p[k])) a += `, ${s(p[k])}`;
  return a;
}

const field = (x: number, y: number, w: number, h = 20): React.CSSProperties => ({
  position: 'absolute',
  left: x,
  top: y,
  width: w,
  height: h,
  fontSize: 12,
  fontFamily: 'Tahoma, sans-serif',
  border: '1px solid #a5acb5',
  background: '#fffff0',
  padding: '1px 3px',
  boxSizing: 'border-box',
  overflow: 'hidden',
  whiteSpace: h > 20 ? 'pre-wrap' : 'nowrap',
  textOverflow: 'ellipsis',
});

function L(p: { x: number; y: number; children: string; color?: string }): React.JSX.Element {
  return (
    <span style={{ position: 'absolute', left: p.x, top: p.y + 2, fontSize: 12, fontFamily: 'Tahoma, sans-serif', color: p.color, whiteSpace: 'nowrap' }}>
      {p.children}
    </span>
  );
}

function F(p: { x: number; y: number; w: number; h?: number; v: unknown }): React.JSX.Element {
  return (
    <div style={field(p.x, p.y, p.w, p.h)} title={s(p.v)}>
      {s(p.v)}
    </div>
  );
}

export function HsbaHoSoPage(): React.JSX.Element {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const cskcbCode = site?.cskcbCode;
  const patientCode = sp.get('mabn') || '';

  const [years, setYears] = useState<number[]>([]);
  const [year, setYear] = useState<number>();
  const [tree, setTree] = useState<Node[]>([]);
  // Form_Load: hiển thị ngay hồ sơ được mở (GetInfoPatient + LoadData_HSBA với tham số truyền vào)
  const [sel, setSel] = useState<Node | undefined>(() =>
    sp.get('mabn')
      ? {
          patientReceiveId: sp.get('mavv') || '',
          patientCode: sp.get('mabn') || '',
          medicalRecordCode: sp.get('mahs') || '',
          isOld: sp.get('old') === '1',
          typeHS: sp.get('type') || '',
          label: '',
          dateText: '',
        }
      : undefined
  );
  const [patient, setPatient] = useState<HsbaRow>();
  const [rec, setRec] = useState<{ in?: string; inH?: string; out?: string; outH?: string; qtbl?: string; cd?: string }>({});
  const [byEpisode, setByEpisode] = useState(false);
  const [tab, setTab] = useState<TabKey>('kq');
  const [rows, setRows] = useState<HsbaRow[]>([]);
  const [loadingTab, setLoadingTab] = useState(false);
  const [error, setError] = useState<string>();

  const call = useCallback(
    async (op: HsbaOp, extra: Record<string, unknown> = {}): Promise<HsbaRow[]> => {
      const r = await legacyHsba(op, { cskcbCode, patientCode, ...extra });
      if (!r.ok) throw new Error(r.error || op);
      return r.rows ?? [];
    },
    [cskcbCode, patientCode]
  );

  // Form_Load: danh sách năm
  useEffect(() => {
    if (!patientCode || !cskcbCode) return;
    call('years')
      .then((r) => {
        // Như Form_Load: năm mới nhất có lượt khám, không có thì năm hiện tại
        const ys = r.map((x) => Number(x.YYYY)).filter(Boolean);
        setYears(ys.length ? ys : [new Date().getFullYear()]);
        setYear(ys[0] ?? new Date().getFullYear());
      })
      .catch((e: Error) => setError(e.message));
  }, [call, patientCode, cskcbCode]);

  // GetHistoryPatient: cây lịch sử theo năm
  useEffect(() => {
    if (!year) return;
    (async () => {
      const visits = await call('visits', { year });
      const nodes: Node[] = [];
      for (const v of visits) {
        const dateText = dmy(v.NGAYVAOVIEN);
        const isOld = s(v.Type_HS) === 'OLD';
        const base: Node = {
          patientReceiveId: s(v.MA_VAOVIEN),
          patientCode: s(v.MABN),
          medicalRecordCode: s(v.ReferenceCode),
          isOld,
          typeHS: '',
          label: `Ngày v.viện: ${dateText}`,
          dateText,
          children: [],
        };
        const recs = await call('records', { patientReceiveId: base.patientReceiveId, isOld });
        base.children = recs.map((m) => ({
          ...base,
          medicalRecordCode: s(m.MA_HOSO),
          typeHS: s(m.TYPE_HS),
          label: `P.Khám: ${s(m.TEN_KP)}`,
          children: undefined,
        }));
        nodes.push(base);
      }
      setTree(nodes);
      // FindByTag: nếu hồ sơ mở từ Tra cứu có trong cây năm này thì chọn nút đó (cùng dữ liệu, chỉ để tô sáng)
      const mahs = sp.get('mahs');
      if (mahs) {
        const hit = nodes.flatMap((n) => n.children ?? []).find((c) => c.medicalRecordCode === mahs);
        if (hit) setSel((cur) => (cur && cur.medicalRecordCode === hit.medicalRecordCode && cur.patientReceiveId === hit.patientReceiveId ? hit : cur));
      }
    })().catch((e: Error) => setError(e.message));
  }, [year, call, sp]);

  // AfterSelect: GetInfoPatient + LoadData_HSBA
  useEffect(() => {
    if (!sel) return;
    const p = { patientReceiveId: sel.patientReceiveId, isOld: sel.isOld, medicalRecordCode: sel.medicalRecordCode };
    (async () => {
      const [pt] = await call('patient', p);
      setPatient(pt);
      const r: typeof rec = {};
      if (sel.isOld) {
        const [m] = sel.medicalRecordCode ? await call('recordOld', p) : [];
        if (m) Object.assign(r, { qtbl: s(m.KB_QUATRINH_BENHLY), in: s(m.NGAY_VV), inH: s(m.GIO_VV), out: s(m.KQ_NGAY_RV), outH: s(m.KQ_GIO_RV) });
      } else if (sel.medicalRecordCode) {
        const op = OUTPUT_OP[sel.typeHS];
        const [[mr], out] = await Promise.all([call('medicalRecord', p), op ? call(op, p) : Promise.resolve([] as HsbaRow[])]);
        const o = out[0];
        if (o) Object.assign(r, { qtbl: s(o.Pathological_Process), in: s(o.DateIn), inH: s(o.HourIn), out: s(o.DateOut), outH: s(o.HourOut) });
        const enclosed = await call(sel.typeHS === 'HS_YHCT' ? 'diagnosisEnclosedYHCT' : 'diagnosisEnclosed', p);
        r.cd = chanDoanRaVien(mr, enclosed);
      }
      setRec(r);
    })().catch((e: Error) => setError(e.message));
  }, [sel, call]);

  // Lưới theo tab đang chọn
  useEffect(() => {
    if (!sel || !year) return;
    setLoadingTab(true);
    call(TAB_OP[tab], {
      patientReceiveId: sel.patientReceiveId,
      medicalRecordCode: sel.medicalRecordCode,
      isOld: sel.isOld,
      year,
      byEpisode,
    })
      .then((r) => setRows(tab === 'toa' && sel.isOld ? [] : r))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoadingTab(false));
  }, [sel, tab, year, byEpisode, call]);

  // Dữ liệu cho mẫu in (nạp khi bấm in, giữ theo hồ sơ đang chọn)
  const printCache = useRef<{ key: string; ctx?: Omit<HsbaPrintCtx, 'cskcbName' | 'patient'> }>({ key: '' });
  const [printing, setPrinting] = useState<string>();
  const doPrint = async (label: string, kind: HsbaPrintKind): Promise<void> => {
    if (!sel || !patient) {
      showNotification({ color: 'yellow', message: 'Chọn một hồ sơ (phòng khám) bên trái trước khi in' });
      return;
    }
    setPrinting(label);
    try {
      const p = { patientReceiveId: sel.patientReceiveId, medicalRecordCode: sel.medicalRecordCode, isOld: sel.isOld, year: year || new Date().getFullYear(), byEpisode: true };
      if (kind.t === 'bv01') {
        const [lk] = await call('maLk', p);
        const maLk = s(lk?.MA_LK);
        if (!maLk) throw new Error('Lần khám chưa có MA_LK (chưa lưu BV01 trên WinSoft)');
        const r = await legacyBv01Xml130({ ...getLegacyConnForRequest(cskcbCode), cskcbCode, maLk, date: s(lk?.NGAY) });
        if (!r.ok) throw new Error(r.error || 'Không đọc được BV01');
        const tables: Qd130HoSo['tables'] = {};
        for (const [k, v] of Object.entries(r.tables || {})) if (/^XML\d+$/.test(k) && Array.isArray(v)) (tables as Record<string, Qd130Row[]>)[k] = v as Qd130Row[];
        if (!tables.XML1) throw new Error('Hồ sơ chưa lưu BV01 trên WinSoft (F3 - Lưu ở Kiểm duyệt BV01)');
        openPrintHtml(renderBv01Html({ hoSo: { maLk, tables }, cskcbName: site?.organizationRef.display || '', soYTe: 'SỞ Y TẾ ĐỒNG NAI', khoa: 'Khám bệnh' }));
        return;
      }
      const key = `${sel.patientReceiveId}|${sel.medicalRecordCode}|${sel.isOld}`;
      if (printCache.current.key !== key || !printCache.current.ctx) {
        const op = OUTPUT_OP[sel.typeHS];
        const [out, orders, cls, toa, tuTruc] = await Promise.all([
          op && sel.medicalRecordCode && !sel.isOld ? call(op, p) : Promise.resolve([] as HsbaRow[]),
          call('clsOrders', p),
          call('clsResults', p),
          sel.isOld ? Promise.resolve([] as HsbaRow[]) : call('prescriptions', p),
          call('realMedicines', p),
        ]);
        const bacSi = s(toa[0]?.EmployeeNameDoctor) || s(orders[0]?.EmployeeNameDoctor) || s(cls[0]?.EmployeeNameDoctor);
        printCache.current = {
          key,
          ctx: {
            out: out[0],
            chanDoan: rec.cd,
            vaoVien: { ngay: rec.in, gio: rec.inH },
            raVien: { ngay: rec.out, gio: rec.outH },
            maHoSo: sel.medicalRecordCode,
            orders,
            cls,
            toa,
            tuTruc,
            bacSi,
          },
        };
      }
      const html = renderHsbaPrint(kind, { ...printCache.current.ctx, cskcbName: site?.organizationRef.display || '', maCskcb: site?.cskcbCode, patient });
      if (html) openPrintHtml(html);
    } catch (e) {
      showNotification({ color: 'red', title: label, message: (e as Error).message });
    } finally {
      setPrinting(undefined);
    }
  };

  const g = TAB_GROUP[tab];
  const isBhyt = Number(patient?.MA_DOITUONG) === 1;
  const gioiTinh = useMemo(() => {
    const v = Number(patient?.GIOITINH);
    return patient ? (v === 0 ? 'Nữ' : v === 1 ? 'Nam' : 'Khác') : '';
  }, [patient]);

  if (!patientCode) {
    return <Alert color="orange">Mở hồ sơ từ màn Tra cứu HSBA (double-click một dòng).</Alert>;
  }

  return (
    <Box style={{ minWidth: 1268 }}>
      {error ? (
        <Alert color="red" mb={4} p={6} withCloseButton onClose={() => setError(undefined)}>
          {error}
        </Alert>
      ) : null}
      <WsGroup
        title="THÔNG TIN BỆNH NHÂN"
        bodyStyle={{ padding: 0 }}
        right={
          <Text size="xs" c="blue" style={{ cursor: 'pointer' }} onClick={() => navigate('/hsba')}>
            ← Tra cứu HSBA
          </Text>
        }
      >
        <div style={{ position: 'relative', height: 155 }}>
          <div style={{ ...field(6, 0, 76, 84), background: '#f3f3f3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            ảnh
          </div>
          <L x={87} y={2}>- Họ tên:</L>
          <F x={141} y={0} w={252} v={patient ? `${s(patient.HOTEN).toUpperCase()}-${s(patient.MABN)}` : ''} />
          <L x={398} y={3}>- Ngày sinh:</L>
          <F x={462} y={0} w={73} v={dmy(patient?.NGAYSINH)} />
          <L x={541} y={2}>- Giới:</L>
          <F x={584} y={0} w={49} v={gioiTinh} />
          <L x={639} y={2}>- Nghề nghiệp:</L>
          <F x={727} y={0} w={169} v={patient?.NGHENGHIEP} />
          <L x={902} y={2}>- Dân tộc:</L>
          <F x={961} y={0} w={97} v={patient?.DANTOC} />
          <L x={1064} y={2}>- Quốc tịch:</L>
          <F x={1135} y={0} w={128} v={patient?.QUOCTICH} />

          <L x={87} y={23}>- Địa chỉ:</L>
          <F x={141} y={22} w={917} v={patient ? diaChiDayDu(patient) : ''} />
          <L x={1064} y={22}>- Điện thoại:</L>
          <F x={1135} y={22} w={128} v={patient?.SO_DIENTHOAI} />

          <L x={87} y={47}>- CMND:</L>
          <F x={141} y={44} w={126} v={patient?.CMND} />
          <L x={273} y={47}>- Email:</L>
          <F x={314} y={44} w={258} v={patient?.EMAIL} />
          <L x={575} y={47}>- Cơ quan/Cty:</L>
          <F x={653} y={44} w={405} v={patient?.CONGTY} />
          <L x={1064} y={47}>- MST:</L>
          <F x={1101} y={44} w={162} v={patient?.MA_SOTHUE} />

          <L x={87} y={69}>- Đối tượng:</L>
          <F x={160} y={66} w={107} v={patient?.TEN_DOITUONG} />
          <L x={273} y={69}>- Số thẻ BHYT:</L>
          <F x={363} y={66} w={154} v={isBhyt ? patient?.SOTHE_BHYT : ''} />
          <L x={521} y={69}>Từ ngày:</L>
          <F x={577} y={66} w={73} v={isBhyt ? patient?.NGAY_BD : ''} />
          <L x={656} y={69}>đến ngày:</L>
          <F x={717} y={66} w={73} v={isBhyt ? patient?.NGAY_KT : ''} />
          <L x={793} y={70}>Nơi ĐK KCB BĐ:</L>
          <F x={871} y={66} w={64} v={isBhyt ? patient?.MADK_KCBBD : ''} />
          <F x={936} y={66} w={327} v={isBhyt ? patient?.TEN_KCBBD : ''} />

          <label style={{ position: 'absolute', left: 6, top: 87, fontSize: 12, color: '#0000c0' }}>
            <input type="checkbox" checked={!!patient?.isKSK_CTy} readOnly /> HS KSK CTy
          </label>
          <L x={113} y={91}>- Đến khám lúc: </L>
          <F x={214} y={88} w={53} h={18} v={rec.inH} />
          <L x={271} y={91}>ngày</L>
          <F x={299} y={88} w={94} h={18} v={rec.in} />
          <L x={396} y={91}>ra viện:</L>
          <F x={440} y={88} w={53} h={18} v={rec.outH} />
          <L x={498} y={91}>ngày</L>
          <F x={530} y={88} w={94} h={18} v={rec.out} />
          <L x={633} y={92}>Lý do khám:</L>
          <F x={694} y={89} w={569} h={18} v={patient?.LYDO_VV} />

          <L x={113} y={113}>- Q.Trình bệnh lý:</L>
          <F x={214} y={110} w={410} h={37} v={rec.qtbl} />
          <L x={627} y={111}>Ch. đoán RV:</L>
          <F x={694} y={110} w={569} h={37} v={rec.cd} />
          <label style={{ position: 'absolute', left: 6, top: 133, fontSize: 12 }}>
            <input type="checkbox" checked={byEpisode} onChange={(e) => setByEpisode(e.target.checked)} /> Xem lịch sử theo đợt KCB
          </label>
        </div>
      </WsGroup>

      <Box style={{ display: 'flex', height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 192px)', minHeight: 460 }}>
        <WsGroup
          title="Lịch sử KCB"
          style={{ width: 237, flex: 'none' }}
          bodyStyle={{ padding: 2, overflow: 'auto' }}
          right={
            <span style={{ fontSize: 12 }}>
              Năm:{' '}
              <select value={year ?? ''} onChange={(e) => setYear(Number(e.target.value))} style={{ width: 70, fontSize: 12 }}>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </span>
          }
        >
          {tree.map((n) => (
            <div key={n.patientReceiveId} style={{ fontSize: 12 }}>
              <div
                onClick={() => setSel(n)}
                style={{ cursor: 'pointer', padding: '1px 2px', background: same(sel, n) ? '#c3d9f7' : undefined, fontWeight: 600 }}
              >
                ⊟ {n.label}
              </div>
              {(n.children ?? []).map((c) => (
                <div
                  key={c.medicalRecordCode + c.label}
                  onClick={() => setSel(c)}
                  style={{ cursor: 'pointer', padding: '1px 2px 1px 18px', background: same(sel, c) ? '#c3d9f7' : undefined }}
                  title={c.medicalRecordCode}
                >
                  {c.label}
                </div>
              ))}
            </div>
          ))}
          {!tree.length ? <Text size="xs" c="dimmed">Không có lượt khám trong năm</Text> : null}
        </WsGroup>

        <Box style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', border: '1px solid #9db4d6' }}>
          <Box style={{ display: 'flex', background: '#dbe6f5', borderBottom: '1px solid #9db4d6' }}>
            {TABS.map((t) => (
              <div
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  padding: '3px 10px',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontWeight: tab === t.key ? 700 : 400,
                  color: tab === t.key ? 'navy' : undefined,
                  background: tab === t.key ? '#fff' : undefined,
                  borderRight: '1px solid #9db4d6',
                }}
              >
                {t.label}
              </div>
            ))}
          </Box>
          <Box style={{ flex: 1, minHeight: 0, padding: 2 }}>
            <WsGrid
              columns={COLS[tab]}
              rows={rows}
              groupBy={g?.by}
              groupDesc={g?.desc}
              groupLabel={g?.label}
              height="100%"
              emptyText={loadingTab ? 'Đang tải...' : 'Không có dữ liệu'}
            />
          </Box>
        </Box>

        <Box style={{ width: 234, flex: 'none', padding: 4, border: '1px solid #9db4d6', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
          {HSBA_PRINT_BUTTONS.map((b) => {
            const kind = HSBA_PRINT_MAP[b];
            const style: React.CSSProperties = {
              height: 22,
              fontSize: 12,
              textAlign: 'left',
              padding: '0 6px',
              background: 'linear-gradient(#fdfdfd,#e2e8f0)',
              border: '1px solid #a5acb5',
              cursor: kind ? 'pointer' : undefined,
              color: kind ? undefined : '#999',
            };
            return kind ? (
              <button key={b} type="button" style={style} disabled={!!printing} onClick={() => void doPrint(b, kind)}>
                {printing === b ? 'Đang chuẩn bị...' : b}
              </button>
            ) : (
              <Tooltip key={b} label="Biểu mẫu pháp lý — làm khi có mẫu chuẩn (file .repx WinSoft / thông tư)" openDelay={300}>
                <button type="button" disabled style={style}>
                  {b}
                </button>
              </Tooltip>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
