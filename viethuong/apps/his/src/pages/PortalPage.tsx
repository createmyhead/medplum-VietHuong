import {
  Alert,
  Button,
  Group,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type {
  Appointment,
  DiagnosticReport,
  MedicationRequest,
  Patient,
} from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { listAppointments } from '../lib/appointment';
import { CCCD_SYSTEM } from '../lib/site';

/**
 * Portal BN stub — tra cứu bằng CCCD (phiên staff demo).
 * Bản production: Patient login / ProjectMembership %patient.
 */
export function PortalPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [cccd, setCccd] = useState('');
  const [patient, setPatient] = useState<Patient>();
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [meds, setMeds] = useState<MedicationRequest[]>([]);
  const [reports, setReports] = useState<DiagnosticReport[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async (): Promise<void> => {
    if (!site?.organizationId || !cccd.trim()) {
      showNotification({ color: 'red', message: 'Nhập CCCD' });
      return;
    }
    setLoading(true);
    try {
      const p = await medplum.searchOne('Patient', {
        identifier: `${CCCD_SYSTEM}|${cccd.trim()}`,
      });
      if (!p?.id) {
        showNotification({ color: 'yellow', message: 'Không tìm thấy hồ sơ' });
        setPatient(undefined);
        setAppts([]);
        setMeds([]);
        setReports([]);
        return;
      }
      setPatient(p);
      const [a, m, r] = await Promise.all([
        listAppointments(medplum, site, { patientId: p.id }),
        medplum.searchResources('MedicationRequest', {
          subject: `Patient/${p.id}`,
          _compartment: `Organization/${site.organizationId}`,
          _count: 20,
        }),
        medplum.searchResources('DiagnosticReport', {
          subject: `Patient/${p.id}`,
          _compartment: `Organization/${site.organizationId}`,
          _count: 20,
        }),
      ]);
      setAppts(a);
      setMeds(m);
      setReports(r);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap="md" maw={720}>
      <div>
        <Title order={2}>Portal bệnh nhân</Title>
        <Text c="dimmed" size="sm">
          Xem lịch hẹn · toa · kết quả CLS (stub tra CCCD)
        </Text>
      </div>

      <Alert color="gray">
        Demo dùng phiên nhân viên. Go-live: đăng nhập Patient + AccessPolicy %patient (foomedical).
      </Alert>

      <Group align="flex-end">
        <TextInput
          label="CCCD"
          value={cccd}
          onChange={(e) => setCccd(e.currentTarget.value)}
          style={{ flex: 1 }}
        />
        <Button loading={loading} onClick={() => void load()}>
          Xem hồ sơ
        </Button>
      </Group>

      {patient && (
        <>
          <Text fw={600}>{patient.name?.[0]?.text}</Text>

          <Title order={5}>Lịch hẹn</Title>
          <Table withTableBorder>
            <Table.Tbody>
              {appts.map((a) => (
                <Table.Tr key={a.id}>
                  <Table.Td>{a.start?.slice(0, 16).replace('T', ' ')}</Table.Td>
                  <Table.Td>{a.status}</Table.Td>
                  <Table.Td>{a.description || a.reasonCode?.[0]?.text}</Table.Td>
                </Table.Tr>
              ))}
              {!appts.length && (
                <Table.Tr>
                  <Table.Td>
                    <Text c="dimmed" size="sm">
                      Chưa có lịch
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>

          <Title order={5}>Toa thuốc</Title>
          <Table withTableBorder>
            <Table.Tbody>
              {meds.map((m) => (
                <Table.Tr key={m.id}>
                  <Table.Td>{m.medicationCodeableConcept?.text}</Table.Td>
                  <Table.Td>{m.status}</Table.Td>
                </Table.Tr>
              ))}
              {!meds.length && (
                <Table.Tr>
                  <Table.Td>
                    <Text c="dimmed" size="sm">
                      Chưa có toa
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>

          <Title order={5}>Kết quả CLS</Title>
          <Table withTableBorder>
            <Table.Tbody>
              {reports.map((r) => (
                <Table.Tr key={r.id}>
                  <Table.Td>{r.code?.text || r.id}</Table.Td>
                  <Table.Td>{r.status}</Table.Td>
                  <Table.Td>{r.issued?.slice(0, 10)}</Table.Td>
                </Table.Tr>
              ))}
              {!reports.length && (
                <Table.Tr>
                  <Table.Td>
                    <Text c="dimmed" size="sm">
                      Chưa có kết quả
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </>
      )}
    </Stack>
  );
}
