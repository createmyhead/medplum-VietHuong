/**
 * Khám bệnh trên DB WinSoft — bố cục như e.Medical frmHoSoNgoaiTru_PhieuKham:
 * trái = danh sách chờ của phòng (pro_PatientWaiting, Chờ khám / Đã khám / Kết thúc), phải = phiếu khám.
 * Lưu (F5) = SaveMedical() qua SP WinSoft (gateway /legacy/winsoft-write/kham).
 */
import {
  Alert,
  Badge,
  Button,
  Group,
  Loader,
  MultiSelect,
  NumberInput,
  Paper,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  wsToaGet,
  wsToaItems,
  wsToaSave,
  type WsToaItem,
  type WsToaLine,
  wsCdOrders,
  wsCdSave,
  wsCdServices,
  wsIcdSearch,
  wsKhamDm,
  wsKhamQueue,
  wsKhamRooms,
  wsKhamSave,
  wsKhamVisit,
  type WsCdOrder,
  type WsCdService,
  type WsIcd,
  type WsKhamQueueRow,
  type WsVitals,
} from '../lib/legacy-api';

const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const ROOM_KEY = 'his.ws.kham.room';

type Form = {
  reasonIn: string;
  symptoms: string;
  medicalHistory: string;
  diagnosisCustom: string;
  icd10: string;
  icd10Name: string;
  enclosed: string[];
  tackleCode: string | null;
  treatments: string;
  advices: string;
  appointmentDate: string;
  soNgayCap: number;
  vitals: WsVitals;
};
const emptyForm = (): Form => ({
  reasonIn: '',
  symptoms: '',
  medicalHistory: '',
  diagnosisCustom: '',
  icd10: '',
  icd10Name: '',
  enclosed: [],
  tackleCode: null,
  treatments: '',
  advices: '',
  appointmentDate: '',
  soNgayCap: 0,
  vitals: {},
});

const VITAL_FIELDS: [keyof WsVitals, string][] = [
  ['Pulse', 'Mạch (l/ph)'],
  ['Temperature', 'Nhiệt độ (°C)'],
  ['BloodPressure', 'HA tâm thu'],
  ['BloodPressure1', 'HA tâm trương'],
  ['Breath', 'Nhịp thở'],
  ['Hight', 'Cao (cm)'],
  ['Weight', 'Nặng (kg)'],
  ['SPO2', 'SpO2 (%)'],
];

/** Ô tìm ICD-10 trên danh mục Diagnosis của WinSoft (gõ mã hoặc tên, không dấu được). */
function useIcdOptions(cskcbCode: string | undefined, q: string, keep: { code: string; name: string }[]): { value: string; label: string }[] {
  const [rows, setRows] = useState<WsIcd[]>([]);
  useEffect(() => {
    if (!cskcbCode || q.trim().length < 1) return;
    const t = setTimeout(() => {
      wsIcdSearch(cskcbCode, q).then(setRows).catch(() => setRows([]));
    }, 250);
    return () => clearTimeout(t);
  }, [cskcbCode, q]);
  return useMemo(() => {
    const m = new Map<string, string>();
    for (const k of keep) if (k.code) m.set(k.code, `${k.code} · ${k.name}`);
    for (const r of rows) m.set(r.code, `${r.code} · ${r.name}`);
    return [...m].map(([value, label]) => ({ value, label }));
  }, [rows, keep]);
}

