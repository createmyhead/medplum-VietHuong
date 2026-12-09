import {
  Alert,
  Badge,
  Button,
  Group,
  Modal,
  Paper,
  ScrollArea,
  Select,
  Stack,
  Table,
  Tabs,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  PatientIntakeFields,
  type PatientIntakeValues,
} from '../components/PatientIntakeFields';
import {
  emptyVitalsForm,
  hasAnyVital,
  VitalsFields,
  vitalsFromForm,
  type VitalsFormValues,
} from '../components/VitalsFields';
import { openPrintHtml, renderSttHtml } from '@viethuong/print-templates';
import { useActiveSite } from '../hooks/useActiveSite';
import { useSiteLocations } from '../hooks/useSiteLocations';
import {
  LY_DO_VAO_VIEN,
  parseBhytQr,
  parseCccdQr,
  UU_TIEN_OPTIONS,
} from '../lib/cccd-qr';
import { examServiceSelectData } from '../lib/exam-services';
import {
  KSK_BIEU_MAU,
  KSK_HINH_THUC,
  suggestBieuMau,
  type KskBieuMau,
  type KskHinhThuc,
} from '../lib/ksk';
import {
  legacyDeptStatsToday,
  legacyPatientsSearch,
  legacyQueueToday,
  wsTiepDonDm,
  wsTiepDonRooms,
  wsTiepDonSave,
  wsTiepDonServices,
  type LegacyDeptStatRow,
  type LegacyPatientRow,
  type LegacyQueueRow,
  type WsRoom,
  type WsService,
  type WsTiepDonDm,
} from '../lib/legacy-api';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { getLegacyConnForRequest } from '../lib/legacy-session';
import { clinicRoomsOnly, locationSelectLabel } from '../lib/locations';
import { listSiteDoctors } from '../lib/practitioners';
import { receivePatient } from '../lib/reception';
import { checkBhytCard } from '../lib/bhyt-card-check';
import { DMDC_DOITUONG_FALLBACK, DMDC_DOITUONG_KCB_SYSTEM, isTraiTuyen, loadDmdc, type DmdcEntry } from '../lib/bhyt-dmdc';
import { receiveKskPatient } from '../lib/reception-ksk';
import { readWorkStation } from '../lib/work-station';
import { patientsBySerial, SerialBhytModal } from './BhytGdPages';
import { CCCD_SYSTEM as CCCD_SYS } from '../lib/site';
import { qrLogSave, type QrLogInput } from '../lib/he-thong';
import { dmList } from '../lib/dm-chung';
import { BacSiLichModal, HenOnlineModal, QuetMaModal } from '../components/ReceptionTools';
import { AnhBenhNhanModal, VanBanModal } from '../components/CaptureTools';

const emptyPatient = (): PatientIntakeValues => ({
  selectedId: undefined,
  fullName: '',
  cccd: '',
  birthDate: '',
  gender: 'unknown',
  phone: '',
  address: '',
});

