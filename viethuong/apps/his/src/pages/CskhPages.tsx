/**
 * Đợt 9g (lib/cskh-ext):
 *   SmsHenPage        /cskh/sms-hen        frmCSKHListSendSMS + frmKB_SendSMSContent — gửi tin nhắn hẹn tái khám theo lịch hẹn
 *   DsDangKyKhamPage  /cskh/ds-dang-ky     frmCSKH_DSBenhNhanTiepNhan — DS khách hàng đăng ký khám (lượt khám), gửi tin, Excel
 *   GuiHoSoEmailPage  /cskh/gui-ho-so      frmHSBA_SendEmail — gửi hồ sơ khám qua email
 *   LichLamViecPage   /he-thong/lich-lam-viec  frmHis_SchedulesForDoctor — lịch làm việc BS / ĐD / KTV theo tuần × ca
 *   ChiTietHenPage    /lich-hen/:id        frmApp_ChiTietHenKB (+ _CreateControl) — chi tiết lịch hẹn (app / online / tại quầy)
 */
import { Alert, Group, Modal, Select, Text, Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { Appointment, Communication, DiagnosticReport, Encounter, MedicationRequest, Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { cancelAppointment, checkInAppointment } from '../lib/appointment';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { CSKH_SYSTEM } from '../lib/cskh';
import {
  BIEN_SMS,
  CA_LABEL,
  chuanHoaSdt,
  demDaGui,
  dienMau,
  emailOf,
  guiHoSoEmail,
  guiSmsHangLoat,
  hopLeEmail,
  llvCopy,
  llvDs,
  llvSave,
  llvTruc,
  MAU_SMS,
  phoneOf,
  soTinSms,
  toggleCa,
  tomTatHoSo,
  tuanCua,
  type Ca,
  type LlvRow,
  type NguoiNhan,
} from '../lib/cskh-ext';
import { listSiteStaffByRoles } from '../lib/practitioners';
import { DOI_TUONG_SYSTEM } from '../lib/site';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const addDays = (d: string, n: number): string => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const vnDate = (iso?: string): string => (iso ? new Date(Date.parse(iso) + 7 * 3600000).toISOString().slice(0, 10).split('-').reverse().join('/') : '');
const vnTime = (iso?: string): string => (iso ? new Date(Date.parse(iso) + 7 * 3600000).toISOString().slice(11, 16) : '');
const dmy = (s: string): string => s.slice(0, 10).split('-').reverse().join('/');
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const pName = (p?: Patient, fb = ''): string => (p?.name?.[0] ? formatHumanName(p.name[0]) : fb);
const pGender = (p?: Patient): string => (p?.gender === 'male' ? 'Nam' : p?.gender === 'female' ? 'Nữ' : '');
const pCode = (p?: Patient): string => p?.identifier?.[0]?.value || p?.id?.slice(0, 8).toUpperCase() || '';
const diaChi = (p?: Patient): string => p?.address?.[0]?.text || [p?.address?.[0]?.line?.join(' '), p?.address?.[0]?.district, p?.address?.[0]?.city].filter(Boolean).join(', ');
const apptPatient = (a: Appointment): string => a.participant?.find((x) => x.actor?.reference?.startsWith('Patient/'))?.actor?.reference || '';
const apptBs = (a: Appointment): string => a.participant?.find((x) => x.actor?.reference?.startsWith('Practitioner/') || x.type?.some((t) => t.text === 'Bác sĩ'))?.actor?.display || '';
const apptPhong = (a: Appointment): string => a.participant?.find((x) => x.actor?.reference?.startsWith('Location/') || x.type?.some((t) => t.text === 'Phòng'))?.actor?.display || '';
const APPT_TT: Record<string, string> = { proposed: 'Chờ xác nhận', pending: 'Chờ xác nhận', booked: 'Đã đặt', arrived: 'Đã đến', fulfilled: 'Đã khám', cancelled: 'Đã hủy', noshow: 'Không đến' };
type Row = Record<string, unknown> & { _key: string };

function useChon(): [Set<string>, (k: string, on: boolean) => void, (ks: string[]) => void] {
  const [s, set] = useState<Set<string>>(new Set());
  return [
    s,
    (k, on) =>
      set((o) => {
        const n = new Set(o);
        if (on) n.add(k);
        else n.delete(k);
        return n;
      }),
    (ks) => set(new Set(ks)),
  ];
}

/** Soạn & gửi tin nhắn cho danh sách người nhận (dùng chung cho hẹn tái khám / DS đăng ký khám). */
function SoanTinModal(props: { opened: boolean; onClose: () => void; list: NguoiNhan[]; loai: string; mauMacDinh?: string; onDone: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [mauKey, setMauKey] = useState<string | null>(props.mauMacDinh || 'nhac-hen');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [kq, setKq] = useState<{ ok: number; loi: { ten: string; ly_do: string }[] }>();
  useEffect(() => {
    if (props.opened) {
      setMauKey(props.mauMacDinh || 'nhac-hen');
      setText(MAU_SMS.find((m) => m.key === (props.mauMacDinh || 'nhac-hen'))?.text || '');
      setKq(undefined);
    }
  }, [props.mauMacDinh, props.opened]);
  const mau0 = props.list[0] ? dienMau(text, props.list[0].vars) : '';
  const khongSdt = props.list.filter((n) => !chuanHoaSdt(n.sdt)).length;
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Gửi tin nhắn — ${props.list.length} người nhận`} size="lg">
      <Group gap={8} align="flex-end">
        <Select size="xs" label="Mẫu tin" data={MAU_SMS.map((m) => ({ value: m.key, label: m.label }))} value={mauKey} onChange={(v) => { setMauKey(v); setText(MAU_SMS.find((m) => m.key === v)?.text || ''); }} w={200} />
        <Text size="xs">Biến: {BIEN_SMS.map((b) => <a key={b} href="#" style={{ marginRight: 6 }} onClick={(e) => { e.preventDefault(); setText((t) => `${t}${b}`); }}>{b}</a>)}</Text>
      </Group>
      <Textarea size="xs" mt={4} label="Nội dung (khuyên dùng không dấu để 1 tin 160 ký tự)" autosize minRows={3} value={text} onChange={(e) => setText(e.currentTarget.value)} />
      <Text size="xs" mt={4}>Xem trước ({props.list[0]?.ten || '—'}): <i>{mau0}</i> · {mau0.length} ký tự · {soTinSms(mau0)} tin</Text>
      {khongSdt > 0 && <Alert color="orange" p={4} mt={4}><Text size="xs">{khongSdt} người không có số di động hợp lệ — sẽ bỏ qua.</Text></Alert>}
      <Alert color="yellow" p={4} mt={4}><Text size="xs">Chạy thử: tin được lưu vết, chưa gửi qua nhà mạng / Zalo cho tới khi khai báo tài khoản brandname.</Text></Alert>
      {kq && (
        <Alert color={kq.loi.length ? 'orange' : 'teal'} p={4} mt={4}>
          <Text size="xs">Đã gửi {kq.ok}; lỗi {kq.loi.length}{kq.loi.length ? `: ${kq.loi.slice(0, 5).map((l) => `${l.ten} (${l.ly_do})`).join('; ')}` : ''}</Text>
        </Alert>
      )}
      <Group mt={8} justify="flex-end">
        <button type="button" style={BTN} onClick={props.onClose}>Thoát</button>
        <button
          type="button"
          style={{ ...BTN, fontWeight: 600 }}
          disabled={busy || !site || !text.trim() || !props.list.length}
          onClick={async () => {
            if (!site) return;
            setBusy(true);
            try {
              const r = await guiSmsHangLoat(medplum, site, props.list, text, props.loai);
              setKq(r);
              props.onDone();
            } catch (e) {
              showNotification({ color: 'red', message: (e as Error).message });
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? 'Đang gửi…' : 'Gửi tin'}
        </button>
      </Group>
    </Modal>
  );
}

export function SmsHenPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(addDays(today(), 1));
  const [to, setTo] = useState(addDays(today(), 3));
  const [chuaGui, setChuaGui] = useState(true);
  const [hotline, setHotline] = useState('');
  const [rows, setRows] = useState<(Row & { _n: NguoiNhan; _gui: number })[]>([]);
  const [chon, setChon, setAll] = useChon();
  const [soan, setSoan] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const comp = `Organization/${site.organizationId}`;
      const appts = (await fetchAll<Appointment>(medplum, 'Appointment', { _compartment: comp, date: [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`], _sort: 'date' }, 3000)).filter((a) => a.status === 'booked' || a.status === 'pending' || a.status === 'proposed');
      const [pts, comms] = await Promise.all([
        byIds<Patient>(medplum, 'Patient', appts.map(apptPatient)),
        appts.length ? fetchAll<Communication>(medplum, 'Communication', { _compartment: comp, category: `${CSKH_SYSTEM}|sms-stub`, sent: `ge${addDays(today(), -60)}` }, 5000) : Promise.resolve([] as Communication[]),
      ]);
      const gui = demDaGui(comms);
      setRows(
        appts.map((a, i) => {
          const p = pts.get(apptPatient(a));
          const ten = pName(p, a.participant?.[0]?.actor?.display || '');
          const n: NguoiNhan = {
            key: a.id as string,
            patient: apptPatient(a) || undefined,
            ten,
            sdt: phoneOf(p),
            about: `Appointment/${a.id}`,
            vars: { ten, ngay: vnDate(a.start), gio: vnTime(a.start), bac_si: apptBs(a), phong_kham: site.organizationRef.display || '', hotline },
          };
          return { _key: a.id as string, _n: n, _gui: gui.get(`Appointment/${a.id}`) || 0, stt: i + 1, ngay: vnDate(a.start), gio: vnTime(a.start), ma_bn: pCode(p), ten, gioi: pGender(p), nam_sinh: p?.birthDate?.slice(0, 4) || '', sdt: phoneOf(p) || '', bac_si: apptBs(a), phong: apptPhong(a), ly_do: a.description || a.reasonCode?.[0]?.text || '', trang_thai: APPT_TT[a.status] || a.status };
        })
      );
      setAll([]);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [from, hotline, medplum, setAll, site, to]);
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, site?.organizationId]);
  const view = rows.filter((r) => !chuaGui || !r._gui);

  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="CSKH — Gửi tin nhắn hẹn tái khám"
        right={
          <Group gap={4}>
            <span style={{ fontSize: 12 }}>Ngày hẹn</span>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            <label style={{ fontSize: 12 }}><input type="checkbox" checked={chuaGui} onChange={(e) => setChuaGui(e.target.checked)} /> Chỉ chưa gửi</label>
            <input style={{ ...INP, width: 110 }} placeholder="Hotline" value={hotline} onChange={(e) => setHotline(e.target.value)} onBlur={() => void load()} />
            <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
            <button type="button" style={BTN} onClick={() => setAll(view.map((r) => r._key))}>Chọn tất cả</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!chon.size} onClick={() => setSoan(true)}>Gửi tin ({chon.size})</button>
          </Group>
        }
      >
        <WsGrid
          height="calc(100dvh - 230px)"
          rows={view}
          rowKey={(r) => String(r._key)}
          onRowDoubleClick={(r) => navigate(`/lich-hen/${r._key}`)}
          emptyText="Không có lịch hẹn trong khoảng"
          columns={[
            { field: '_c', caption: '', width: 28, render: (r) => <input type="checkbox" checked={chon.has(String(r._key))} onChange={(e) => setChon(String(r._key), e.target.checked)} /> },
            { field: 'stt', caption: 'STT', width: 40, align: 'right' },
            { field: 'ngay', caption: 'Ngày hẹn', width: 80 },
            { field: 'gio', caption: 'Giờ', width: 50 },
            { field: 'ma_bn', caption: 'Mã BN', width: 80 },
            { field: 'ten', caption: 'Họ tên', width: 160 },
            { field: 'gioi', caption: 'Giới', width: 40 },
            { field: 'nam_sinh', caption: 'NS', width: 45 },
            { field: 'sdt', caption: 'Điện thoại', width: 100, render: (r) => <span style={{ color: chuanHoaSdt(String(r.sdt)) ? undefined : '#c00' }}>{String(r.sdt || '(trống)')}</span> },
            { field: 'bac_si', caption: 'Bác sĩ', width: 130 },
            { field: 'phong', caption: 'Phòng', width: 100 },
            { field: 'ly_do', caption: 'Lý do / nội dung hẹn', width: 180 },
            { field: 'trang_thai', caption: 'Trạng thái', width: 85 },
            { field: '_gui', caption: 'Đã gửi tin', width: 65, align: 'center', render: (r) => (r._gui ? `✓ ${r._gui}` : '') },
          ]}
        />
      </WsGroup>
      <SoanTinModal opened={soan} onClose={() => setSoan(false)} list={rows.filter((r) => chon.has(r._key)).map((r) => r._n)} loai="nhac-hen" onDone={() => void load()} />
    </div>
  );
}

