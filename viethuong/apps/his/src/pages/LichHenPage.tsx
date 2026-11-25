import {
  Alert,
  Badge,
  Button,
  Group,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Appointment } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  bookAppointment,
  cancelAppointment,
  checkInAppointment,
  listAppointments,
} from '../lib/appointment';
import { CCCD_SYSTEM } from '../lib/site';

export function LichHenPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [rows, setRows] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [cccd, setCccd] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('09:00');
  const [minutes, setMinutes] = useState('30');
  const [bs, setBs] = useState('BS khám');
  const [reason, setReason] = useState('Tái khám');

  const reload = useCallback(async () => {
    if (!site?.organizationId) return;
    try {
      setRows(await listAppointments(medplum, site, { day }));
    } catch {
      setRows([]);
    }
  }, [medplum, site, day]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const findPatient = async (): Promise<void> => {
    if (!cccd.trim()) {
      showNotification({ color: 'red', message: 'Nhập CCCD' });
      return;
    }
    const p = await medplum.searchOne('Patient', {
      identifier: `${CCCD_SYSTEM}|${cccd.trim()}`,
    });
    if (!p?.id) {
      showNotification({ color: 'yellow', message: 'Không tìm thấy BN — tạo ở tiếp đón trước' });
      return;
    }
    setPatientId(p.id);
    setPatientName(p.name?.[0]?.text || p.id);
  };

  const book = async (): Promise<void> => {
    if (!site || !patientId) {
      showNotification({ color: 'red', message: 'Chọn bệnh nhân' });
      return;
    }
    setLoading(true);
    try {
      const start = new Date(`${day}T${time}:00`);
      const end = new Date(start.getTime() + (Number(minutes) || 30) * 60_000);
      const { appointment } = await bookAppointment(medplum, {
        site,
        patient: { reference: `Patient/${patientId}`, display: patientName },
        start: start.toISOString(),
        end: end.toISOString(),
        practitionerDisplay: bs,
        reason,
      });
      showNotification({ color: 'teal', message: `Đã đặt Appointment/${appointment.id}` });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap="md" maw={800}>
      <div>
        <Title order={2}>Lịch hẹn</Title>
        <Text c="dimmed" size="sm">
          WinSoft Hen_QLyLichHen · App_LichHenKB · His_ChonBacSiLichLamViec ·{' '}
          {site?.organizationRef.display || '—'}
        </Text>
      </div>

      <Alert color="gray">
        Slot chỉ tạo khi book. Online/app dùng cùng API. Nhắc hẹn → `/cskh`.
      </Alert>

      <Group align="flex-end">
        <TextInput label="CCCD BN" value={cccd} onChange={(e) => setCccd(e.currentTarget.value)} />
        <Button variant="light" onClick={() => void findPatient()}>
          Tìm
        </Button>
        <Text size="sm">{patientName || '—'}</Text>
      </Group>

      <Group grow>
        <TextInput label="Ngày" type="date" value={day} onChange={(e) => setDay(e.currentTarget.value)} />
        <TextInput label="Giờ" type="time" value={time} onChange={(e) => setTime(e.currentTarget.value)} />
        <TextInput label="Phút" value={minutes} onChange={(e) => setMinutes(e.currentTarget.value)} />
        <TextInput
          label="Bác sĩ (His_ChonBacSiLichLamViec)"
          value={bs}
          onChange={(e) => setBs(e.currentTarget.value)}
        />
      </Group>
      <TextInput label="Lý do" value={reason} onChange={(e) => setReason(e.currentTarget.value)} />
      <Button loading={loading} onClick={() => void book()}>
        Đặt lịch (Hen_QLyLichHen)
      </Button>

      <Table withTableBorder striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>BN</Table.Th>
            <Table.Th>Giờ</Table.Th>
            <Table.Th>TT</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((a) => {
            const bn = a.participant?.find((p) => p.actor?.reference?.startsWith('Patient/'));
            return (
              <Table.Tr key={a.id}>
                <Table.Td>{bn?.actor?.display || bn?.actor?.reference}</Table.Td>
                <Table.Td>{a.start?.slice(0, 16).replace('T', ' ')}</Table.Td>
                <Table.Td>
                  <Badge size="sm">{a.status}</Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    {a.status === 'booked' && (
                      <Button
                        size="compact-xs"
                        onClick={async () => {
                          await checkInAppointment(medplum, a);
                          void reload();
                        }}
                      >
                        Check-in
                      </Button>
                    )}
                    {a.status !== 'cancelled' && (
                      <Button
                        size="compact-xs"
                        variant="light"
                        color="red"
                        onClick={async () => {
                          await cancelAppointment(medplum, a);
                          void reload();
                        }}
                      >
                        Hủy
                      </Button>
                    )}
                  </Group>
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
