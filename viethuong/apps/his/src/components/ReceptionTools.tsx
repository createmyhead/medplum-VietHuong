/**
 * Hộp thoại phụ màn tiếp đón theo WinSoft (đợt 4c):
 *  QuetMaModal       frmHis_QuetBHYT_CCCD — ô "Barcode:" nhận chuỗi từ đầu đọc (QR CCCD / thẻ BHYT), Enter để áp dụng
 *  HenOnlineModal    frmHis_View_DSHenKhamBenhOnline — danh sách khách hàng đăng ký hẹn (Appointment), chọn để tiếp đón
 *  BacSiLichModal    frmHis_ChonBacSiLichLamViec — bác sĩ của phòng theo lịch làm việc (PractitionerRole.availableTime)
 */
import { Group, Modal, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Appointment, Patient, PractitionerRole } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { checkInAppointment } from '../lib/appointment';
import { listSiteDoctors } from '../lib/practitioners';
import { WsGrid } from './winsoft-ui';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };

// ======================= Quét BHYT / CCCD =======================
export function QuetMaModal(props: { opened: boolean; onClose: () => void; onScan: (raw: string) => void }): React.JSX.Element {
  const [v, setV] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (props.opened) {
      setV('');
      setTimeout(() => ref.current?.focus(), 50);
    }
  }, [props.opened]);
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Quét thẻ BHYT / CCCD" size={520}>
      <Group gap={6} wrap="nowrap">
        <Text size="xs" fw={600}>
          Barcode:
        </Text>
        <input
          ref={ref}
          style={{ flex: 1, height: 26, fontSize: 13 }}
          value={v}
          placeholder="Đưa thẻ / mã QR vào đầu đọc…"
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && v.trim()) {
              e.preventDefault();
              props.onScan(v.trim());
              props.onClose();
            }
          }}
        />
      </Group>
      <Group justify="flex-end" mt={8}>
        <button type="button" style={BTN} onClick={props.onClose}>
          Thoát
        </button>
      </Group>
    </Modal>
  );
}

// ======================= DS hẹn khám online =======================
type HenRow = {
  id: string; stt: number; ngay: string; gio: string; ten: string; dien_thoai: string; gioi: string; ngay_sinh: string; bac_si: string; chuyen_khoa: string;
  ly_do: string; trang_thai: string; xac_nhan: boolean; patientRef?: string; appt: Appointment;
};
const HEN_STATUS: Record<string, string> = { booked: 'Đã đặt', pending: 'Chờ xác nhận', proposed: 'Đề xuất', arrived: 'Đã đến', fulfilled: 'Đã khám', cancelled: 'Đã hủy', noshow: 'Không đến' };
export function HenOnlineModal(props: { opened: boolean; onClose: () => void; onSelect: (patient: Patient | undefined, appt: Appointment) => void }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const d0 = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const [from, setFrom] = useState(d0);
  const [to, setTo] = useState(d0);
  const [rows, setRows] = useState<HenRow[]>([]);
  const [sel, setSel] = useState<HenRow>();
  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    try {
      const list = await medplum.searchResources('Appointment', {
        _compartment: `Organization/${site.organizationId}`,
        date: [`ge${from}T00:00:00`, `le${to}T23:59:59`],
        _sort: 'date',
        _count: 500,
      } as unknown as Record<string, string>);
      const pids = [...new Set(list.map((a) => a.participant.find((p) => p.actor?.reference?.startsWith('Patient/'))?.actor?.reference).filter(Boolean))] as string[];
      const pats = pids.length ? await medplum.searchResources('Patient', { _id: pids.map((r) => r.split('/')[1]).join(','), _count: 500 }) : [];
      const pm = new Map(pats.map((p) => [`Patient/${p.id}`, p]));
      setRows(
        list.map((a, i) => {
          const pr = a.participant.find((p) => p.actor?.reference?.startsWith('Patient/'))?.actor;
          const p = pr?.reference ? pm.get(pr.reference) : undefined;
          const bs = a.participant.find((x) => x.actor?.reference?.startsWith('Practitioner/') || (x.actor?.display && x.actor !== pr && !x.actor.reference?.startsWith('Location/')))?.actor?.display;
          const loc = a.participant.find((x) => x.actor?.reference?.startsWith('Location/'))?.actor?.display;
          const st = a.start ? new Date(a.start) : undefined;
          return {
            id: a.id as string,
            stt: i + 1,
            ngay: st ? st.toLocaleDateString('vi-VN') : '',
            gio: st ? st.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '',
            ten: p?.name?.[0]?.text || [p?.name?.[0]?.family, ...(p?.name?.[0]?.given || [])].filter(Boolean).join(' ') || pr?.display || '',
            dien_thoai: p?.telecom?.find((t) => t.system === 'phone')?.value || '',
            gioi: p?.gender === 'male' ? 'Nam' : p?.gender === 'female' ? 'Nữ' : '',
            ngay_sinh: p?.birthDate ? p.birthDate.split('-').reverse().join('/') : '',
            bac_si: bs || '',
            chuyen_khoa: loc || a.serviceType?.[0]?.text || a.specialty?.[0]?.text || '',
            ly_do: a.reasonCode?.[0]?.text || a.description || '',
            trang_thai: HEN_STATUS[a.status] || a.status,
            xac_nhan: a.status === 'arrived' || a.status === 'fulfilled',
            patientRef: pr?.reference,
            appt: a,
          };
        })
      );
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  }, [medplum, site?.organizationId, from, to]);
  useEffect(() => {
    if (props.opened) void load();
  }, [props.opened, load]);
  const choose = async (r: HenRow): Promise<void> => {
    if (r.appt.status === 'cancelled') {
      showNotification({ color: 'orange', message: 'Lịch hẹn đã hủy' });
      return;
    }
    try {
      const appt = r.xac_nhan ? r.appt : await checkInAppointment(medplum, r.appt);
      const p = r.patientRef ? await medplum.readReference<Patient>({ reference: r.patientRef }) : undefined;
      props.onSelect(p, appt);
      props.onClose();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Danh sách khách hàng đăng ký hẹn khám" size="90%">
      <Group gap={6} mb={6}>
        <Text size="xs">Từ ngày</Text>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Text size="xs">Đến ngày</Text>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        <button type="button" style={BTN} onClick={() => void load()}>
          Tìm
        </button>
        <button type="button" style={BTN} disabled={!sel} onClick={() => sel && void choose(sel)}>
          Tiếp nhận
        </button>
      </Group>
      <WsGrid
        height={460}
        rows={rows}
        rowKey={(r) => r.id}
        selectedKey={sel?.id}
        onRowClick={setSel}
        onRowDoubleClick={(r) => void choose(r)}
        emptyText="Không có lịch hẹn"
        columns={[
          { field: 'stt', caption: 'STT', width: 40, align: 'right' },
          { field: 'ngay', caption: 'Ngày hẹn', width: 80 },
          { field: 'gio', caption: 'Thời gian', width: 60 },
          { field: 'dien_thoai', caption: 'Điện thoại', width: 95 },
          { field: 'ten', caption: 'Họ & tên', width: 170 },
          { field: 'gioi', caption: 'Giới tính', width: 55 },
          { field: 'ngay_sinh', caption: 'Ngày sinh', width: 80 },
          { field: 'bac_si', caption: 'Bác Sĩ', width: 140 },
          { field: 'chuyen_khoa', caption: 'Chuyên khoa', width: 130 },
          { field: 'ly_do', caption: 'Lý do', width: 150 },
          { field: 'trang_thai', caption: 'Trạng thái', width: 85 },
          { field: 'xac_nhan', caption: 'Xác nhận KB', width: 70, align: 'center' },
        ]}
      />
    </Modal>
  );
}