export function DsDangKyKhamPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<(Row & { _n: NguoiNhan })[]>([]);
  const [chon, setChon, setAll] = useChon();
  const [soan, setSoan] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const encs = await fetchAll<Encounter>(medplum, 'Encounter', { _compartment: `Organization/${site.organizationId}`, date: [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`], _sort: 'date' }, 5000);
      const pts = await byIds<Patient>(medplum, 'Patient', encs.map((e) => e.subject?.reference));
      setRows(
        encs
          .filter((e) => e.status !== 'entered-in-error' && e.status !== 'cancelled')
          .map((e, i) => {
            const p = pts.get(e.subject?.reference || '');
            const ten = pName(p, e.subject?.display || '');
            return {
              _key: e.id as string,
              _n: { key: e.id as string, patient: e.subject?.reference, ten, sdt: phoneOf(p), about: `Encounter/${e.id}`, vars: { ten, ngay: vnDate(e.period?.start), gio: vnTime(e.period?.start), bac_si: e.participant?.[0]?.individual?.display || '', phong_kham: site.organizationRef.display || '' } },
              stt: i + 1,
              ngay: `${vnDate(e.period?.start)} ${vnTime(e.period?.start)}`,
              ma_bn: pCode(p),
              ten,
              gioi: pGender(p),
              ngay_sinh: p?.birthDate ? dmy(p.birthDate) : '',
              sdt: phoneOf(p) || '',
              email: emailOf(p) || '',
              dia_chi: diaChi(p),
              doi_tuong: e.type?.find((t) => t.coding?.some((c) => c.system === DOI_TUONG_SYSTEM))?.text || '',
              phong: e.location?.[0]?.location?.display || '',
              bac_si: e.participant?.[0]?.individual?.display || '',
              ly_do: e.reasonCode?.map((r) => r.text).filter(Boolean).join('; ') || '',
              trang_thai: e.status === 'finished' ? 'Đã khám xong' : e.status === 'in-progress' ? 'Đang khám' : 'Chờ khám',
            };
          })
      );
      setAll([]);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [from, medplum, setAll, site, to]);
  useEffect(() => {
    void load();
  }, [load]);
  const view = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? rows.filter((r) => [r.ten, r.ma_bn, r.sdt].some((x) => String(x).toLowerCase().includes(k))) : rows;
  }, [q, rows]);
  const COLS: [string, string, number][] = [['ngay', 'Ngày ĐK', 110], ['ma_bn', 'Mã BN', 80], ['ten', 'Họ tên', 160], ['gioi', 'Giới', 40], ['ngay_sinh', 'Ngày sinh', 80], ['sdt', 'Điện thoại', 95], ['email', 'Email', 150], ['dia_chi', 'Địa chỉ', 200], ['doi_tuong', 'Đối tượng', 70], ['phong', 'Phòng khám', 100], ['bac_si', 'Bác sĩ', 120], ['ly_do', 'Lý do khám', 150], ['trang_thai', 'Trạng thái', 90]];
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="CSKH — Danh sách khách hàng đăng ký khám"
        right={
          <Group gap={4}>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            <input style={{ ...INP, width: 160 }} placeholder="Tìm tên / mã / SĐT" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
            <button type="button" style={BTN} onClick={() => setAll(view.map((r) => r._key))}>Chọn tất cả</button>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!chon.size} onClick={() => setSoan(true)}>Gửi tin ({chon.size})</button>
            <button type="button" style={BTN} onClick={() => downloadCsv(`DSDangKyKham_${from}_${to}.csv`, toCsv(['STT', ...COLS.map((c) => c[1])], view.map((r) => [Number(r.stt), ...COLS.map((c) => String(r[c[0]] ?? ''))])))}>Xuất Excel</button>
          </Group>
        }
      >
        <Text size="xs" mb={4}>{view.length} lượt đăng ký</Text>
        <WsGrid
          height="calc(100dvh - 250px)"
          rows={view}
          rowKey={(r) => String(r._key)}
          emptyText="Không có lượt đăng ký"
          columns={[
            { field: '_c', caption: '', width: 28, render: (r) => <input type="checkbox" checked={chon.has(String(r._key))} onChange={(e) => setChon(String(r._key), e.target.checked)} /> },
            { field: 'stt', caption: 'STT', width: 40, align: 'right' },
            ...COLS.map(([field, caption, width]) => ({ field, caption, width })),
          ]}
        />
      </WsGroup>
      <SoanTinModal opened={soan} onClose={() => setSoan(false)} list={rows.filter((r) => chon.has(r._key)).map((r) => r._n)} loai="dang-ky-kham" mauMacDinh="xac-nhan" onDone={() => undefined} />
    </div>
  );
}

export function GuiHoSoEmailPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState<(Row & { _e: Encounter; _p?: Patient; _gui: number })[]>([]);
  const [cur, setCur] = useState<(typeof rows)[number]>();
  const [email, setEmail] = useState('');
  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const comp = `Organization/${site.organizationId}`;
      const encs = (await fetchAll<Encounter>(medplum, 'Encounter', { _compartment: comp, date: [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`], _sort: 'date' }, 5000)).filter((e) => e.status === 'finished' || e.status === 'in-progress');
      const [pts, comms] = await Promise.all([
        byIds<Patient>(medplum, 'Patient', encs.map((e) => e.subject?.reference)),
        encs.length ? fetchAll<Communication>(medplum, 'Communication', { _compartment: comp, category: `${CSKH_SYSTEM}|email-stub`, sent: `ge${from}` }, 3000) : Promise.resolve([] as Communication[]),
      ]);
      const gui = demDaGui(comms);
      setRows(
        encs.map((e, i) => {
          const p = pts.get(e.subject?.reference || '');
          return { _key: e.id as string, _e: e, _p: p, _gui: gui.get(`Encounter/${e.id}`) || 0, stt: i + 1, ngay: `${vnDate(e.period?.start)} ${vnTime(e.period?.start)}`, ma_bn: pCode(p), ten: pName(p, e.subject?.display || ''), email: emailOf(p) || '', bac_si: e.participant?.[0]?.individual?.display || '', chan_doan: e.reasonCode?.map((r) => r.text).filter(Boolean).join('; ') || '' };
        })
      );
      setCur(undefined);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [from, medplum, site?.organizationId, to]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!cur || !site?.organizationId) return;
    setEmail(String(cur.email || ''));
    setTieuDe(`${site.organizationRef.display || 'Phòng khám'} — hồ sơ khám ngày ${vnDate(cur._e.period?.start)}`);
    const comp = `Organization/${site.organizationId}`;
    Promise.all([
      fetchAll<DiagnosticReport>(medplum, 'DiagnosticReport', { _compartment: comp, encounter: `Encounter/${cur._key}` }, 200),
      fetchAll<MedicationRequest>(medplum, 'MedicationRequest', { _compartment: comp, encounter: `Encounter/${cur._key}` }, 200),
    ])
      .then(([reports, meds]) => setNoiDung(tomTatHoSo({ phongKham: site.organizationRef.display || 'Phòng khám', ten: String(cur.ten), enc: cur._e, reports, meds })))
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, [cur, medplum, site]);
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="Gửi hồ sơ qua Email"
        right={
          <Group gap={4}>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
          </Group>
        }
      >
        <WsGrid
          height={260}
          rows={rows}
          rowKey={(r) => String(r._key)}
          selectedKey={cur?._key}
          onRowClick={(r) => setCur(r as (typeof rows)[number])}
          emptyText="Không có lượt khám"
          columns={[
            { field: 'stt', caption: 'STT', width: 40, align: 'right' },
            { field: 'ngay', caption: 'Ngày khám', width: 110 },
            { field: 'ma_bn', caption: 'Mã BN', width: 80 },
            { field: 'ten', caption: 'Họ tên', width: 170 },
            { field: 'email', caption: 'Email', width: 180, render: (r) => <span style={{ color: hopLeEmail(String(r.email)) ? undefined : '#c00' }}>{String(r.email || '(chưa có)')}</span> },
            { field: 'bac_si', caption: 'Bác sĩ', width: 130 },
            { field: 'chan_doan', caption: 'Chẩn đoán', width: 220 },
            { field: '_gui', caption: 'Đã gửi', width: 60, align: 'center', render: (r) => (r._gui ? `✓ ${r._gui}` : '') },
          ]}
        />
      </WsGroup>
      <WsGroup title={cur ? `Soạn email — ${cur.ten}` : 'Soạn email (chọn lượt khám)'}>
        {cur && (
          <>
            <Group gap={8} grow>
              <TextInput size="xs" label="Gửi đến" value={email} onChange={(e) => setEmail(e.currentTarget.value)} error={email && !hopLeEmail(email) ? 'Email không hợp lệ' : undefined} />
              <TextInput size="xs" label="Tiêu đề" value={tieuDe} onChange={(e) => setTieuDe(e.currentTarget.value)} />
            </Group>
            <Textarea size="xs" mt={4} label="Nội dung (tự lập từ chẩn đoán, kết luận CLS, toa thuốc — sửa được)" autosize minRows={8} value={noiDung} onChange={(e) => setNoiDung(e.currentTarget.value)} />
            <Alert color="yellow" p={4} mt={4}><Text size="xs">Chạy thử: email được lưu vết trên hồ sơ, chưa gửi qua máy chủ thư cho tới khi khai báo SMTP.</Text></Alert>
            <Group mt={6}>
              <button
                type="button"
                style={{ ...BTN, fontWeight: 600 }}
                disabled={!hopLeEmail(email) || !noiDung.trim() || !cur._p || !site}
                onClick={async () => {
                  if (!site || !cur._p) return;
                  try {
                    await guiHoSoEmail(medplum, site, { patient: cur._p, email, tieuDe, noiDung, encounterId: cur._key });
                    showNotification({ color: 'teal', message: `Đã gửi hồ sơ tới ${email}` });
                    await load();
                  } catch (e) {
                    showNotification({ color: 'red', message: (e as Error).message });
                  }
                }}
              >
                Gửi email
              </button>
            </Group>
          </>
        )}
      </WsGroup>
    </div>
  );
}

