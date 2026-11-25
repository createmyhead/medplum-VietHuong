import {
  Badge,
  Button,
  Group,
  SegmentedControl,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { DiagnosticReport, ServiceRequest, Specimen } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import { isWorklistReady } from '../lib/payment-gate';

type RowState = {
  sr: ServiceRequest;
  hasSpecimen: boolean;
  reportStatus?: string;
};

/**
 * WinSoft Lab_DanhSachLayMau_KQ / XN_DSLayMau_KQ / worklist CĐHA.
 */
export function ClsQueuePage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const defaultCat = role === 'ktv-cdha' ? 'cdha' : role === 'ktv-xn' ? 'xn' : 'all';
  const [filter, setFilter] = useState(defaultCat);
  const [phase, setPhase] = useState('all');
  const [rows, setRows] = useState<RowState[]>([]);
  const [loading, setLoading] = useState(false);
  const [sender, setSender] = useState(() => localStorage.getItem('vh.cls.sender') || '');

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const [list, specimens, reports] = await Promise.all([
        medplum.searchResources('ServiceRequest', {
          status: 'active,completed',
          _compartment: `Organization/${site.organizationId}`,
          _sort: '-authored',
          _count: 100,
        }),
        medplum.searchResources('Specimen', {
          _compartment: `Organization/${site.organizationId}`,
          _count: 100,
          _sort: '-_lastUpdated',
        }),
        medplum.searchResources('DiagnosticReport', {
          _compartment: `Organization/${site.organizationId}`,
          _count: 100,
          _sort: '-issued',
        }),
      ]);

      const specimenBySr = new Set<string>();
      for (const s of specimens as Specimen[]) {
        for (const r of s.request || []) {
          if (r.reference?.startsWith('ServiceRequest/')) {
            specimenBySr.add(r.reference);
          }
        }
      }
      const reportBySr = new Map<string, DiagnosticReport>();
      for (const rp of reports as DiagnosticReport[]) {
        for (const b of rp.basedOn || []) {
          if (b.reference?.startsWith('ServiceRequest/') && !reportBySr.has(b.reference)) {
            reportBySr.set(b.reference, rp);
          }
        }
      }

      const filtered = list
        .filter((sr) => {
          if (sr.status === 'active' && !isWorklistReady(sr)) return false;
          const cat = sr.category?.[0]?.text || '';
          if (filter === 'xn') return cat === 'xn';
          if (filter === 'cdha') return cat === 'cdha';
          return cat === 'xn' || cat === 'cdha' || cat === 'thu-thuat';
        })
        .map((sr) => {
          const ref = `ServiceRequest/${sr.id}`;
          return {
            sr,
            hasSpecimen: specimenBySr.has(ref) || sr.category?.[0]?.text === 'cdha',
            reportStatus: reportBySr.get(ref)?.status,
          };
        });

      setRows(filtered);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.organizationId, filter]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 10000);
    return () => window.clearInterval(t);
  }, [reload]);

  const visible = useMemo(() => {
    if (phase === 'all') return rows;
    if (phase === 'cho-mau') return rows.filter((r) => !r.hasSpecimen && r.sr.status === 'active');
    if (phase === 'da-mau') {
      return rows.filter((r) => r.hasSpecimen && !r.reportStatus && r.sr.status === 'active');
    }
    if (phase === 'co-kq') return rows.filter((r) => !!r.reportStatus);
    return rows;
  }, [rows, phase]);

  const openWorkbench = (sr: ServiceRequest): void => {
    const cat = sr.category?.[0]?.text;
    if (cat === 'cdha') {
      navigate(`/cls/cdha/${sr.id}`);
    } else {
      navigate(`/cls/xn/${sr.id}`);
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Worklist CLS</Title>
          <Text c="dimmed" size="sm">
            WinSoft Lab_DanhSachLayMau_KQ · XN_DSLayMau_KQ · {site.organizationRef.display} · CSKCB{' '}
            {site.cskcbCode}
          </Text>
        </div>
        <Group>
          <Button variant="light" onClick={() => navigate('/cls/so/xn')}>
            Sổ XN
          </Button>
          <Button variant="light" onClick={() => navigate('/cls/so/cdha')}>
            Sổ CĐHA
          </Button>
          <Button variant="light" onClick={() => navigate('/cls/connect')}>
            Connect máy
          </Button>
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
        </Group>
      </Group>

      <Group align="flex-end">
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          data={[
            { label: 'Tất cả', value: 'all' },
            { label: 'XN', value: 'xn' },
            { label: 'CĐHA', value: 'cdha' },
          ]}
        />
        <SegmentedControl
          value={phase}
          onChange={setPhase}
          data={[
            { label: 'Mọi TT', value: 'all' },
            { label: 'Chờ lấy mẫu', value: 'cho-mau' },
            { label: 'Đã lấy / chờ KQ', value: 'da-mau' },
            { label: 'Có KQ', value: 'co-kq' },
          ]}
        />
        <TextInput
          label="Người gửi mẫu (His_NguoiGuiMau)"
          placeholder="KTV / điều dưỡng…"
          value={sender}
          onChange={(e) => {
            const v = e.currentTarget.value;
            setSender(v);
            localStorage.setItem('vh.cls.sender', v);
          }}
          w={260}
        />
      </Group>
      <Text size="xs" c="dimmed">
        Pacs_CT/MRI/XQ · Lab_DSBenhNhanGuiMau · mở worklist từng dòng · DM loại XN/đơn vị đo tại
        `/danh-muc`
      </Text>

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>BN</Table.Th>
            <Table.Th>Loại</Table.Th>
            <Table.Th>Dịch vụ</Table.Th>
            <Table.Th>Mẫu</Table.Th>
            <Table.Th>KQ</Table.Th>
            <Table.Th>Chỉ định</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {visible.map(({ sr, hasSpecimen, reportStatus }) => (
            <Table.Tr key={sr.id}>
              <Table.Td>{sr.subject?.display || sr.subject?.reference}</Table.Td>
              <Table.Td>
                <Badge color={sr.category?.[0]?.text === 'cdha' ? 'grape' : 'blue'}>
                  {sr.category?.[0]?.text || '—'}
                </Badge>
              </Table.Td>
              <Table.Td>{sr.code?.text || sr.code?.coding?.[0]?.display}</Table.Td>
              <Table.Td>
                {sr.category?.[0]?.text === 'cdha' ? (
                  <Text size="xs" c="dimmed">
                    —
                  </Text>
                ) : (
                  <Badge color={hasSpecimen ? 'teal' : 'orange'} variant="light">
                    {hasSpecimen ? 'Đã lấy' : 'Chưa lấy'}
                  </Badge>
                )}
              </Table.Td>
              <Table.Td>
                {reportStatus ? (
                  <Badge color={reportStatus === 'final' ? 'teal' : 'yellow'}>{reportStatus}</Badge>
                ) : (
                  <Text size="xs" c="dimmed">
                    —
                  </Text>
                )}
              </Table.Td>
              <Table.Td>
                <Text size="xs">{sr.status}</Text>
              </Table.Td>
              <Table.Td>
                <Button size="xs" onClick={() => openWorkbench(sr)}>
                  {sr.category?.[0]?.text === 'cdha' ? 'Pacs / KQ' : 'Lấy mẫu / KQ'}
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
          {visible.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={7}>
                <Text c="dimmed" size="sm">
                  {loading ? 'Đang tải…' : 'Không có chỉ định phù hợp bộ lọc.'}
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
