import {
  Badge,
  Button,
  Checkbox,
  Group,
  Paper,
  Radio,
  ScrollArea,
  SegmentedControl,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { DiagnosticReport, ServiceRequest, Specimen } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { isWorklistReady } from '../lib/payment-gate';

type Phase = 'cho-lay-mau' | 'dang-chay' | 'ket-qua';

type Row = {
  sr: ServiceRequest;
  hasSpecimen: boolean;
  report?: DiagnosticReport;
};

/**
 * WinSoft XN | Lấy mẫu - Trả Kết Quả (S3: left list + right result grid).
 */
export function XnLayMauPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [phase, setPhase] = useState<Phase>('dang-chay');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [nhXet, setNhXet] = useState('');
  const [inChuKy, setInChuKy] = useState(false);
  const [kqGio, setKqGio] = useState(true);
  // frmChonLoaiXN — chọn loại XN lấy mẫu tại phòng (nhớ theo máy / cơ sở); phòng do RequireWorkStation chọn
  const loaiKey = `xn-loai-lay-mau:${site?.cskcbCode || ''}`;
  const [loaiXn, setLoaiXn] = useState<string>(() => localStorage.getItem(`xn-loai-lay-mau:${site?.cskcbCode || ''}`) || '');
  const loaiOf = (sr: ServiceRequest): string => sr.category?.[0]?.text || sr.category?.[0]?.coding?.[0]?.display || 'Khác';

  const day = useMemo(() => new Date().toLocaleDateString('vi-VN'), []);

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

      const next: Row[] = [];
      for (const sr of list as ServiceRequest[]) {
        if (!isWorklistReady(sr)) continue;
        const cat = (sr.category?.[0]?.text || sr.code?.text || '').toLowerCase();
        if (
          cat.includes('siêu') ||
          cat.includes('xquang') ||
          cat.includes('x-quang') ||
          cat.includes('nội soi') ||
          cat.includes('cdha') ||
          cat.includes('điện tim')
        ) {
          continue;
        }
        const ref = `ServiceRequest/${sr.id}`;
        next.push({
          sr,
          hasSpecimen: specimenBySr.has(ref),
          report: reportBySr.get(ref),
        });
      }
      setRows(next);
      if (!selectedId && next[0]?.sr.id) setSelectedId(next[0].sr.id);
    } catch (err) {
      showNotification({
        color: 'red',
        title: 'XN',
        message: (err as Error).message || 'Không tải được danh sách',
      });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.organizationId, selectedId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (phase === 'cho-lay-mau' && r.hasSpecimen) return false;
      if (phase === 'dang-chay' && (!r.hasSpecimen || r.report?.status === 'final')) return false;
      if (phase === 'ket-qua' && r.report?.status !== 'final') return false;
      if (loaiXn && loaiOf(r.sr) !== loaiXn) return false;
      if (!term) return true;
      const name = (r.sr.subject?.display || '').toLowerCase();
      const id = (r.sr.id || '').toLowerCase();
      return name.includes(term) || id.includes(term);
    });
  }, [rows, phase, q, loaiXn]); // eslint-disable-line react-hooks/exhaustive-deps
  const dsLoai = useMemo(() => [...new Set(rows.map((r) => loaiOf(r.sr)))].sort((a, b) => a.localeCompare(b, 'vi')), [rows]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = filtered.find((r) => r.sr.id === selectedId) || filtered[0];

  return (
    <Group align="flex-start" gap="md" wrap="nowrap" style={{ minHeight: 480 }}>
      {/* Cột trái — danh sách mẫu */}
      <Paper withBorder p="sm" radius="sm" w={320} style={{ flexShrink: 0 }}>
        <Stack gap="xs">
          <Title order={5}>Xét nghiệm</Title>
          <Text size="xs" c="dimmed">
            Ngày {day} → {day}
          </Text>
          <Radio.Group value={phase} onChange={(v) => setPhase(v as Phase)}>
            <Group gap="xs">
              <Radio value="cho-lay-mau" label="Chờ lấy mẫu" size="xs" />
              <Radio value="dang-chay" label="Đang chạy mẫu" size="xs" />
              <Radio value="ket-qua" label="Kết quả" size="xs" />
            </Group>
          </Radio.Group>
          <Group gap={4} wrap="nowrap">
            <Text size="xs">Xét nghiệm:</Text>
            <select
              style={{ height: 24, fontSize: 12, flex: 1 }}
              value={loaiXn}
              onChange={(e) => {
                setLoaiXn(e.target.value);
                localStorage.setItem(loaiKey, e.target.value);
              }}
            >
              <option value="">Tất cả loại XN</option>
              {[...new Set([...dsLoai, ...(loaiXn ? [loaiXn] : [])])].map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </Group>
          <TextInput
            size="xs"
            placeholder="Mã, họ tên, id mẫu"
            value={q}
            onChange={(e) => setQ(e.currentTarget.value)}
          />
          <Group gap="xs">
            <Button size="compact-xs" loading={loading} onClick={() => void reload()}>
              Làm mới
            </Button>
            <Badge size="sm" variant="light">
              {filtered.length}
            </Badge>
          </Group>
          <ScrollArea h={360}>
            <Table highlightOnHover withTableBorder fz="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Ngày CĐ</Table.Th>
                  <Table.Th>ID</Table.Th>
                  <Table.Th>Họ tên</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {filtered.map((r) => (
                  <Table.Tr
                    key={r.sr.id}
                    style={{
                      cursor: 'pointer',
                      background:
                        selected?.sr.id === r.sr.id ? 'var(--mantine-color-blue-0)' : undefined,
                    }}
                    onClick={() => setSelectedId(r.sr.id || null)}
                  >
                    <Table.Td>
                      {r.sr.authoredOn
                        ? new Date(r.sr.authoredOn).toLocaleDateString('vi-VN')
                        : '—'}
                    </Table.Td>
                    <Table.Td>{(r.sr.id || '').slice(0, 8)}</Table.Td>
                    <Table.Td>{r.sr.subject?.display || '—'}</Table.Td>
                  </Table.Tr>
                ))}
                {filtered.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={3}>
                      <Text size="xs" c="dimmed">
                        {loading ? 'Đang tải…' : 'Không có mẫu — seed CLS hoặc chỉ định XN'}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Stack>
      </Paper>

      {/* Cột phải — chi tiết / nhập KQ */}
      <Paper withBorder p="sm" radius="sm" style={{ flex: 1, minWidth: 0 }}>
        <Stack gap="sm">
          <Group justify="space-between">
            <Title order={5}>Bộ kết quả xét nghiệm</Title>
            <SegmentedControl
              size="xs"
              data={[
                { value: 'kq', label: 'Bộ kết quả xét nghiệm' },
                { value: 'mau', label: 'Mẫu mô tả' },
              ]}
              value="kq"
            />
          </Group>

          {selected ? (
            <>
              <Group grow>
                <TextInput
                  size="xs"
                  label="ID Mẫu"
                  value={(selected.sr.id || '').slice(0, 12)}
                  readOnly
                />
                <TextInput size="xs" label="Ngày lấy mẫu" value={day} readOnly />
                <TextInput size="xs" label="Ngày KQ" value={day} readOnly />
              </Group>
              <Text size="sm" fw={600}>
                {selected.sr.subject?.display || '—'} · {selected.sr.code?.text || 'XN'}
              </Text>
              <ScrollArea h={220}>
                <Table withTableBorder fz="xs">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Xét nghiệm</Table.Th>
                      <Table.Th>Chỉ số</Table.Th>
                      <Table.Th>K.Quả</Table.Th>
                      <Table.Th>Bất thường</Table.Th>
                      <Table.Th>Đơn vị</Table.Th>
                      <Table.Th>BT Nữ</Table.Th>
                      <Table.Th>BT Nam</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    <Table.Tr>
                      <Table.Td colSpan={7}>
                        <Text size="xs" c="dimmed">
                          Mở workbench để nhập chỉ số đầy đủ (WinSoft grid analytes).
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  </Table.Tbody>
                </Table>
              </ScrollArea>
              <Textarea
                size="xs"
                label="Nh. Xét"
                value={nhXet}
                onChange={(e) => setNhXet(e.currentTarget.value)}
                minRows={2}
              />
              <Group gap="md">
                <Checkbox
                  size="xs"
                  label="In kèm ch.ký"
                  checked={inChuKy}
                  onChange={(e) => setInChuKy(e.currentTarget.checked)}
                />
                <Checkbox
                  size="xs"
                  label="KQ + Giờ"
                  checked={kqGio}
                  onChange={(e) => setKqGio(e.currentTarget.checked)}
                />
              </Group>
              <Group gap="xs" wrap="wrap">
                <Button
                  size="xs"
                  onClick={() =>
                    selected.sr.id && navigate(`/cls/xn/${selected.sr.id}`)
                  }
                >
                  F3 — Lưu / Workbench
                </Button>
                <Button size="xs" variant="light">
                  F6 — In KQ
                </Button>
                <Button size="xs" variant="light">
                  Duyệt KQ
                </Button>
                <Button size="xs" variant="default">
                  Sửa
                </Button>
                <Button size="xs" variant="default">
                  Hủy
                </Button>
                <Button size="xs" variant="outline">
                  In Nhãn
                </Button>
                <Button size="xs" variant="outline">
                  Hẹn Trả KQ
                </Button>
              </Group>
            </>
          ) : (
            <Text size="sm" c="dimmed">
              Chọn một mẫu bên trái (WinSoft XN | Lấy mẫu - Trả Kết Quả).
            </Text>
          )}
        </Stack>
      </Paper>
    </Group>
  );
}