// ======================= Chọn bác sĩ theo lịch làm việc =======================
const DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
type BsRow = { id: string; ma: string; ten: string; bat_dau: string; ket_thuc: string; dang_lam: boolean };
/** Khung giờ làm việc hôm nay theo PractitionerRole.availableTime (không khai báo → cả ngày). */
export function workingToday(role: PractitionerRole, now = new Date()): { start: string; end: string; on: boolean } | undefined {
  const av = role.availableTime || [];
  if (!av.length) return { start: '', end: '', on: true };
  const d = DOW[now.getDay()];
  const hm = now.toTimeString().slice(0, 8);
  const today = av.filter((a) => !a.daysOfWeek?.length || a.daysOfWeek.includes(d));
  if (!today.length) return undefined;
  const all = today.find((a) => a.allDay);
  if (all) return { start: '', end: '', on: true };
  const t = today.find((a) => (a.availableStartTime || '00:00:00') <= hm && hm <= (a.availableEndTime || '23:59:59')) || today[0];
  return { start: (t.availableStartTime || '').slice(0, 5), end: (t.availableEndTime || '').slice(0, 5), on: (t.availableStartTime || '00:00:00') <= hm && hm <= (t.availableEndTime || '23:59:59') };
}
export function BacSiLichModal(props: { opened: boolean; onClose: () => void; locationId?: string | null; onSelect: (id: string, label: string) => void }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [rows, setRows] = useState<BsRow[]>([]);
  const [sel, setSel] = useState<BsRow>();
  useEffect(() => {
    if (!props.opened || !site) return;
    listSiteDoctors(medplum, site, props.locationId)
      .then((list) =>
        setRows(
          list
            .map((d) => ({ d, w: workingToday(d.role) }))
            .filter((x) => x.w)
            .map(({ d, w }) => ({
              id: d.id,
              ma: d.role.identifier?.[0]?.value || d.id.slice(0, 8),
              ten: d.label,
              bat_dau: w?.start || 'Cả ngày',
              ket_thuc: w?.end || '',
              dang_lam: !!w?.on,
            }))
            .sort((a, b) => Number(b.dang_lam) - Number(a.dang_lam) || a.ten.localeCompare(b.ten, 'vi'))
        )
      )
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, [props.opened, props.locationId, medplum, site]);
  const ok = (r?: BsRow): void => {
    if (!r) return;
    props.onSelect(r.id, r.ten);
    props.onClose();
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Chọn Bác Sĩ Làm Việc" size={620}>
      <WsGrid
        height={320}
        rows={rows}
        rowKey={(r) => r.id}
        selectedKey={sel?.id}
        onRowClick={setSel}
        onRowDoubleClick={ok}
        emptyText="Không có bác sĩ làm việc hôm nay ở phòng này"
        columns={[
          { field: 'ma', caption: 'Mã', width: 80 },
          { field: 'ten', caption: 'Bác sỹ', width: 220 },
          { field: 'bat_dau', caption: 'T.Gian Bắt Đầu', width: 100 },
          { field: 'ket_thuc', caption: 'T.Gian Kết Thúc', width: 100 },
          { field: 'dang_lam', caption: 'Đang làm', width: 60, align: 'center' },
        ]}
      />
      <Group justify="flex-end" mt={8}>
        <button type="button" style={BTN} disabled={!sel} onClick={() => ok(sel)}>
          Đồng Ý
        </button>
        <button type="button" style={BTN} onClick={props.onClose}>
          Thoát
        </button>
      </Group>
    </Modal>
  );
}