type Nv = { ref: string; ten: string; vaiTro: string };
const VAI_TRO: { code: string; label: string }[] = [
  { code: 'bac-si', label: 'Bác sĩ' },
  { code: 'dieu-duong', label: 'Điều dưỡng' },
  { code: 'ktv-xn', label: 'KTV xét nghiệm' },
  { code: 'ktv-cdha', label: 'KTV CĐHA' },
  { code: 'ktv-vltl', label: 'KTV VLTL' },
  { code: 'tiep-don', label: 'Tiếp đón' },
  { code: 'thu-ngan', label: 'Thu ngân' },
  { code: 'duoc-si', label: 'Dược sĩ' },
];
const CAS: Ca[] = ['sang', 'chieu', 'toi', 'ca-ngay'];
const THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function LichLamViecPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [ngay, setNgay] = useState(today());
  const tuan = useMemo(() => tuanCua(ngay), [ngay]);
  const [nvs, setNvs] = useState<Nv[]>([]);
  const [vaiTro, setVaiTro] = useState<string | null>('');
  const [rows, setRows] = useState<LlvRow[]>([]);
  const [dirty, setDirty] = useState(false);
  const [phong, setPhong] = useState<{ nv: Nv; ngay: string } | undefined>();
  const [preview, setPreview] = useState<string>();

  useEffect(() => {
    if (!site) return;
    listSiteStaffByRoles(medplum, site, VAI_TRO.map((v) => v.code))
      .then((l) => setNvs(l.map((x) => ({ ref: `Practitioner/${x.id}`, ten: x.label, vaiTro: x.roleCode || '' })).sort((a, b) => a.vaiTro.localeCompare(b.vaiTro) || a.ten.localeCompare(b.ten, 'vi'))))
      .catch(() => setNvs([]));
  }, [medplum, site]);
  const load = useCallback(async () => {
    if (!site?.cskcbCode) return;
    try {
      setRows((await llvDs(site.cskcbCode, tuan[0], tuan[6])).rows);
      setDirty(false);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  }, [site?.cskcbCode, tuan]);
  useEffect(() => {
    void load();
  }, [load]);
  // nhân viên đã có lịch nhưng không còn trong danh sách vai trò vẫn hiện
  const allNv = useMemo(() => {
    const m = new Map(nvs.map((n) => [n.ref, n]));
    for (const r of rows) if (!m.has(r.nhan_vien_ref)) m.set(r.nhan_vien_ref, { ref: r.nhan_vien_ref, ten: r.ten, vaiTro: r.vai_tro || '' });
    return [...m.values()].filter((n) => !vaiTro || n.vaiTro === vaiTro);
  }, [nvs, rows, vaiTro]);
  const has = (nv: string, d: string, ca: Ca): LlvRow | undefined => rows.find((r) => r.nhan_vien_ref === nv && r.ngay === d && r.ca === ca);
  const luu = async (): Promise<void> => {
    if (!site?.cskcbCode) return;
    try {
      const r = await llvSave(site.cskcbCode, tuan[0], tuan[6], rows);
      showNotification({ color: 'teal', message: `Đã lưu ${r.luu} ca làm việc tuần ${dmy(tuan[0])} – ${dmy(tuan[6])}` });
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const inLich = (): void => {
    const nvIn = allNv.filter((n) => rows.some((r) => r.nhan_vien_ref === n.ref));
    const tr = nvIn
      .map((n) => `<tr><td>${esc(n.ten)}</td><td>${esc(VAI_TRO.find((v) => v.code === n.vaiTro)?.label || n.vaiTro)}</td>${tuan.map((d) => `<td>${CAS.filter((c) => has(n.ref, d, c)).map((c) => `${CA_LABEL[c]}${has(n.ref, d, c)?.phong ? ` (${esc(String(has(n.ref, d, c)?.phong))})` : ''}`).join('<br/>')}</td>`).join('')}</tr>`)
      .join('');
    setPreview(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:8mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px;vertical-align:top}h3{text-align:center;margin:4px}</style></head><body><b>${esc(site?.organizationRef.display || '')}</b><h3>LỊCH LÀM VIỆC</h3><div style="text-align:center"><i>Tuần từ ${dmy(tuan[0])} đến ${dmy(tuan[6])}</i></div><table><tr><th>Nhân viên</th><th>Chức danh</th>${tuan.map((d, i) => `<th>${THU[i]}<br/>${dmy(d).slice(0, 5)}</th>`).join('')}</tr>${tr}</table></body></html>`);
  };

  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="Khai báo lịch làm việc Bác sĩ, ĐD, KTV …"
        right={
          <Group gap={4}>
            <button type="button" style={BTN} onClick={() => setNgay(addDays(tuan[0], -7))}>◀ Tuần trước</button>
            <input type="date" style={INP} value={ngay} onChange={(e) => e.target.value && setNgay(e.target.value)} />
            <button type="button" style={BTN} onClick={() => setNgay(addDays(tuan[0], 7))}>Tuần sau ▶</button>
            <Select size="xs" w={150} data={[{ value: '', label: 'Tất cả chức danh' }, ...VAI_TRO.map((v) => ({ value: v.code, label: v.label }))]} value={vaiTro} onChange={setVaiTro} allowDeselect={false} />
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!dirty} onClick={() => void luu()}>Lưu</button>
            <button
              type="button"
              style={BTN}
              onClick={async () => {
                if (!site?.cskcbCode) return;
                if (dirty && !window.confirm('Có thay đổi chưa lưu — bỏ và chép lịch tuần trước?')) return;
                try {
                  const r = await llvCopy(site.cskcbCode, addDays(tuan[0], -7), tuan[0], 7, false);
                  showNotification({ color: 'teal', message: `Đã chép ${r.chep} ca từ tuần trước (bỏ qua ${r.bo_qua} ca đã có)` });
                  await load();
                } catch (e) {
                  showNotification({ color: 'red', message: (e as Error).message });
                }
              }}
            >
              Chép tuần trước
            </button>
            <button type="button" style={BTN} onClick={inLich}>In lịch</button>
          </Group>
        }
      >
        <Text size="xs" mb={4}>Bấm ô ca để bật / tắt; bấm đúp tên ngày để ghi phòng làm việc. {dirty && <b style={{ color: '#c60' }}>Có thay đổi chưa lưu.</b>}</Text>
        <div style={{ overflow: 'auto', maxHeight: 'calc(100dvh - 240px)' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#e8eef6' }}>
                <th style={{ border: '1px solid #bbb', padding: 2, minWidth: 170 }}>Nhân viên</th>
                <th style={{ border: '1px solid #bbb', padding: 2 }}>Chức danh</th>
                {tuan.map((d, i) => (
                  <th key={d} style={{ border: '1px solid #bbb', padding: 2, background: i === 6 ? '#fde' : undefined }}>{THU[i]} {dmy(d).slice(0, 5)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allNv.map((n) => (
                <tr key={n.ref}>
                  <td style={{ border: '1px solid #ccc', padding: 2 }}>{n.ten}</td>
                  <td style={{ border: '1px solid #ccc', padding: 2 }}>{VAI_TRO.find((v) => v.code === n.vaiTro)?.label || n.vaiTro}</td>
                  {tuan.map((d) => (
                    <td key={d} style={{ border: '1px solid #ccc', padding: 2, whiteSpace: 'nowrap' }} onDoubleClick={() => setPhong({ nv: n, ngay: d })}>
                      {CAS.map((c) => {
                        const on = has(n.ref, d, c);
                        return (
                          <span
                            key={c}
                            title={on?.phong ? `Phòng: ${on.phong}` : undefined}
                            onClick={() => {
                              setRows((o) => toggleCa(o, n, d, c));
                              setDirty(true);
                            }}
                            style={{ cursor: 'pointer', display: 'inline-block', padding: '0 3px', margin: 1, borderRadius: 3, border: '1px solid #aab', background: on ? '#3a7bd5' : '#fff', color: on ? '#fff' : '#889' }}
                          >
                            {CA_LABEL[c].slice(0, c === 'ca-ngay' ? 4 : 1)}
                          </span>
                        );
                      })}
                    </td>
                  ))}
                </tr>
              ))}
              {!allNv.length && (
                <tr>
                  <td colSpan={9} style={{ padding: 8 }}>Chưa có nhân viên (khai báo vai trò nhân viên ở Hệ thống › Nhân viên).</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </WsGroup>
      <Modal opened={!!phong} onClose={() => setPhong(undefined)} title={`Phòng / giờ — ${phong?.nv.ten} ngày ${phong ? dmy(phong.ngay) : ''}`} size="md">
        {phong &&
          rows
            .filter((r) => r.nhan_vien_ref === phong.nv.ref && r.ngay === phong.ngay)
            .map((r) => (
              <Group key={r.ca} gap={6} mb={4} align="flex-end">
                <Text size="xs" w={60}>{CA_LABEL[r.ca]}</Text>
                <TextInput size="xs" label="Phòng" w={140} value={r.phong || ''} onChange={(e) => { const v = e.currentTarget.value; setRows((o) => o.map((x) => (x === r ? { ...x, phong: v || null } : x))); setDirty(true); }} />
                <TextInput size="xs" label="Từ" w={70} placeholder="07:00" value={r.gio_bd || ''} onChange={(e) => { const v = e.currentTarget.value; setRows((o) => o.map((x) => (x === r ? { ...x, gio_bd: v || null } : x))); setDirty(true); }} />
                <TextInput size="xs" label="Đến" w={70} placeholder="11:30" value={r.gio_kt || ''} onChange={(e) => { const v = e.currentTarget.value; setRows((o) => o.map((x) => (x === r ? { ...x, gio_kt: v || null } : x))); setDirty(true); }} />
              </Group>
            ))}
        {phong && !rows.some((r) => r.nhan_vien_ref === phong.nv.ref && r.ngay === phong.ngay) && <Text size="xs">Chưa có ca nào trong ngày — bật ca trước.</Text>}
      </Modal>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title="Lịch làm việc" html={preview || ''} fileName={`LichLamViec_${tuan[0]}`} />
    </div>
  );
}

export function ChiTietHenPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const id = useParams().id || '';
  const [a, setA] = useState<Appointment>();
  const [p, setP] = useState<Patient>();
  const [truc, setTruc] = useState<LlvRow[]>([]);
  const [comms, setComms] = useState<Communication[]>([]);
  const [huy, setHuy] = useState<string>();
  const [soan, setSoan] = useState(false);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    try {
      const x = await medplum.readResource('Appointment', id);
      setA(x);
      const pr = apptPatient(x);
      setP(pr ? await medplum.readReference<Patient>({ reference: pr }) : undefined);
      if (site?.organizationId) setComms(await fetchAll<Communication>(medplum, 'Communication', { _compartment: `Organization/${site.organizationId}`, about: `Appointment/${id}` }, 100).catch(() => []));
      if (site?.cskcbCode && x.start) setTruc((await llvTruc(site.cskcbCode, new Date(Date.parse(x.start) + 7 * 3600000).toISOString().slice(0, 10), vnTime(x.start)).catch(() => ({ rows: [] }))).rows);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [id, medplum, site?.cskcbCode, site?.organizationId]);
  useEffect(() => {
    void load();
  }, [load]);
  if (err) return <Alert color="red" m={8}>{err}</Alert>;
  if (!a) return <Text size="xs" p={8}>Đang tải…</Text>;
  const ten = pName(p, a.participant?.[0]?.actor?.display || '');
  const nguon = a.meta?.tag?.find((t) => /app|online|web/i.test(`${t.code} ${t.display}`))?.display || (a.meta?.tag?.some((t) => t.code === 'booked') ? 'Tại quầy' : 'Khác');
  const bs = apptBs(a);
  const coLich = !bs || truc.some((t) => t.ten === bs || bs.includes(t.ten));
  const line = (k: string, v?: string): React.JSX.Element => (
    <tr>
      <td style={{ padding: '2px 8px', color: '#555', width: 140 }}>{k}</td>
      <td style={{ padding: '2px 8px' }}><b>{v || ''}</b></td>
    </tr>
  );
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="Chi tiết lịch hẹn khám"
        right={
          <Group gap={4}>
            <button type="button" style={BTN} onClick={() => navigate(-1)}>◀ Quay lại</button>
            {(a.status === 'proposed' || a.status === 'pending') && (
              <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={async () => { await medplum.updateResource<Appointment>({ ...a, status: 'booked' }); showNotification({ color: 'teal', message: 'Đã xác nhận lịch hẹn' }); await load(); }}>Xác nhận</button>
            )}
            {a.status === 'booked' && (
              <button type="button" style={BTN} onClick={async () => { await checkInAppointment(medplum, a); showNotification({ color: 'teal', message: 'Đã check-in — tiếp đón chọn lịch hẹn để lập lượt khám' }); await load(); }}>Check-in</button>
            )}
            {a.status !== 'cancelled' && a.status !== 'fulfilled' && <button type="button" style={BTN} onClick={() => setHuy('')}>Hủy hẹn</button>}
            <button type="button" style={BTN} onClick={() => setSoan(true)}>Gửi tin nhắc</button>
          </Group>
        }
      >
        <table style={{ fontSize: 12 }}>
          <tbody>
            {line('Họ tên', ten)}
            {line('Mã BN', pCode(p))}
            {line('Giới / năm sinh', `${pGender(p)} ${p?.birthDate?.slice(0, 4) || ''}`)}
            {line('Điện thoại', phoneOf(p))}
            {line('Email', emailOf(p))}
            {line('Ngày giờ hẹn', `${vnDate(a.start)} ${vnTime(a.start)} – ${vnTime(a.end)}`)}
            {line('Bác sĩ', bs)}
            {line('Phòng', apptPhong(a))}
            {line('Lý do / dịch vụ', a.description || a.reasonCode?.map((r) => r.text).join('; '))}
            {line('Nguồn đặt', nguon)}
            {line('Trạng thái', APPT_TT[a.status] || a.status)}
            {a.cancelationReason?.text && line('Lý do hủy', a.cancelationReason.text)}
          </tbody>
        </table>
        {!coLich && <Alert color="orange" p={4} mt={4}><Text size="xs">Bác sĩ {bs} không có lịch làm việc lúc {vnTime(a.start)} ngày {vnDate(a.start)} — kiểm tra lịch hoặc đổi bác sĩ.</Text></Alert>}
      </WsGroup>
      <Group align="flex-start" grow>
        <WsGroup title={`Nhân viên có lịch lúc ${vnTime(a.start)} ngày ${vnDate(a.start)}`}>
          <WsGrid height={160} rows={truc.map((t) => ({ _key: `${t.nhan_vien_ref}|${t.ca}`, ten: t.ten, vai_tro: VAI_TRO.find((v) => v.code === t.vai_tro)?.label || t.vai_tro || '', ca: CA_LABEL[t.ca], phong: t.phong || '' }))} rowKey={(r) => String(r._key)} emptyText="Chưa khai báo lịch làm việc"
            columns={[{ field: 'ten', caption: 'Nhân viên', width: 160 }, { field: 'vai_tro', caption: 'Chức danh', width: 100 }, { field: 'ca', caption: 'Ca', width: 60 }, { field: 'phong', caption: 'Phòng', width: 100 }]} />
        </WsGroup>
        <WsGroup title="Tin nhắn đã gửi">
          <WsGrid height={160} rows={comms.map((c) => ({ _key: c.id as string, luc: `${vnDate(c.sent)} ${vnTime(c.sent)}`, nd: c.payload?.[0]?.contentString || '' }))} rowKey={(r) => String(r._key)} emptyText="Chưa gửi"
            columns={[{ field: 'luc', caption: 'Lúc', width: 110 }, { field: 'nd', caption: 'Nội dung', width: 360 }]} />
        </WsGroup>
      </Group>
      <Modal opened={huy !== undefined} onClose={() => setHuy(undefined)} title="Hủy lịch hẹn" size="sm">
        <Textarea size="xs" label="Lý do hủy" value={huy || ''} onChange={(e) => setHuy(e.currentTarget.value)} />
        <Group mt={8} justify="flex-end">
          <button type="button" style={BTN} onClick={() => setHuy(undefined)}>Thoát</button>
          <button
            type="button"
            style={{ ...BTN, fontWeight: 600 }}
            disabled={!huy?.trim()}
            onClick={async () => {
              try {
                const c = await cancelAppointment(medplum, a);
                await medplum.updateResource<Appointment>({ ...c, cancelationReason: { text: String(huy).trim() } });
                setHuy(undefined);
                await load();
              } catch (e) {
                showNotification({ color: 'red', message: (e as Error).message });
              }
            }}
          >
            Đồng ý hủy
          </button>
        </Group>
      </Modal>
      <SoanTinModal
        opened={soan}
        onClose={() => setSoan(false)}
        list={[{ key: a.id as string, patient: apptPatient(a) || undefined, ten, sdt: phoneOf(p), about: `Appointment/${a.id}`, vars: { ten, ngay: vnDate(a.start), gio: vnTime(a.start), bac_si: bs, phong_kham: site?.organizationRef.display || '' } }]}
        loai="nhac-hen"
        onDone={() => void load()}
      />
    </div>
  );
}