/** Chỉ định DV/CLS (frmKB_ChiDinhDichVu) — cần mã hồ sơ (lưu phiếu khám trước). */
function ChiDinhBox(props: { cskcbCode: string; row: WsKhamQueueRow; medicalRecordCode: string; room: string }): React.JSX.Element {
  const { cskcbCode, row, medicalRecordCode, room } = props;
  const [q, setQ] = useState('');
  const [found, setFound] = useState<WsCdService[]>([]);
  const [picked, setPicked] = useState<{ code: string; name: string; price: number; quantity: number; content: string }[]>([]);
  const [orders, setOrders] = useState<WsCdOrder[]>([]);
  const [saving, setSaving] = useState(false);
  const loadOrders = useCallback(() => {
    if (!medicalRecordCode) return setOrders([]);
    wsCdOrders(cskcbCode, row.patientReceiveId, medicalRecordCode).then(setOrders).catch(() => setOrders([]));
  }, [cskcbCode, row.patientReceiveId, medicalRecordCode]);
  useEffect(loadOrders, [loadOrders]);
  useEffect(() => {
    const t = setTimeout(() => {
      wsCdServices(cskcbCode, row.objectCode, q).then(setFound).catch(() => setFound([]));
    }, 250);
    return () => clearTimeout(t);
  }, [cskcbCode, row.objectCode, q]);
  const save = async (): Promise<void> => {
    if (!picked.length) return;
    setSaving(true);
    try {
      const r = await wsCdSave(cskcbCode, {
        patientReceiveId: row.patientReceiveId,
        patientCode: row.patientCode,
        medicalRecordCode,
        departmentCodeOrder: room,
        services: picked.map((p) => ({ serviceCode: p.code, quantity: p.quantity, content: p.content || undefined })),
      });
      showNotification({ color: 'green', title: 'Chỉ định', message: `Đã lưu ${r.orders.length} dịch vụ` });
      setPicked([]);
      loadOrders();
    } catch (e) {
      showNotification({ color: 'red', title: 'Chỉ định', message: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };
  const fmt = (n: number): string => n.toLocaleString('vi-VN');
  if (!medicalRecordCode) {
    return (
      <Text size="xs" c="dimmed">
        Lưu phiếu khám (F5) trước khi chỉ định dịch vụ.
      </Text>
    );
  }
  return (
    <Stack gap={4}>
      <Select
        size="xs"
        label="Chỉ định dịch vụ / CLS"
        placeholder="Gõ mã hoặc tên dịch vụ"
        searchable
        value={null}
        searchValue={q}
        onSearchChange={setQ}
        data={found.map((f) => ({ value: f.code, label: `${f.code} · ${f.name} · ${fmt(f.price)}đ` }))}
        onChange={(v) => {
          const f = found.find((x) => x.code === v);
          if (f) setPicked((p) => [...p, { code: f.code, name: f.name, price: f.price, quantity: 1, content: '' }]);
          setQ('');
        }}
      />
      {(picked.length > 0 || orders.length > 0) && (
        <Table fz="xs" verticalSpacing={2}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Dịch vụ</Table.Th>
              <Table.Th>SL</Table.Th>
              <Table.Th>Đơn giá</Table.Th>
              <Table.Th>Phòng / ghi chú</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {orders.map((o) => (
              <Table.Tr key={o.receiptId}>
                <Table.Td>{o.name || o.code}</Table.Td>
                <Table.Td>{o.quantity}</Table.Td>
                <Table.Td>{fmt(o.price)}</Table.Td>
                <Table.Td>{o.content || o.department}</Table.Td>
                <Table.Td>{o.paid ? <Badge size="xs">Đã thu</Badge> : <Badge size="xs" variant="outline">Chưa thu</Badge>}</Table.Td>
              </Table.Tr>
            ))}
            {picked.map((p, i) => (
              <Table.Tr key={`n${i}`} style={{ background: 'var(--mantine-color-yellow-light)' }}>
                <Table.Td>{p.name}</Table.Td>
                <Table.Td>
                  <NumberInput size="xs" w={60} min={1} max={100} value={p.quantity} onChange={(v) => setPicked((x) => x.map((y, j) => (j === i ? { ...y, quantity: Number(v) || 1 } : y)))} />
                </Table.Td>
                <Table.Td>{fmt(p.price)}</Table.Td>
                <Table.Td>
                  <TextInput size="xs" value={p.content} placeholder="(mặc định theo DM)" onChange={(e) => {
                    const v = e.currentTarget.value;
                    setPicked((x) => x.map((y, j) => (j === i ? { ...y, content: v } : y)));
                  }} />
                </Table.Td>
                <Table.Td>
                  <Button size="compact-xs" variant="subtle" color="red" onClick={() => setPicked((x) => x.filter((_, j) => j !== i))}>
                    Bỏ
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
      {picked.length > 0 && (
        <Group justify="flex-end">
          <Button size="xs" variant="light" loading={saving} onClick={() => save().catch(() => undefined)}>
            Lưu chỉ định ({picked.length})
          </Button>
        </Group>
      )}
    </Stack>
  );
}

/** Kê toa (lưới thuốc của frmHoSoNgoaiTru_PhieuKham) — gửi mọi dòng chưa xuất, gateway lấy giá/kho/BHYT theo danh mục. */
function ToaBox(props: { cskcbCode: string; row: WsKhamQueueRow; medicalRecordCode: string; room: string; soNgayCap: number }): React.JSX.Element {
  const { cskcbCode, row, medicalRecordCode, room, soNgayCap } = props;
  const [q, setQ] = useState('');
  const [found, setFound] = useState<WsToaItem[]>([]);
  const [lines, setLines] = useState<WsToaLine[]>([]);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const load = useCallback(() => {
    if (!medicalRecordCode) return setLines([]);
    wsToaGet(cskcbCode, medicalRecordCode)
      .then((t) => {
        setLines(t.items);
        setDirty(false);
      })
      .catch(() => setLines([]));
  }, [cskcbCode, medicalRecordCode]);
  useEffect(load, [load]);
  useEffect(() => {
    if (!medicalRecordCode) return;
    const t = setTimeout(() => {
      wsToaItems(cskcbCode, room, q).then(setFound).catch(() => setFound([]));
    }, 250);
    return () => clearTimeout(t);
  }, [cskcbCode, room, q, medicalRecordCode]);
  const upd = (i: number, patch: Partial<WsToaLine>): void => {
    setLines((x) => x.map((y, j) => (j === i ? { ...y, ...patch } : y)));
    setDirty(true);
  };
  const save = async (): Promise<void> => {
    const open = lines.filter((l) => !l.status || l.status <= 0);
    if (!open.length) return;
    setSaving(true);
    try {
      const r = await wsToaSave(cskcbCode, { patientReceiveId: row.patientReceiveId, medicalRecordCode, departmentCode: room, soNgayCap, items: open });
      showNotification({ color: 'green', title: 'Toa thuốc', message: `Đã lưu ${r.lines} thuốc` });
      load();
    } catch (e) {
      showNotification({ color: 'red', title: 'Toa thuốc', message: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };
  if (!medicalRecordCode) return <></>;
  const fmt = (n: number | undefined): string => (n ?? 0).toLocaleString('vi-VN');
  return (
    <Stack gap={4}>
      <Select
        size="xs"
        label="Kê toa thuốc"
        placeholder="Gõ tên thuốc / hoạt chất"
        searchable
        value={null}
        searchValue={q}
        onSearchChange={setQ}
        data={found.map((f) => ({
          value: `${f.itemCode}|${f.repositoryCode}`,
          label: `${f.name} · ${f.unit} · tồn ${fmt(f.stock)} · ${f.repositoryName}${f.listBhyt ? ' · BHYT' : ''}`,
          disabled: f.stock <= 0,
        }))}
        onChange={(v) => {
          const f = found.find((x) => `${x.itemCode}|${x.repositoryCode}` === v);
          if (f) {
            setLines((x) => [...x, { itemCode: f.itemCode, name: f.name, repositoryCode: f.repositoryCode, quantity: 1, dateOfIssues: soNgayCap || 1, morning: '', noon: '', afternoon: '', evening: '', instruction: '', status: 0 }]);
            setDirty(true);
          }
          setQ('');
        }}
      />
      {lines.length > 0 && (
        <Table fz="xs" verticalSpacing={2}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Thuốc</Table.Th>
              <Table.Th>Ngày</Table.Th>
              <Table.Th>Sáng</Table.Th>
              <Table.Th>Trưa</Table.Th>
              <Table.Th>Chiều</Table.Th>
              <Table.Th>Tối</Table.Th>
              <Table.Th>SL</Table.Th>
              <Table.Th>Cách dùng</Table.Th>
              <Table.Th>Thành tiền</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {lines.map((l, i) => {
              const ro = (l.status ?? 0) > 0;
              const cell = (f: 'morning' | 'noon' | 'afternoon' | 'evening'): React.JSX.Element => (
                <TextInput size="xs" w={44} disabled={ro} value={l[f] || ''} onChange={(e) => upd(i, { [f]: e.currentTarget.value })} />
              );
              return (
                <Table.Tr key={`${l.rowId || 'n'}-${i}`}>
                  <Table.Td>{l.name || l.itemCode}</Table.Td>
                  <Table.Td>
                    <NumberInput size="xs" w={52} min={0} max={365} disabled={ro} value={l.dateOfIssues} onChange={(v) => upd(i, { dateOfIssues: Number(v) || 0 })} />
                  </Table.Td>
                  <Table.Td>{cell('morning')}</Table.Td>
                  <Table.Td>{cell('noon')}</Table.Td>
                  <Table.Td>{cell('afternoon')}</Table.Td>
                  <Table.Td>{cell('evening')}</Table.Td>
                  <Table.Td>
                    <NumberInput size="xs" w={60} min={1} disabled={ro} value={l.quantity} onChange={(v) => upd(i, { quantity: Number(v) || 0 })} />
                  </Table.Td>
                  <Table.Td>
                    <TextInput size="xs" disabled={ro} value={l.instruction} placeholder="Bắt buộc" onChange={(e) => upd(i, { instruction: e.currentTarget.value })} />
                  </Table.Td>
                  <Table.Td>{l.rowId ? fmt(l.amount) : <Text size="xs" c="dimmed">(khi lưu)</Text>}</Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      )}
      {dirty && (
        <Group justify="flex-end">
          <Button size="xs" variant="light" color="grape" loading={saving} onClick={() => save().catch(() => undefined)}>
            Lưu toa
          </Button>
        </Group>
      )}
    </Stack>
  );
}

export function WinsoftKhamPanel(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const [rooms, setRooms] = useState<{ code: string; name: string; kbhyt: string }[]>([]);
  const [room, setRoom] = useState<string | null>(() => localStorage.getItem(ROOM_KEY));
  const [employee, setEmployee] = useState<string | null>(null);
  const [tackles, setTackles] = useState<{ code: number; name: string }[]>([]);
  const [day, setDay] = useState(today());
  const [status, setStatus] = useState<'0' | '1' | '2'>('0');
  const [rows, setRows] = useState<WsKhamQueueRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [queueMs, setQueueMs] = useState<number>();
  const [error, setError] = useState<string>();
  const [sel, setSel] = useState<WsKhamQueueRow>();
  const [mrCode, setMrCode] = useState<string>('');
  const [form, setForm] = useState<Form>(emptyForm());
  const [visitLoading, setVisitLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [icdQ, setIcdQ] = useState('');
  const [encQ, setEncQ] = useState('');
  const [keep, setKeep] = useState<{ code: string; name: string }[]>([]);
  const icdOptions = useIcdOptions(code, icdQ, keep);
  const encOptions = useIcdOptions(code, encQ, keep);
  const set = <K extends keyof Form>(k: K, v: Form[K]): void => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!code) return;
    wsKhamRooms(code)
      .then((r) => {
        setRooms(r.rooms);
        setEmployee(r.employeeCode);
        setRoom((cur) => (cur && r.rooms.some((x) => x.code === cur) ? cur : r.rooms[0]?.code || null));
      })
      .catch((e: Error) => setError(e.message));
    wsKhamDm(code)
      .then((d) => setTackles(d.tackles))
      .catch(() => setTackles([]));
  }, [code]);
  useEffect(() => {
    if (room) localStorage.setItem(ROOM_KEY, room);
  }, [room]);

  const reload = useCallback(async () => {
    if (!code || !room) return;
    setLoading(true);
    setError(undefined);
    try {
      const r = await wsKhamQueue(code, room, { from: day, to: day, status: Number(status) as 0 | 1 | 2 });
      setRows(r.rows);
      setQueueMs(r.ms);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [code, room, day, status]);
  useEffect(() => {
    reload().catch(() => undefined);
    const t = setInterval(() => reload().catch(() => undefined), 20000);
    return () => clearInterval(t);
  }, [reload]);

  const pick = async (r: WsKhamQueueRow): Promise<void> => {
    if (!code) return;
    setSel(r);
    setVisitLoading(true);
    try {
      const v = await wsKhamVisit(code, r.patientReceiveId, r.receiptId);
      const m = v.medicalRecord;
      setMrCode(m?.MedicalRecordCode || '');
      const k = [
        ...(m?.ICD10_Custom ? [{ code: m.ICD10_Custom, name: m.ICD10Name_Custom || '' }] : []),
        ...v.enclosed,
      ];
      setKeep(k);
      setForm({
        ...emptyForm(),
        reasonIn: m?.ReasonIn || v.reason || '',
        symptoms: m?.Symptoms || '',
        medicalHistory: v.medicalHistory || '',
        diagnosisCustom: m?.DiagnosisCustom || '',
        icd10: m?.ICD10_Custom || '',
        icd10Name: m?.ICD10Name_Custom || '',
        enclosed: v.enclosed.map((x) => x.code),
        tackleCode: m?.TackleCode !== undefined && m?.TackleCode !== null ? String(m.TackleCode) : null,
        treatments: m?.Treatments || '',
        advices: m?.Advices || '',
        vitals: Object.fromEntries(
          VITAL_FIELDS.map(([f]) => [f, String((v.vitals as Record<string, unknown> | null)?.[f] ?? '').trim()])
        ) as WsVitals,
      });
    } catch (e) {
      showNotification({ color: 'red', title: 'Hồ sơ khám', message: (e as Error).message });
    } finally {
      setVisitLoading(false);
    }
  };

  const save = async (): Promise<void> => {
    if (!code || !sel || !room || saving) return;
    if (form.tackleCode === null) {
      showNotification({ color: 'red', title: 'Lưu hồ sơ', message: 'Chọn xử trí khám bệnh.' });
      return;
    }
    setSaving(true);
    try {
      const enclosedNames = new Map(encOptions.map((o) => [o.value, o.label.split(' · ').slice(1).join(' · ')]));
      const r = await wsKhamSave(code, {
        patientReceiveId: sel.patientReceiveId,
        receiptId: sel.receiptId,
        patientCode: sel.patientCode,
        departmentCode: room,
        serviceCode: sel.serviceCode,
        referenceCode: sel.referenceCode,
        medicalRecordCode: mrCode || undefined,
        status: sel.status,
        reasonIn: form.reasonIn,
        symptoms: form.symptoms,
        medicalHistory: form.medicalHistory,
        diagnosisCustom: form.diagnosisCustom,
        icd10: form.icd10 || undefined,
        enclosed: form.enclosed.filter((c) => c !== form.icd10).map((c) => ({ code: c, name: enclosedNames.get(c) })),
        tackleCode: Number(form.tackleCode),
        tackleName: tackles.find((t) => String(t.code) === form.tackleCode)?.name,
        treatments: form.treatments,
        advices: form.advices,
        appointmentDate: form.appointmentDate || undefined,
        soNgayCap: form.soNgayCap,
        maLoaiKcb: sel.maLoaiKcb || '01',
        vitals: form.vitals,
      });
      setMrCode(r.medicalRecordCode);
      showNotification({ color: 'green', title: 'Lưu thành công hồ sơ ngoại trú.', message: `${r.medicalRecordCode}${r.ms ? ` · ${r.ms} ms` : ''}` });
      reload().catch(() => undefined);
    } catch (e) {
      showNotification({ color: 'red', title: 'Lưu không thành công', message: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const fn = (e: KeyboardEvent): void => {
      if (e.key === 'F5') {
        e.preventDefault();
        saveRef.current().catch(() => undefined);
      }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, []);

  const bmi = useMemo(() => {
    const h = Number(form.vitals.Hight) / 100;
    const w = Number(form.vitals.Weight);
    return h > 0 && w > 0 ? (w / (h * h)).toFixed(1) : '';
  }, [form.vitals]);

  return (
    <Stack gap="xs">
      <Group justify="space-between">
        <Group gap="xs">
          <Title order={4}>Khám bệnh</Title>
          <Badge color="teal" variant="light">
            Lưu thẳng vào DB WinSoft (SP WinSoft)
          </Badge>
          {employee && <Badge variant="outline">NV {employee}</Badge>}
        </Group>
        <Text size="xs" c="dimmed">
          F5 lưu · danh sách tự làm mới 20 giây{queueMs !== undefined ? ` · ${queueMs} ms` : ''}
        </Text>
      </Group>
      {error && (
        <Alert color="red" title="DB WinSoft">
          {error}
        </Alert>
      )}
      {!rooms.length && !error && (
        <Alert color="yellow">Tài khoản chưa được phân phòng khám trong WinSoft (Employee.PermissionDepart).</Alert>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 2fr) 3fr', gap: 12, alignItems: 'start' }}>
        <Paper withBorder p="xs">
          <Stack gap={6}>
            <Select size="xs" label="Phòng khám" data={rooms.map((r) => ({ value: r.code, label: r.name }))} value={room} onChange={setRoom} searchable />
            <Group gap={6} grow>
              <TextInput size="xs" type="date" label="Ngày" value={day} onChange={(e) => setDay(e.currentTarget.value || today())} />
              <SegmentedControl
                size="xs"
                value={status}
                onChange={(v) => setStatus(v as '0' | '1' | '2')}
                data={[
                  { value: '0', label: 'Chờ khám' },
                  { value: '1', label: 'Đã khám' },
                  { value: '2', label: 'Kết thúc' },
                ]}
              />
            </Group>
            {loading && !rows.length ? (
              <Loader size="sm" />
            ) : (
              <Table striped highlightOnHover fz="xs" verticalSpacing={4}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>STT</Table.Th>
                    <Table.Th>Mã BN</Table.Th>
                    <Table.Th>Họ tên</Table.Th>
                    <Table.Th>NS</Table.Th>
                    <Table.Th>Đối tượng</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {rows.map((r) => (
                    <Table.Tr
                      key={r.receiptId}
                      onClick={() => pick(r).catch(() => undefined)}
                      style={{ cursor: 'pointer', background: sel?.receiptId === r.receiptId ? 'var(--mantine-color-teal-light)' : undefined }}
                    >
                      <Table.Td>{r.sttCode || r.stt}</Table.Td>
                      <Table.Td>{r.patientCode}</Table.Td>
                      <Table.Td>{r.patientName}</Table.Td>
                      <Table.Td>{r.birthYear}</Table.Td>
                      <Table.Td>{r.objectName}</Table.Td>
                    </Table.Tr>
                  ))}
                  {!rows.length && (
                    <Table.Tr>
                      <Table.Td colSpan={5}>
                        <Text size="xs" c="dimmed">
                          Không có người bệnh
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
            )}
          </Stack>
        </Paper>

        <Paper withBorder p="xs">
          {!sel ? (
            <Text size="sm" c="dimmed">
              Chọn người bệnh trong danh sách chờ.
            </Text>
          ) : (
            <Stack gap={6}>
              <Group justify="space-between">
                <Text fw={600}>
                  {sel.patientCode} · {sel.patientName} · {sel.birthYear} · {sel.gender}
                </Text>
                <Group gap={4}>
                  <Badge variant="light">{sel.objectName}</Badge>
                  <Badge variant="outline">{sel.serviceName || sel.serviceCode}</Badge>
                  {mrCode && <Badge color="teal">{mrCode}</Badge>}
                  {visitLoading && <Loader size="xs" />}
                </Group>
              </Group>
              <SimpleGrid cols={4} spacing={6}>
                {VITAL_FIELDS.map(([f, label]) => (
                  <TextInput
                    key={f}
                    size="xs"
                    label={label}
                    value={form.vitals[f] || ''}
                    maxLength={f === 'SPO2' ? 5 : 8}
                    onChange={(e) => {
                      const v = e.currentTarget.value;
                      setForm((x) => ({ ...x, vitals: { ...x.vitals, [f]: v } }));
                    }}
                  />
                ))}
              </SimpleGrid>
              {bmi && (
                <Text size="xs" c="dimmed">
                  BMI ({bmi})
                </Text>
              )}
              <TextInput size="xs" label="Lý do vào viện" value={form.reasonIn} onChange={(e) => set('reasonIn', e.currentTarget.value)} />
              <Textarea size="xs" autosize minRows={2} label="Quá trình bệnh lý" value={form.symptoms} onChange={(e) => set('symptoms', e.currentTarget.value)} />
              <Textarea size="xs" autosize minRows={1} label="Tiền sử bản thân" value={form.medicalHistory} onChange={(e) => set('medicalHistory', e.currentTarget.value)} />
              <TextInput size="xs" label="Chẩn đoán sơ bộ" maxLength={250} value={form.diagnosisCustom} onChange={(e) => set('diagnosisCustom', e.currentTarget.value)} />
              <Group grow gap={6}>
                <Select
                  size="xs"
                  label="ICD-10 bệnh chính"
                  searchable
                  clearable
                  data={icdOptions}
                  value={form.icd10 || null}
                  onSearchChange={setIcdQ}
                  onChange={(v) => {
                    const o = icdOptions.find((x) => x.value === v);
                    if (o) setKeep((k) => [...k, { code: o.value, name: o.label.split(' · ').slice(1).join(' · ') }]);
                    setForm((f) => ({ ...f, icd10: v || '', icd10Name: o ? o.label.split(' · ').slice(1).join(' · ') : '' }));
                  }}
                />
                <MultiSelect
                  size="xs"
                  label="Bệnh kèm theo"
                  searchable
                  data={encOptions}
                  value={form.enclosed}
                  onSearchChange={setEncQ}
                  onChange={(v) => {
                    setKeep((k) => [
                      ...k,
                      ...encOptions.filter((o) => v.includes(o.value)).map((o) => ({ code: o.value, name: o.label.split(' · ').slice(1).join(' · ') })),
                    ]);
                    set('enclosed', v);
                  }}
                />
              </Group>
              <Group grow gap={6}>
                <Select
                  size="xs"
                  label="Xử trí"
                  required
                  data={tackles.map((t) => ({ value: String(t.code), label: t.name }))}
                  value={form.tackleCode}
                  onChange={(v) => set('tackleCode', v)}
                />
                <TextInput size="xs" label="Phương pháp điều trị" maxLength={200} value={form.treatments} onChange={(e) => set('treatments', e.currentTarget.value)} />
              </Group>
              <Textarea size="xs" autosize minRows={1} label="Lời dặn" maxLength={300} value={form.advices} onChange={(e) => set('advices', e.currentTarget.value)} />
              <Group grow gap={6}>
                <TextInput size="xs" type="date" label="Hẹn tái khám" value={form.appointmentDate} onChange={(e) => set('appointmentDate', e.currentTarget.value)} />
                <NumberInput size="xs" label="Số ngày cấp" min={0} max={90} value={form.soNgayCap} onChange={(v) => set('soNgayCap', Number(v) || 0)} />
              </Group>
              <Group justify="flex-end">
                <Button size="xs" loading={saving} onClick={() => save().catch(() => undefined)}>
                  Lưu (F5)
                </Button>
              </Group>
              {code && room && <ChiDinhBox cskcbCode={code} row={sel} medicalRecordCode={mrCode} room={room} />}
              {code && room && <ToaBox cskcbCode={code} row={sel} medicalRecordCode={mrCode} room={room} soNgayCap={form.soNgayCap} />}
            </Stack>
          )}
        </Paper>
      </div>
    </Stack>
  );
}