/** WinSoft His_TiepDonBHYT_New_130_02Cap + CapSTT + QR CCCD/BHYT (lớp 1). */
export function ReceptionPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site, loading: siteLoading } = useActiveSite();
  const { locations, locationId, setLocationId, ready: locationReady } = useSiteLocations(site);
  const searchFocusRef = useRef<HTMLTextAreaElement>(null);

  const clinicOptions = useMemo(() => clinicRoomsOnly(locations), [locations]);
  const showKsk = true; // WinSoft KSK (P-2)

  const [tab, setTab] = useState<string | null>('kcb');
  const [patient, setPatient] = useState<PatientIntakeValues>(emptyPatient);
  const [vitalsForm, setVitalsForm] = useState<VitalsFormValues>(emptyVitalsForm);
  const [saving, setSaving] = useState(false);
  const [lastMsg, setLastMsg] = useState<string>();
  const [qrRaw, setQrRaw] = useState('');
  /** KB_ShowHistoryReceive — BN đã tiếp đón trong ngày: chọn lượt cũ hoặc tiếp đón thêm */
  const [dupToday, setDupToday] = useState<Encounter[]>([]);
  const dupOk = useRef(false);
  const [tool, setTool] = useState<'' | 'quet' | 'hen' | 'bs-lich' | 'anh-bn' | 'van-ban'>('');

  const [practitionerId, setPractitionerId] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<{ value: string; label: string }[]>([]);
  const [examServiceCode, setExamServiceCode] = useState<string | null>('cong-kham');

  const [doiTuong, setDoiTuong] = useState<string | null>('2');
  const [maThe, setMaThe] = useState('');
  const [maDkbd, setMaDkbd] = useState('');
  const [theTu, setTheTu] = useState('');
  const [theDen, setTheDen] = useState('');
  /** His_ViewHistorySerialBHYT — bệnh nhân đã có số thẻ này */
  const [serialRows, setSerialRows] = useState<Awaited<ReturnType<typeof patientsBySerial>>>([]);
  const [uuTien, setUuTien] = useState<string | null>('0');
  const [gioiThieu, setGioiThieu] = useState<string | null>(null);
  const [dsGioiThieu, setDsGioiThieu] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    if (!site?.cskcbCode) return;
    dmList(site.cskcbCode, 'nguoi-gioi-thieu')
      .then((r) => setDsGioiThieu(r.rows.filter((x) => !x.an).map((x) => ({ value: x.ma, label: `${x.ma} · ${x.ten}` }))))
      .catch(() => setDsGioiThieu([]));
  }, [site?.cskcbCode]);
  const [lyDoVaoVien, setLyDoVaoVien] = useState<string | null>('kham');
  /** MA_DOITUONG_KCB — DMDC đối tượng đến KBCB (WinSoft DMDC_DOITUONG_KCB) */
  const [maDoiTuongKcb, setMaDoiTuongKcb] = useState<string | null>(null);
  const [doiTuongKcbList, setDoiTuongKcbList] = useState<DmdcEntry[]>(DMDC_DOITUONG_FALLBACK);
  useEffect(() => {
    loadDmdc(medplum, DMDC_DOITUONG_KCB_SYSTEM, DMDC_DOITUONG_FALLBACK)
      .then(setDoiTuongKcbList)
      .catch(() => undefined);
  }, [medplum]);
  // Kiểm tra thẻ ngay khi nhập (WinSoft kiểm tra lúc rời ô số thẻ)
  const cardCheck = useMemo(
    () =>
      doiTuong === '1' && maThe.trim()
        ? checkBhytCard({ maThe, maDkbd: maDkbd || site?.cskcbCode, gtTu: theTu || undefined, gtDen: theDen || undefined, maCskcb: site?.cskcbCode })
        : undefined,
    [doiTuong, maThe, maDkbd, theTu, theDen, site?.cskcbCode]
  );
  useEffect(() => {
    if (cardCheck?.goiYDoiTuongKcb) setMaDoiTuongKcb((v) => v || cardCheck.goiYDoiTuongKcb || null);
  }, [cardCheck?.goiYDoiTuongKcb]);

  // ---- Tài khoản WinSoft: tiếp đón ghi thẳng DB WinSoft qua SP WinSoft (danh mục cũng lấy từ DB WinSoft)
  const wsMenu = useWinsoftMenu();
  const wsMode = !!wsMenu.allowed;
  const [wsDm, setWsDm] = useState<WsTiepDonDm>();
  const [wsDmErr, setWsDmErr] = useState<string>();
  const [wsObject, setWsObject] = useState<string | null>(null);
  const [wsPatientType, setWsPatientType] = useState<string | null>('1');
  const [wsServices, setWsServices] = useState<WsService[]>([]);
  const [wsService, setWsService] = useState<string | null>(null);
  const [wsRooms, setWsRooms] = useState<WsRoom[]>([]);
  const [wsRoom, setWsRoom] = useState<string | null>(null);
  /** Object_Priority của WinSoft — mặc định 1 (thường) */
  const [wsPriority, setWsPriority] = useState<string | null>('1');
  /** Mã BN WinSoft khi chọn BN cũ (trống = BN mới, WinSoft sinh mã) */
  const [wsPatientCode, setWsPatientCode] = useState<string>();
  /** Ngày sinh điền sẵn khi chọn BN cũ (chỉ có năm) — không đổi thì không ghi đè ngày sinh trên WinSoft */
  const wsPickedBirth = useRef<string>('');
  const [wsFind, setWsFind] = useState('');
  const [wsFound, setWsFound] = useState<LegacyPatientRow[]>([]);
  const [wsFinding, setWsFinding] = useState(false);
  useEffect(() => {
    if (!wsMode || !site?.cskcbCode) return;
    wsTiepDonDm(site.cskcbCode)
      .then((d) => {
        setWsDm(d);
        setWsDmErr(undefined);
        setWsObject((v) => v || String(d.objects.find((o) => !o.card)?.code ?? d.objects[0]?.code ?? ''));
        if (d.doiTuongKcb.length) setDoiTuongKcbList(d.doiTuongKcb.map((x) => ({ code: x.code, display: x.name.replace(/^[\d.]+\s*-\s*/, '') })));
      })
      .catch((e: Error) => setWsDmErr(e.message));
  }, [wsMode, site?.cskcbCode]);
  // Đối tượng → công khám (như WinSoft lkDoituong_EditValueChanged: đối tượng có thẻ thì bật khối BHYT)
  useEffect(() => {
    if (!wsMode || !site?.cskcbCode || !wsObject) return;
    const o = wsDm?.objects.find((x) => String(x.code) === wsObject);
    setDoiTuong(o?.card ? '1' : '2');
    setWsService(null);
    setWsRooms([]);
    setWsRoom(null);
    wsTiepDonServices(site.cskcbCode, Number(wsObject))
      .then(setWsServices)
      .catch((e: Error) => showNotification({ color: 'red', title: 'Công khám', message: e.message }));
  }, [wsMode, site?.cskcbCode, wsObject, wsDm]);
  // Công khám → phòng khám được phép (LoadDepartmentFilter), 1 phòng thì chọn luôn
  useEffect(() => {
    if (!wsMode || !site?.cskcbCode) return;
    const sv = wsServices.find((x) => x.code === wsService);
    setWsRoom(null);
    if (!sv) {
      setWsRooms([]);
      return;
    }
    wsTiepDonRooms(site.cskcbCode, sv.departments)
      .then((rows) => {
        setWsRooms(rows);
        if (rows.length === 1) setWsRoom(rows[0].code);
      })
      .catch((e: Error) => showNotification({ color: 'red', title: 'Phòng khám', message: e.message }));
  }, [wsMode, site?.cskcbCode, wsService, wsServices]);

  const wsFindPatient = async (): Promise<void> => {
    if (!site?.cskcbCode || wsFind.trim().length < 2) return;
    setWsFinding(true);
    try {
      const r = await legacyPatientsSearch({ cskcbCode: site.cskcbCode, q: wsFind.trim() });
      setWsFound(r.rows || []);
      if (!r.rows?.length) showNotification({ color: 'orange', message: 'Không thấy BN trên DB WinSoft' });
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setWsFinding(false);
    }
  };
  const wsPick = (r: LegacyPatientRow): void => {
    setWsPatientCode(String(r.patientCode || '').trim() || undefined);
    wsPickedBirth.current = r.birthYear ? `${r.birthYear}-01-01` : '';
    setPatient((p) => ({
      ...p,
      selectedId: undefined,
      fullName: String(r.patientName || '').trim(),
      cccd: String(r.cmnd || '').trim(),
      phone: String(r.mobile || '').trim(),
      address: String(r.address || '').trim(),
      gender: Number(r.gender) === 1 ? 'male' : Number(r.gender) === 0 ? 'female' : 'unknown',
      birthDate: wsPickedBirth.current,
    }));
    setWsFound([]);
  };

  const [todayCount, setTodayCount] = useState<number | null>(null);
  const [history, setHistory] = useState<Encounter[]>([]);
  const [deptStats, setDeptStats] = useState<LegacyDeptStatRow[]>([]);
  const [todayQueue, setTodayQueue] = useState<LegacyQueueRow[]>([]);
  const [legacyBusy, setLegacyBusy] = useState(false);
  const [legacyErr, setLegacyErr] = useState<string>();

  // KSK
  const [hinhThuc, setHinhThuc] = useState<string | null>('dinh-ky');
  const [bieuMau, setBieuMau] = useState<string | null>('03');
  const [lyDoKsk, setLyDoKsk] = useState('');
  const [ngheNghiep, setNgheNghiep] = useState('');
  const [noiLamViec, setNoiLamViec] = useState('');
  const [tenCongTy, setTenCongTy] = useState('');
  const [soHopDong, setSoHopDong] = useState('');
  const [maNvCty, setMaNvCty] = useState('');
  const [nguonChiTra, setNguonChiTra] = useState<string | null>('cong-ty');

  useEffect(() => {
    setBieuMau(suggestBieuMau(patient.birthDate || undefined));
  }, [patient.birthDate]);

  // Đồng bộ phòng/BS từ modal WinSoft Chonphongkham (chỉ khi id là FHIR Location)
  useEffect(() => {
    if (!site?.cskcbCode) return;
    const ws = readWorkStation(site.cskcbCode, 'tiep-don');
    if (!ws) return;
    if (
      ws.locationId &&
      locations.some((l) => l.id === ws.locationId)
    ) {
      setLocationId(ws.locationId);
    }
    if (ws.performerId) setPractitionerId(ws.performerId);
  }, [site?.cskcbCode, setLocationId, locations]);

  useEffect(() => {
    if (!site?.organizationId) {
      setDoctors([]);
      setPractitionerId(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await listSiteDoctors(medplum, site, locationId);
        if (cancelled) return;
        setDoctors(list.map((d) => ({ value: d.id, label: d.label })));
        setPractitionerId((prev) => {
          if (prev && list.some((d) => d.id === prev)) return prev;
          const ws = site.cskcbCode ? readWorkStation(site.cskcbCode, 'tiep-don') : null;
          if (ws?.performerId && list.some((d) => d.id === ws.performerId)) {
            return ws.performerId;
          }
          return list[0]?.id || null;
        });
      } catch {
        if (!cancelled) {
          setDoctors([]);
          setPractitionerId(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site, locationId]);

  /** TiepNhan_ThongKeNhanh — số đợt khám hôm nay tại cơ sở */
  const reloadTodayStats = useCallback(async () => {
    if (!site?.organizationId) {
      setTodayCount(null);
      return;
    }
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    try {
      const bundle = await medplum.search('Encounter', {
        date: `ge${start.toISOString()}`,
        _compartment: `Organization/${site.organizationId}`,
        _count: 0,
        _total: 'accurate',
      });
      setTodayCount(bundle.total ?? 0);
    } catch {
      setTodayCount(null);
    }
  }, [medplum, site?.organizationId]);

  useEffect(() => {
    void reloadTodayStats();
  }, [reloadTodayStats]);

  /** WinSoft cột phải: thống kê phòng + danh sách BN hôm nay (L1 SQL). */
  const reloadLegacyPanel = useCallback(async () => {
    if (!site?.cskcbCode) {
      setDeptStats([]);
      setTodayQueue([]);
      return;
    }
    setLegacyBusy(true);
    try {
      const conn = getLegacyConnForRequest(site.cskcbCode);
      const [stats, queue] = await Promise.all([
        legacyDeptStatsToday({ ...conn, cskcbCode: site.cskcbCode }),
        legacyQueueToday({ ...conn, cskcbCode: site.cskcbCode }),
      ]);
      if (stats.ok) setDeptStats(stats.rows || []);
      setLegacyErr(stats.ok ? undefined : stats.error);
      if (queue.ok) {
        setTodayQueue(queue.rows || []);
        if (queue.totalToday != null) setTodayCount(queue.totalToday);
      }
    } catch (err) {
      setLegacyErr((err as Error).message);
            /* gateway / SQL không sẵn — giữ FHIR count */
    } finally {
      setLegacyBusy(false);
    }
  }, [site?.cskcbCode]);

  useEffect(() => {
    void reloadLegacyPanel();
    const t = window.setInterval(() => void reloadLegacyPanel(), 20000);
    return () => window.clearInterval(t);
  }, [reloadLegacyPanel]);

  /** KB_ShowHistoryReceive — lịch sử tiếp đón gần đây của BN */
  useEffect(() => {
    if (!patient.selectedId || !site?.organizationId) {
      setHistory([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await medplum.searchResources('Encounter', {
          subject: `Patient/${patient.selectedId}`,
          _compartment: `Organization/${site.organizationId}`,
          _sort: '-date',
          _count: 5,
        });
        if (!cancelled) setHistory(list);
      } catch {
        if (!cancelled) setHistory([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, patient.selectedId, site?.organizationId]);

  /** frmHis_KiemTra_QRCCCD — ghi nhật ký quét (p_BHYT_Log_CheckOnline_IU), báo quét lặp trong ngày */
  const logQr = (x: QrLogInput): void => {
    if (!site?.cskcbCode) return;
    qrLogSave(site.cskcbCode, x)
      .then((r) => {
        if (r.lan_trong_ngay > 1) showNotification({ color: 'orange', message: `${x.loai === 'cccd' ? 'CCCD' : 'Thẻ BHYT'} ${x.soGiayTo} đã quét ${r.lan_trong_ngay} lần trong ngày` });
      })
      .catch((e: Error) => showNotification({ color: 'red', title: 'Nhật ký QR', message: e.message }));
  };
  const applyQr = (input?: string): void => {
    const raw = (input ?? qrRaw).trim();
    if (!raw) return;
    const cccd = parseCccdQr(raw);
    if (cccd) {
      setPatient((p) => ({
        ...p,
        selectedId: undefined,
        fullName: cccd.fullName || p.fullName,
        cccd: cccd.cccd,
        birthDate: cccd.birthDate || p.birthDate,
        gender: cccd.gender,
        address: cccd.address || p.address,
      }));
      logQr({
        loai: 'cccd',
        soGiayTo: cccd.cccd,
        hoTen: cccd.fullName,
        ngaySinh: cccd.birthDate ? cccd.birthDate.split('-').reverse().join('') : undefined,
        gioiTinh: cccd.gender === 'male' ? 'Nam' : cccd.gender === 'female' ? 'Nữ' : undefined,
        diaChi: cccd.address,
        ngayCap: cccd.issueDate ? cccd.issueDate.split('-').reverse().join('') : undefined,
      });
      showNotification({ color: 'teal', message: 'Đã điền từ QR CCCD (His_KiemTra_QRCCCD)' });
      setQrRaw('');
      return;
    }
    const bhyt = parseBhytQr(raw);
    if (bhyt) {
      setDoiTuong('1');
      setMaThe(bhyt.maThe);
      if (bhyt.maDkbd) setMaDkbd(bhyt.maDkbd);
      if (bhyt.validFrom) setTheTu(bhyt.validFrom);
      if (bhyt.validTo) setTheDen(bhyt.validTo);
      if (bhyt.fullName) {
        setPatient((p) => ({
          ...p,
          fullName: bhyt.fullName || p.fullName,
          birthDate: bhyt.birthDate || p.birthDate,
          gender: bhyt.gender || p.gender,
        }));
      }
      const hetHan = !!bhyt.validTo && bhyt.validTo < new Date().toISOString().slice(0, 10);
      logQr({
        loai: 'bhyt',
        soGiayTo: bhyt.maThe,
        hoTen: bhyt.fullName,
        ngaySinh: bhyt.birthDate ? bhyt.birthDate.split('-').reverse().join('') : undefined,
        ketQua: hetHan ? 'canh-bao' : 'hop-le',
        ghiChu: [bhyt.maDkbd && `ĐKBĐ ${bhyt.maDkbd}`, hetHan && `Thẻ hết hạn ${bhyt.validTo}`].filter(Boolean).join(' · ') || undefined,
      });
      showNotification({ color: 'teal', message: 'Đã điền từ QR thẻ BHYT (His_QuetBHYT_CCCD)' });
      setQrRaw('');
      return;
    }
    showNotification({
      color: 'orange',
      message: 'Không nhận dạng được QR — dán chuỗi CCCD (có dấu |) hoặc mã thẻ BHYT',
    });
  };

  const saveKcb = useCallback(async (): Promise<void> => {
    if (!site || !patient.fullName.trim() || !doiTuong) {
      showNotification({ color: 'red', message: 'Nhập họ tên và đối tượng' });
      return;
    }
    if (!locationReady) {
      showNotification({ color: 'yellow', message: 'Đang tải danh mục phòng…' });
      return;
    }
    if (!locationId) {
      showNotification({
        color: 'red',
        message: 'Chọn phòng khám — hoặc chạy npm run seed:orgs',
      });
      return;
    }
    if (!examServiceCode) {
      showNotification({ color: 'red', message: 'Chọn dịch vụ khám' });
      return;
    }
    if (doiTuong === '1') {
      const err = cardCheck?.issues.find((i) => i.level === 'error');
      if (!cardCheck || err) {
        showNotification({ color: 'red', title: 'Thẻ BHYT', message: err?.message || 'Nhập số thẻ BHYT' });
        return;
      }
      if (!maDoiTuongKcb) {
        showNotification({ color: 'red', title: 'Thẻ BHYT', message: 'Chọn mã đối tượng đến KCB (MA_DOITUONG_KCB)' });
        return;
      }
    }
    // KB_ShowHistoryReceive: BN đã có lượt khám hôm nay chưa kết thúc → hỏi trước khi tạo lượt mới
    const d0 = new Date().toDateString();
    const todays = history.filter(
      (e) => e.period?.start && new Date(e.period.start).toDateString() === d0 && !['cancelled', 'entered-in-error', 'finished'].includes(e.status)
    );
    if (todays.length && !dupOk.current) {
      setDupToday(todays);
      return;
    }
    dupOk.current = false;
    setSaving(true);
    try {
      const doctorLabel = doctors.find((d) => d.value === practitionerId)?.label;
      const result = await receivePatient(medplum, {
        site,
        fullName: patient.fullName,
        cccd: patient.cccd.trim() || undefined,
        birthDate: patient.birthDate || undefined,
        gender: (patient.gender as 'male' | 'female' | 'other' | 'unknown') || 'unknown',
        phone: patient.phone.trim() || undefined,
        address: patient.address?.trim() || undefined,
        doiTuong: doiTuong as '1' | '2' | '3',
        locationId,
        practitionerId: practitionerId || undefined,
        practitionerDisplay: doctorLabel,
        examServiceCode,
        chiefComplaint: vitalsForm.chiefComplaint.trim() || undefined,
        lyDoVaoVien: lyDoVaoVien || undefined,
        uuTien: uuTien || '0',
        gioiThieu: gioiThieu ? { ma: gioiThieu, ten: dsGioiThieu.find((d) => d.value === gioiThieu)?.label.split(' · ').slice(1).join(' · ') || gioiThieu } : undefined,
        vitals: hasAnyVital(vitalsForm) ? vitalsFromForm(vitalsForm) : undefined,
        patientId: patient.selectedId,
        bhyt:
          doiTuong === '1'
            ? {
                maThe: cardCheck?.maThe || maThe.trim(),
                maDkbd: cardCheck?.maDkbd || maDkbd.trim() || site.cskcbCode,
                validFrom: theTu || undefined,
                validTo: theDen || undefined,
                maDoiTuongKcb: maDoiTuongKcb || undefined,
                maDoiTuongKcbText: doiTuongKcbList.find((d) => d.code === maDoiTuongKcb)?.display,
                traiTuyen: isTraiTuyen(maDoiTuongKcb || undefined, doiTuongKcbList),
                maLoaiKcb: '01',
              }
            : undefined,
      });
      const roomName = clinicOptions.find((l) => l.id === locationId)?.name || locationId;
      const maLk = result.encounter.identifier?.find(
        (i) => i.system === 'https://viethuong.vn/fhir/sid/xml130-malik'
      )?.value;
      setLastMsg(
        `KCB · STT ${result.stt} · ${roomName}` +
          (doctorLabel ? ` · BS ${doctorLabel}` : '') +
          (result.thongTuyen ? ` · ${result.thongTuyen.message}` : '') +
          (maLk ? ` · check-in MA_LK ${maLk}` : '')
      );
      showNotification({
        color: 'teal',
        title: `STT ${result.stt}`,
        message: `Đã tiếp đón → ${roomName}`,
      });
      try {
        openPrintHtml(
          renderSttHtml({
            cskcbName: site.organizationRef.display || 'Việt Hương',
            stt: result.stt,
            patientName: patient.fullName.trim(),
            room: roomName,
            kind: 'KCB',
          })
        );
      } catch {
        /* popup blocked */
      }
      setPatient(emptyPatient());
      setVitalsForm(emptyVitalsForm());
      setMaThe('');
      setMaDoiTuongKcb(null);
      setUuTien('0');
      setGioiThieu(null);
      setLyDoVaoVien('kham');
      void reloadTodayStats();
      void reloadLegacyPanel();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  }, [
    site,
    patient,
    doiTuong,
    locationReady,
    locationId,
    examServiceCode,
    doctors,
    practitionerId,
    medplum,
    vitalsForm,
    lyDoVaoVien,
    uuTien,
    maThe,
    maDkbd,
    theTu,
    theDen,
    cardCheck,
    maDoiTuongKcb,
    doiTuongKcbList,
    clinicOptions,
    reloadTodayStats,
    reloadLegacyPanel,
    history,
  ]);

  /** Tài khoản WinSoft: Lưu = SP WinSoft (pro_GetPatientCode → … → pro_Ins_SuggestedServiceReceipt + hàng đợi). */
  const saveWinsoft = async (): Promise<void> => {
    if (!site?.cskcbCode) return;
    const name = patient.fullName.trim();
    const errs: string[] = [];
    if (!name) errs.push('Nhập họ tên');
    if (patient.gender !== 'male' && patient.gender !== 'female') errs.push('Chọn giới tính');
    if (!/^\d{4}/.test(patient.birthDate || '')) errs.push('Nhập ngày/năm sinh');
    if (!wsObject) errs.push('Chọn đối tượng');
    if (!wsService || !wsRoom) errs.push('Chọn công khám và phòng khám');
    const card = wsDm?.objects.find((o) => String(o.code) === wsObject)?.card;
    if (card) {
      const err = cardCheck?.issues.find((i) => i.level === 'error');
      if (!cardCheck || err) errs.push(err?.message || 'Nhập số thẻ BHYT');
      if (!theTu || !theDen) errs.push('Nhập hạn thẻ BHYT');
      if (!maDoiTuongKcb) errs.push('Chọn mã đối tượng đến KCB');
    }
    if (errs.length) {
      showNotification({ color: 'red', title: 'Tiếp đón', message: errs.join(' · ') });
      return;
    }
    const [y, m, d] = (patient.birthDate || '').split('-');
    // BN cũ không sửa ngày sinh → giữ ngày sinh đang có trên WinSoft
    const birthUnchanged = !!wsPatientCode && patient.birthDate === wsPickedBirth.current;
    const tuyen = isTraiTuyen(maDoiTuongKcb || undefined, doiTuongKcbList);
    setSaving(true);
    try {
      const r = await wsTiepDonSave(site.cskcbCode, {
        patient: {
          ...(wsPatientCode ? { PatientCode: wsPatientCode } : {}),
          PatientName: name,
          PatientGender: patient.gender === 'male' ? 1 : 0,
          ...(birthUnchanged ? {} : { PatientBirthyear: Number(y), ...(m && d ? { PatientBirthday: `${d}/${m}/${y}` } : {}) }),
          PatientAddress: patient.address?.trim() || '',
          PatientMobile: patient.phone.trim(),
          CMND: patient.cccd.trim(),
          IDTypeReceive: 1,
        },
        receive: {
          DepartmentCode: wsRoom as string,
          ObjectCode: Number(wsObject),
          PatientType: Number(wsPatientType || 1),
          Reason: vitalsForm.chiefComplaint.trim(),
          MA_LOAI_KCB: '01',
          ObjectPriorityID: Number(wsPriority || 1),
          // Không chọn → gateway suy như WinSoft ('' không thẻ, '1.1' thẻ ĐKBĐ tại cơ sở, '1.11' nơi khác)
          ...(card && maDoiTuongKcb ? { MA_DOITUONG_KCB: maDoiTuongKcb } : {}),
        },
        ...(card && cardCheck
          ? {
              bhyt: {
                Serial: cardCheck.maThe,
                KCBBDCodeFull: cardCheck.maDkbd || site.cskcbCode,
                StartDate: theTu,
                EndDate: theDen,
                TraiTuyen: tuyen ? 1 : 0,
                Rate: (tuyen ? cardCheck.rateFalse : cardCheck.rateTrue) ?? 0,
              },
            }
          : {}),
        services: [{ ServiceCode: wsService as string, DepartmentCode: wsRoom as string }],
        capCuu: (wsDm?.priorities || []).some((x) => String(x.code) === wsPriority && x.short === 'CC'),
      });
      const room = wsRooms.find((x) => x.code === wsRoom);
      setLastMsg(`WinSoft · Mã BN ${r.patientCode}${r.newPatient ? ' (mới)' : ''} · ${r.referenceCode} · ${room?.label || wsRoom}${r.source === 'copy' ? ' · bản sao' : ''}`);
      showNotification({ color: 'teal', title: `Đã tiếp đón · ${r.patientCode}`, message: `→ ${room?.name || wsRoom}` });
      try {
        openPrintHtml(renderSttHtml({ cskcbName: site.organizationRef.display || 'Việt Hương', stt: r.patientCode, patientName: name, room: room?.name || String(wsRoom), kind: 'KCB' }));
      } catch {
        /* popup blocked */
      }
      setPatient(emptyPatient());
      setVitalsForm(emptyVitalsForm());
      setWsPatientCode(undefined);
      setWsPriority('1');
      setMaThe('');
      setMaDoiTuongKcb(null);
      setWsService(null);
      void reloadLegacyPanel();
    } catch (e) {
      showNotification({ color: 'red', title: 'Không lưu được vào DB WinSoft', message: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };
  const doSaveKcb = (): void => void (wsMode ? saveWinsoft() : saveKcb());

  // Phím tắt WinSoft: F5 lưu · F2 focus QR/tìm
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'F5') {
        e.preventDefault();
        if (tab === 'kcb') doSaveKcb();
      }
      if (e.key === 'F2') {
        e.preventDefault();
        searchFocusRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, saveKcb, wsMode, saveWinsoft]);

  const saveKsk = async (): Promise<void> => {
    if (!site || !patient.fullName.trim() || !hinhThuc || !bieuMau) {
      showNotification({
        color: 'red',
        message: 'Nhập họ tên, chọn hình thức KSK và biểu mẫu',
      });
      return;
    }
    if (!locationReady || !locationId) {
      showNotification({ color: 'red', message: 'Chọn phòng khám' });
      return;
    }
    setSaving(true);
    try {
      const result = await receiveKskPatient(medplum, {
        site,
        fullName: patient.fullName,
        cccd: patient.cccd.trim() || undefined,
        birthDate: patient.birthDate || undefined,
        gender: (patient.gender as 'male' | 'female' | 'other' | 'unknown') || 'unknown',
        phone: patient.phone.trim() || undefined,
        locationId,
        patientId: patient.selectedId,
        hinhThuc: hinhThuc as KskHinhThuc,
        bieuMau: bieuMau as KskBieuMau,
        lyDoKsk: lyDoKsk.trim() || undefined,
        chiefComplaint: vitalsForm.chiefComplaint.trim() || lyDoKsk.trim() || undefined,
        vitals: hasAnyVital(vitalsForm) ? vitalsFromForm(vitalsForm) : undefined,
        ngheNghiep: ngheNghiep.trim() || undefined,
        noiLamViec: noiLamViec.trim() || undefined,
        tenCongTy: tenCongTy.trim() || undefined,
        soHopDong: soHopDong.trim() || undefined,
        maNhanVienCty: maNvCty.trim() || undefined,
        nguonChiTra: nguonChiTra || undefined,
      });
      const roomName = clinicOptions.find((l) => l.id === locationId)?.name || locationId;
      setLastMsg(`KSK · STT ${result.stt} · mẫu ${bieuMau} · ${roomName}`);
      showNotification({
        color: 'teal',
        title: `STT ${result.stt}`,
        message: 'Đã tiếp đón khám sức khỏe',
      });
      setPatient(emptyPatient());
      setVitalsForm(emptyVitalsForm());
      setLyDoKsk('');
      setMaNvCty('');
      void reloadTodayStats();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  // Hook phải đứng trước mọi lệnh return sớm (lỗi "Rendered more hooks" khi cơ sở nạp xong)
  const deptTotals = useMemo(() => {
    let chua = 0;
    let da = 0;
    let tong = 0;
    for (const r of deptStats) {
      chua += Number(r.chua) || 0;
      da += Number(r.da) || 0;
      tong += Number(r.tong) || 0;
    }
    return { chua, da, tong };
  }, [deptStats]);

  if (siteLoading) {
    return <Text>Đang tải cơ sở…</Text>;
  }

  if (!site?.organizationId) {
    return (
      <Alert color="orange" title="Chưa có cơ sở">
        Đăng nhập user gắn cơ sở, hoặc QT hệ thống chọn cơ sở trên trang chủ.
      </Alert>
    );
  }

  const roomSelect = (
    <Select
      label="Ph.Khám"
      size="xs"
      data={clinicOptions.map((loc) => ({
        value: loc.id as string,
        label: locationSelectLabel(loc, site),
      }))}
      value={locationId}
      onChange={setLocationId}
      required
      searchable
      nothingFoundMessage="Chưa có phòng — seed:orgs"
    />
  );

  const doctorSelect = (
    <Group gap={4} align="flex-end" wrap="nowrap">
      <Select label="Bác sĩ" size="xs" style={{ flex: 1 }} data={doctors} value={practitionerId} onChange={setPractitionerId} searchable clearable />
      <Button size="xs" variant="default" px={6} title="Chọn bác sĩ theo lịch làm việc" onClick={() => setTool('bs-lich')}>
        Lịch
      </Button>
    </Group>
  );

  const resetForm = (): void => {
    setPatient(emptyPatient());
    setVitalsForm(emptyVitalsForm());
    setMaThe('');
    setMaDoiTuongKcb(null);
    setQrRaw('');
    setUuTien('0');
    setGioiThieu(null);
    setLyDoVaoVien('kham');
    setLastMsg(undefined);
  };

  return (
    <Stack gap="sm">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <div>
          <Title order={3}>Tiếp nhận — {site.organizationRef.display}</Title>
          <Text size="xs" c="dimmed">
            WinSoft His_TiepDon · F2 tìm/QR · F5 Lưu+STT · {todayCount ?? '—'} lượt hôm nay
          </Text>
        </div>
        <Group gap="xs">
          <Button size="xs" variant="light" loading={legacyBusy} onClick={() => void reloadLegacyPanel()}>
            Làm mới ĐK
          </Button>
          <Button size="xs" variant="light" onClick={() => window.open('/lcd', '_blank')}>
            LCD
          </Button>
          <Button size="xs" variant="default" onClick={() => navigate('/hang-doi')}>
            Hàng đợi
          </Button>
        </Group>
      </Group>

      {lastMsg && (
        <Alert color="teal" py="xs">
          {lastMsg}
        </Alert>
      )}

      {/* Layout 3 cột giống WinSoft S3 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 1fr) minmax(320px, 1.2fr) minmax(280px, 1fr)',
          gap: 8,
          alignItems: 'start',
        }}
      >
        {/* Cột 1 — TT HÀNH CHÍNH */}
        <Paper withBorder p="sm" radius="sm">
          <Text fw={700} size="sm" mb="xs" tt="uppercase">
            TT Hành chính
          </Text>
          <Stack gap="xs">
            <Textarea
              ref={searchFocusRef}
              size="xs"
              label="QR CCCD / BHYT (F2)"
              placeholder="Quét hoặc dán chuỗi…"
              minRows={2}
              value={qrRaw}
              onChange={(e) => setQrRaw(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  applyQr();
                }
              }}
            />
            <Group gap={4}>
              <Button size="compact-xs" variant="light" onClick={() => applyQr()}>
                Áp dụng QR
              </Button>
              <Button size="compact-xs" variant="default" onClick={() => setTool('quet')}>
                Quét BHYT/CCCD
              </Button>
              <Button size="compact-xs" variant="default" onClick={() => setTool('hen')}>
                DS hẹn online
              </Button>
              <Button size="compact-xs" variant="default" disabled={!patient.selectedId} title="Chọn người bệnh cũ trước (người bệnh mới: lưu đăng ký rồi chụp)" onClick={() => setTool('anh-bn')}>
                Chụp hình BN
              </Button>
              <Button size="compact-xs" variant="default" disabled={!patient.selectedId} onClick={() => setTool('van-ban')}>
                Chụp văn bản
              </Button>
            </Group>
            {wsMode && (
              <Stack gap={4}>
                <Group gap={4} align="flex-end" wrap="nowrap">
                  <TextInput
                    size="xs"
                    style={{ flex: 1 }}
                    label="Tìm BN trên DB WinSoft"
                    placeholder="Mã BN / tên / CCCD / SĐT"
                    value={wsFind}
                    onChange={(e) => setWsFind(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void wsFindPatient();
                    }}
                  />
                  <Button size="xs" loading={wsFinding} onClick={() => void wsFindPatient()}>
                    Tìm
                  </Button>
                </Group>
                {wsPatientCode ? (
                  <Group gap={4}>
                    <Badge size="sm" color="teal">BN cũ · {wsPatientCode}</Badge>
                    <Button size="compact-xs" variant="subtle" onClick={() => setWsPatientCode(undefined)}>
                      Bỏ chọn (BN mới)
                    </Button>
                  </Group>
                ) : (
                  <Text size="xs" c="dimmed">
                    BN mới — WinSoft tự sinh mã khi lưu
                  </Text>
                )}
                {wsFound.length > 0 && (
                  <ScrollArea h={140}>
                    <Table striped highlightOnHover fz="xs">
                      <Table.Tbody>
                        {wsFound.map((r) => (
                          <Table.Tr key={r.patientCode} style={{ cursor: 'pointer' }} onClick={() => wsPick(r)}>
                            <Table.Td>{r.patientCode}</Table.Td>
                            <Table.Td>{r.patientName}</Table.Td>
                            <Table.Td>{r.birthYear}</Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
                  </ScrollArea>
                )}
              </Stack>
            )}
            <PatientIntakeFields value={patient} onChange={setPatient} />
            {history.length > 0 && (
              <Stack gap={4}>
                <Text size="xs" fw={600}>
                  Lịch sử tiếp đón
                </Text>
                <ScrollArea h={120}>
                  {history.map((enc) => (
                    <Text
                      key={enc.id}
                      size="xs"
                      style={{ cursor: 'pointer' }}
                      c="blue"
                      onClick={() => enc.id && navigate(`/kham/${enc.id}`)}
                    >
                      {enc.period?.start
                        ? new Date(enc.period.start).toLocaleDateString('vi-VN')
                        : enc.id}
                    </Text>
                  ))}
                </ScrollArea>
              </Stack>
            )}
          </Stack>
        </Paper>

        {/* Cột 2 — Công khám */}
        <Paper withBorder p="sm" radius="sm">
          <Tabs value={tab} onChange={setTab}>
            <Tabs.List>
              <Tabs.Tab value="kcb">Công khám</Tabs.Tab>
              {showKsk && <Tabs.Tab value="ksk">KSK</Tabs.Tab>}
            </Tabs.List>

            <Tabs.Panel value="kcb" pt="xs">
              <Stack gap="xs">
                {wsMode && (
                  <Badge size="sm" variant="light" color={wsDmErr ? 'red' : 'teal'}>
                    {wsDmErr ? `Danh mục WinSoft: ${wsDmErr}` : 'Lưu thẳng vào DB WinSoft (SP WinSoft)'}
                  </Badge>
                )}
                {wsMode ? (
                  <Group grow align="flex-start">
                    <Select
                      size="xs"
                      label="Đối tượng"
                      required
                      data={(wsDm?.objects || []).map((o) => ({ value: String(o.code), label: o.name }))}
                      value={wsObject}
                      onChange={setWsObject}
                      allowDeselect={false}
                    />
                    <Select
                      size="xs"
                      label="Loại BN"
                      data={(wsDm?.patientTypes || []).map((o) => ({ value: String(o.code), label: o.name }))}
                      value={wsPatientType}
                      onChange={setWsPatientType}
                      allowDeselect={false}
                    />
                  </Group>
                ) : null}
                {wsMode ? (
                  <Group grow align="flex-start">
                    <Select
                      size="xs"
                      label="Công khám"
                      required
                      searchable
                      data={wsServices.map((x) => ({ value: x.code, label: `${x.name} · ${x.price.toLocaleString('vi-VN')}đ` }))}
                      value={wsService}
                      onChange={setWsService}
                      nothingFoundMessage="Đối tượng này chưa có công khám"
                    />
                    <Select
                      size="xs"
                      label="Phòng khám"
                      required
                      data={wsRooms.map((x) => ({ value: x.code, label: x.doctor ? `${x.label} · BS ${x.doctor}` : x.label }))}
                      value={wsRoom}
                      onChange={setWsRoom}
                      nothingFoundMessage="Chọn công khám trước"
                    />
                  </Group>
                ) : null}
                <Group grow align="flex-start" display={wsMode ? 'none' : undefined}>
                  <Select
                    size="xs"
                    label="Đối tượng"
                    data={[
                      { value: '1', label: 'BHYT' },
                      { value: '2', label: 'Dịch vụ' },
                      { value: '3', label: 'Miễn phí' },
                    ]}
                    value={doiTuong}
                    onChange={setDoiTuong}
                    required
                  />
                  <Select
                    size="xs"
                    label="DV khám"
                    data={examServiceSelectData()}
                    value={examServiceCode}
                    onChange={setExamServiceCode}
                    required
                    searchable
                  />
                </Group>
                {doiTuong === '1' && (
                  <Group grow>
                    <TextInput
                      size="xs"
                      label="Số thẻ BHYT"
                      required
                      value={maThe}
                      onChange={(e) => setMaThe(e.currentTarget.value)}
                      onBlur={() => {
                        patientsBySerial(medplum, site.organizationId || undefined, maThe)
                          .then((rows) => {
                            if (rows.length > 1 || (rows.length === 1 && rows[0].id !== patient.selectedId)) setSerialRows(rows);
                          })
                          .catch(() => undefined);
                      }}
                    />
                    <TextInput
                      size="xs"
                      label="Nơi ĐK KCB BĐ"
                      value={maDkbd}
                      onChange={(e) => setMaDkbd(e.currentTarget.value)}
                      placeholder={site.cskcbCode || ''}
                    />
                  </Group>
                )}
                {doiTuong === '1' && (
                  <Group grow>
                    <TextInput
                      size="xs"
                      label="Từ ngày"
                      type="date"
                      value={theTu}
                      onChange={(e) => setTheTu(e.currentTarget.value)}
                    />
                    <TextInput
                      size="xs"
                      label="Đến ngày"
                      type="date"
                      value={theDen}
                      onChange={(e) => setTheDen(e.currentTarget.value)}
                    />
                  </Group>
                )}
                {doiTuong === '1' && (
                  <Select
                    size="xs"
                    label="Đối tượng đến KCB (MA_DOITUONG_KCB)"
                    required
                    searchable
                    data={doiTuongKcbList.map((d) => ({ value: d.code, label: `${d.code} · ${d.display}` }))}
                    value={maDoiTuongKcb}
                    onChange={setMaDoiTuongKcb}
                    description={
                      doiTuongKcbList.length <= 1
                        ? 'Chưa nhập danh mục DMDC đối tượng KCB — Danh mục BHYT › Đúng tuyến › Lưu DMDC vào HIS'
                        : undefined
                    }
                    comboboxProps={{ withinPortal: true }}
                  />
                )}
                {doiTuong === '1' && cardCheck ? (
                  <Alert
                    p={6}
                    color={!cardCheck.ok ? 'red' : cardCheck.issues.some((i) => i.level === 'warning') ? 'yellow' : 'teal'}
                    title={
                      <Text size="xs" fw={600}>
                        {cardCheck.ok ? 'Thẻ hợp lệ' : 'Thẻ không hợp lệ'}
                        {cardCheck.rateTrue != null
                          ? ` · mức hưởng ${isTraiTuyen(maDoiTuongKcb || undefined, doiTuongKcbList) ? cardCheck.rateFalse : cardCheck.rateTrue}%`
                          : ''}
                        {cardCheck.nhan ? ` · ${cardCheck.nhan}` : ''}
                      </Text>
                    }
                  >
                    {cardCheck.issues.length ? (
                      <Stack gap={0}>
                        {cardCheck.issues.map((i) => (
                          <Text key={i.message} size="xs" c={i.level === 'error' ? 'red.8' : i.level === 'warning' ? 'orange.8' : 'dimmed'}>
                            • {i.message}
                          </Text>
                        ))}
                      </Stack>
                    ) : (
                      <Text size="xs" c="dimmed">
                        Kiểm tra tại cơ sở — tra cứu cổng BHXH làm ở bước kết nối API.
                      </Text>
                    )}
                  </Alert>
                ) : null}
                {!wsMode && (
                  <Group grow>
                    {roomSelect}
                    {doctorSelect}
                  </Group>
                )}
                <Group grow>
                  {wsMode && wsDm?.priorities?.length ? (
                    <Select
                      size="xs"
                      label="Ưu tiên"
                      data={wsDm.priorities.map((x) => ({ value: String(x.code), label: x.name }))}
                      value={wsPriority}
                      onChange={(v) => setWsPriority(v || '1')}
                    />
                  ) : (
                    <Select
                      size="xs"
                      label="Ưu tiên"
                      data={[...UU_TIEN_OPTIONS]}
                      value={uuTien}
                      onChange={setUuTien}
                    />
                  )}
                  <Select
                    size="xs"
                    label="Lý do vv"
                    data={[...LY_DO_VAO_VIEN]}
                    value={lyDoVaoVien}
                    onChange={setLyDoVaoVien}
                  />
                </Group>
                <Select
                  size="xs"
                  label="Người giới thiệu"
                  placeholder="(không)"
                  data={dsGioiThieu}
                  value={gioiThieu}
                  onChange={setGioiThieu}
                  searchable
                  clearable
                />
                <VitalsFields value={vitalsForm} onChange={setVitalsForm} />
                <Group gap="xs" wrap="wrap">
                  <Button size="xs" variant="default" onClick={resetForm}>
                    Mới
                  </Button>
                  <Button size="xs" loading={saving} onClick={doSaveKcb}>
                    Lưu + STT (F5)
                  </Button>
                  <Button size="xs" variant="light" onClick={resetForm}>
                    Bỏ qua
                  </Button>
                  <Button size="xs" variant="light" loading={saving} onClick={doSaveKcb}>
                    T.Nhận
                  </Button>
                  <Button size="xs" variant="outline" onClick={() => navigate('/hang-doi')}>
                    STT
                  </Button>
                </Group>
              </Stack>
            </Tabs.Panel>

            {showKsk && (
              <Tabs.Panel value="ksk" pt="xs">
                <Stack gap="xs">
                  <Group grow>
                    <Select
                      size="xs"
                      label="Hình thức"
                      data={KSK_HINH_THUC.map((h) => ({ value: h.value, label: h.label }))}
                      value={hinhThuc}
                      onChange={setHinhThuc}
                      required
                    />
                    <Select
                      size="xs"
                      label="Biểu mẫu"
                      data={KSK_BIEU_MAU.map((b) => ({ value: b.value, label: b.label }))}
                      value={bieuMau}
                      onChange={setBieuMau}
                      required
                    />
                  </Group>
                  {roomSelect}
                  <TextInput
                    size="xs"
                    label="Lý do KSK"
                    value={lyDoKsk}
                    onChange={(e) => setLyDoKsk(e.currentTarget.value)}
                  />
                  <Group grow>
                    <TextInput
                      size="xs"
                      label="Nghề nghiệp"
                      value={ngheNghiep}
                      onChange={(e) => setNgheNghiep(e.currentTarget.value)}
                    />
                    <TextInput
                      size="xs"
                      label="Công ty"
                      value={tenCongTy}
                      onChange={(e) => setTenCongTy(e.currentTarget.value)}
                    />
                  </Group>
                  <Button size="xs" loading={saving} onClick={() => void saveKsk()}>
                    Lưu KSK + STT
                  </Button>
                </Stack>
              </Tabs.Panel>
            )}
          </Tabs>
        </Paper>

        {/* Cột 3 — THÔNG TIN ĐĂNG KÝ */}
        <Paper withBorder p="sm" radius="sm">
          <Group justify="space-between" mb="xs">
            <Text fw={700} size="sm" tt="uppercase">
              Thông tin đăng ký
            </Text>
            <Badge size="sm" variant="light">
              Σ {deptTotals.tong || todayCount || 0}
            </Badge>
          </Group>
          <ScrollArea h={220} mb="sm">
            <Table striped highlightOnHover withTableBorder fz="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Phòng</Table.Th>
                  <Table.Th>Chưa</Table.Th>
                  <Table.Th>Đã</Table.Th>
                  <Table.Th>Tổng</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {deptStats.map((r) => (
                  <Table.Tr key={r.departmentCode || r.departmentName}>
                    <Table.Td>{r.departmentName}</Table.Td>
                    <Table.Td>{r.chua ?? 0}</Table.Td>
                    <Table.Td>{r.da ?? 0}</Table.Td>
                    <Table.Td fw={600}>{r.tong ?? 0}</Table.Td>
                  </Table.Tr>
                ))}
                {deptStats.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="xs">
                        {legacyBusy ? 'Đang tải…' : legacyErr ? `WinSoft: ${legacyErr}` : 'Chưa có thống kê WinSoft (gateway).'}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
                {deptStats.length > 0 && (
                  <Table.Tr>
                    <Table.Td fw={700}>Tổng</Table.Td>
                    <Table.Td fw={700}>{deptTotals.chua}</Table.Td>
                    <Table.Td fw={700}>{deptTotals.da}</Table.Td>
                    <Table.Td fw={700}>{deptTotals.tong}</Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>

          <Text fw={600} size="xs" mb={4}>
            Danh sách BN hôm nay
          </Text>
          <ScrollArea h={280}>
            <Table striped highlightOnHover fz="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>STT</Table.Th>
                  <Table.Th>Mã BN</Table.Th>
                  <Table.Th>Họ tên</Table.Th>
                  <Table.Th>NS</Table.Th>
                  <Table.Th>ĐT</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {todayQueue.slice(0, 80).map((r) => (
                  <Table.Tr
                    key={String(r.patientReceiveId || r.patientCode)}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      if (!r.patientName) return;
                      setPatient({
                        selectedId: undefined,
                        fullName: r.patientName,
                        cccd: r.cmnd || '',
                        birthDate: r.birthYear ? `${r.birthYear}-01-01` : '',
                        gender: r.gender === 0 ? 'female' : r.gender === 1 ? 'male' : 'unknown',
                        phone: r.mobile || '',
                        address: '',
                      });
                      if (/bhyt/i.test(r.objectName || '')) setDoiTuong('1');
                      else if (/dịch vụ|dich vu/i.test(r.objectName || '')) setDoiTuong('2');
                    }}
                  >
                    <Table.Td>{r.stt ?? '—'}</Table.Td>
                    <Table.Td>{r.patientCode}</Table.Td>
                    <Table.Td>{r.patientName}</Table.Td>
                    <Table.Td>{r.birthYear || '—'}</Table.Td>
                    <Table.Td>
                      <Badge size="xs" variant="outline">
                        {r.objectName || '—'}
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
                {todayQueue.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={5}>
                      <Text c="dimmed" size="xs">
                        Chưa có danh sách WinSoft.
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>
      </div>
      <SerialBhytModal
        rows={serialRows}
        onClose={() => setSerialRows([])}
        onSelect={(p) => {
          setPatient({
            selectedId: p.id,
            fullName: p.name?.[0]?.text || [p.name?.[0]?.family, ...(p.name?.[0]?.given || [])].filter(Boolean).join(' '),
            birthDate: p.birthDate || '',
            gender: p.gender || 'unknown',
            phone: p.telecom?.find((t) => t.system === 'phone')?.value || '',
            cccd: p.identifier?.find((id) => id.system === CCCD_SYS)?.value || '',
            address: p.address?.[0]?.text || p.address?.[0]?.line?.join(', ') || '',
          });
          setSerialRows([]);
        }}
      />
      <AnhBenhNhanModal opened={tool === 'anh-bn'} patientId={patient.selectedId} onClose={() => setTool('')} />
      <VanBanModal opened={tool === 'van-ban'} site={site} patient={patient.selectedId ? { reference: `Patient/${patient.selectedId}`, display: patient.fullName } : undefined} onClose={() => setTool('')} />
      <QuetMaModal opened={tool === 'quet'} onClose={() => setTool('')} onScan={(raw) => applyQr(raw)} />
      <HenOnlineModal
        opened={tool === 'hen'}
        onClose={() => setTool('')}
        onSelect={(p, appt) => {
          if (p)
            setPatient({
              selectedId: p.id,
              fullName: p.name?.[0]?.text || [p.name?.[0]?.family, ...(p.name?.[0]?.given || [])].filter(Boolean).join(' '),
              birthDate: p.birthDate || '',
              gender: p.gender || 'unknown',
              phone: p.telecom?.find((t) => t.system === 'phone')?.value || '',
              cccd: p.identifier?.find((id) => id.system === CCCD_SYS)?.value || '',
              address: p.address?.[0]?.text || p.address?.[0]?.line?.join(', ') || '',
            });
          const bs = appt.participant.find((x) => x.actor?.reference?.startsWith('Practitioner/'))?.actor?.reference?.split('/')[1];
          if (bs && doctors.some((d) => d.value === bs)) setPractitionerId(bs);
          setLyDoVaoVien('tai-kham');
          showNotification({ color: 'teal', message: 'Đã nhận lịch hẹn — kiểm tra thông tin rồi Lưu (F5)' });
        }}
      />
      <BacSiLichModal opened={tool === 'bs-lich'} onClose={() => setTool('')} locationId={locationId} onSelect={(id) => setPractitionerId(id)} />
      <Modal opened={dupToday.length > 0} onClose={() => setDupToday([])} title="Bệnh nhân đã tiếp đón trong ngày" size={620}>
        <Text size="xs" mb={6}>
          {patient.fullName} đã có {dupToday.length} lượt khám hôm nay chưa kết thúc. Chọn lượt để mở, hoặc tiếp đón thêm lượt mới.
        </Text>
        <Table withTableBorder fz="xs" highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Giờ</Table.Th>
              <Table.Th>Phòng</Table.Th>
              <Table.Th>Bác sĩ</Table.Th>
              <Table.Th>Trạng thái</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {dupToday.map((e) => (
              <Table.Tr key={e.id} style={{ cursor: 'pointer' }} onClick={() => e.id && navigate(`/kham/${e.id}`)}>
                <Table.Td>{e.period?.start ? new Date(e.period.start).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}</Table.Td>
                <Table.Td>{e.location?.[0]?.location?.display || ''}</Table.Td>
                <Table.Td>{e.participant?.[0]?.individual?.display || ''}</Table.Td>
                <Table.Td>{e.status}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
        <Group justify="flex-end" mt={10}>
          <Button
            size="xs"
            onClick={() => {
              dupOk.current = true;
              setDupToday([]);
              void saveKcb();
            }}
          >
            Tiếp đón thêm lượt mới
          </Button>
          <Button size="xs" variant="default" onClick={() => setDupToday([])}>
            Hủy
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}
