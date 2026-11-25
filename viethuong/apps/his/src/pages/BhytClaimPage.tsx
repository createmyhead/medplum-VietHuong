import {
  Alert,
  Badge,
  Button,
  Group,
  Paper,
  ScrollArea,
  SegmentedControl,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatVnd } from '@viethuong/bhyt-calc';
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  legacyBv01Detail,
  legacyBv01List,
  type LegacyBv01Detail,
  type LegacyBv01Row,
} from '../lib/legacy-api';
import { getLegacyConnForRequest } from '../lib/legacy-session';

type Phase = 'cho' | 'luu' | 'gui' | 'all';

function money(n?: number | null): string {
  if (n == null || Number.isNaN(Number(n))) return '—';
  try {
    return formatVnd(Number(n));
  } catch {
    return String(n);
  }
}

function genderLabel(g?: number): string {
  if (g === 0) return 'Nữ';
  if (g === 1) return 'Nam';
  return '—';
}

/**
 * WinSoft BHYT · Kiểm duyệt BV01 (ConfirmPatientBV01 / ReportBHYT) — L1 đọc SQL.
 */
export function BhytClaimPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const [phase, setPhase] = useState<Phase>('cho');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState<LegacyBv01Row[]>([]);
  const [selectedId, setSelectedId] = useState<number>();
  const [detail, setDetail] = useState<LegacyBv01Detail>();
  const [services, setServices] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const reload = useCallback(async () => {
    if (!site?.cskcbCode) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const conn = getLegacyConnForRequest(site.cskcbCode);
      const result = await legacyBv01List({
        ...conn,
        cskcbCode: site.cskcbCode,
        date,
        phase,
      });
      if (!result.ok) {
        showNotification({ color: 'red', message: result.error || 'Không tải DS BV01' });
        setRows([]);
        return;
      }
      setRows(result.rows || []);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [site?.cskcbCode, date, phase]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const openRow = async (id: number): Promise<void> => {
    if (!site?.cskcbCode) return;
    setSelectedId(id);
    setDetailLoading(true);
    try {
      const conn = getLegacyConnForRequest(site.cskcbCode);
      const result = await legacyBv01Detail({
        ...conn,
        cskcbCode: site.cskcbCode,
        patientReceiveId: id,
      });
      if (!result.ok || !result.row) {
        showNotification({ color: 'red', message: result.error || 'Không tải chi tiết' });
        setDetail(undefined);
        setServices([]);
        return;
      }
      setDetail(result.row);
      setServices(result.details || []);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setDetailLoading(false);
    }
  };

  if (!site?.organizationId) {
    return <Alert color="orange">Chọn CSKCB trước.</Alert>;
  }

  return (
    <Stack gap="sm">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <div>
          <Title order={3}>BHYT — Kiểm duyệt BV01</Title>
          <Text size="xs" c="dimmed">
            WinSoft ConfirmPatientBV01 / ReportBHYT · {site.organizationRef.display} · chỉ đọc L1
          </Text>
        </div>
        <Group gap="xs">
          <TextInput
            size="xs"
            type="date"
            label="Ngày"
            value={date}
            onChange={(e) => setDate(e.currentTarget.value)}
          />
          <Button size="xs" variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
          <Button size="xs" variant="default" component={Link} to="/giam-dinh/bao-cao">
            Báo cáo 19/20/21
          </Button>
        </Group>
      </Group>

      <SegmentedControl
        value={phase}
        onChange={(v) => setPhase(v as Phase)}
        data={[
          { label: 'Chờ lưu BV', value: 'cho' },
          { label: 'Đã lưu BV', value: 'luu' },
          { label: 'Đã gửi GĐ', value: 'gui' },
          { label: 'Tất cả', value: 'all' },
        ]}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 0.9fr) minmax(360px, 1.4fr)',
          gap: 8,
          alignItems: 'start',
        }}
      >
        {/* DS khám bệnh */}
        <Paper withBorder p="xs" radius="sm">
          <Text fw={700} size="sm" mb="xs">
            DS khám bệnh ({rows.length})
          </Text>
          <ScrollArea h={560}>
            <Table striped highlightOnHover fz="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Ngày</Table.Th>
                  <Table.Th>Mã BN</Table.Th>
                  <Table.Th>Họ tên</Table.Th>
                  <Table.Th>ĐT</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((r) => {
                  const id = Number(r.patientReceiveId);
                  const active = id === selectedId;
                  return (
                    <Table.Tr
                      key={id}
                      style={{
                        cursor: 'pointer',
                        background: active ? 'var(--mantine-color-teal-0)' : undefined,
                      }}
                      onClick={() => void openRow(id)}
                    >
                      <Table.Td>
                        {r.createDate
                          ? new Date(r.createDate).toLocaleTimeString('vi-VN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </Table.Td>
                      <Table.Td>{r.patientCode}</Table.Td>
                      <Table.Td>
                        <Text size="xs" fw={600}>
                          {r.patientName}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {r.birthYear || '—'} · {genderLabel(r.gender)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge size="xs" color="teal">
                          B
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
                {rows.length === 0 && !loading && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="xs">
                        Không có hồ sơ trong bộ lọc.
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>

        {/* Thông tin khám / BV01 */}
        <Paper withBorder p="sm" radius="sm">
          {!detail && (
            <Text c="dimmed" size="sm">
              {detailLoading ? 'Đang tải…' : 'Chọn BN bên trái để xem Kiểm duyệt BV01.'}
            </Text>
          )}
          {detail && (
            <Stack gap="sm">
              <Group justify="space-between">
                <div>
                  <Text fw={700}>
                    {detail.patientName}{' '}
                    <Text span size="sm" c="dimmed">
                      ({detail.patientCode})
                    </Text>
                  </Text>
                  <Text size="xs" c="dimmed">
                    {detail.departmentName || '—'} · MA_LK {detail.maLk || '—'} · Report{' '}
                    {detail.reportId || '—'}
                  </Text>
                </div>
                <Group gap="xs">
                  <Badge color={detail.confirmBv01 === 1 ? 'teal' : 'yellow'}>
                    {detail.confirmBv01 === 1 ? 'Đã lưu BV' : 'Chờ lưu BV'}
                  </Badge>
                  {!!detail.sendFile && <Badge color="blue">Đã gửi GĐ</Badge>}
                </Group>
              </Group>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                <TextInput size="xs" label="Số thẻ" value={detail.serial || ''} readOnly />
                <TextInput size="xs" label="ĐKBĐ" value={detail.kcbbdCode || ''} readOnly />
                <TextInput
                  size="xs"
                  label="Vào"
                  value={
                    detail.dateInto ? new Date(detail.dateInto).toLocaleString('vi-VN') : ''
                  }
                  readOnly
                />
                <TextInput
                  size="xs"
                  label="Ra"
                  value={
                    detail.dateOut ? new Date(detail.dateOut).toLocaleString('vi-VN') : ''
                  }
                  readOnly
                />
                <TextInput
                  size="xs"
                  label="Lý do vv"
                  value={detail.lyDoVv || detail.reason || ''}
                  readOnly
                  style={{ gridColumn: '1 / -1' }}
                />
                <TextInput
                  size="xs"
                  label="Triệu chứng"
                  value={detail.symptoms || ''}
                  readOnly
                  style={{ gridColumn: '1 / -1' }}
                />
                <TextInput
                  size="xs"
                  label="ICD chính"
                  value={
                    [detail.icd10, detail.icd10Name].filter(Boolean).join(' — ') || ''
                  }
                  readOnly
                  style={{ gridColumn: '1 / -1' }}
                />
                <TextInput
                  size="xs"
                  label="ICD kèm theo"
                  value={detail.icd10Kt || ''}
                  readOnly
                  style={{ gridColumn: '1 / -1' }}
                />
                <TextInput size="xs" label="BS khám" value={detail.doctorName || ''} readOnly />
                <TextInput
                  size="xs"
                  label="Mức hưởng"
                  value={detail.rateBhyt != null ? `${detail.rateBhyt}%` : ''}
                  readOnly
                />
              </div>

              <Group grow>
                <Paper withBorder p="xs">
                  <Text size="xs" c="dimmed">
                    Tổng tiền
                  </Text>
                  <Text fw={700}>{money(detail.totalAmount)}</Text>
                </Paper>
                <Paper withBorder p="xs">
                  <Text size="xs" c="dimmed">
                    BHYT / TongBH
                  </Text>
                  <Text fw={700}>{money(detail.tongBh ?? detail.bhytPay)}</Text>
                </Paper>
                <Paper withBorder p="xs">
                  <Text size="xs" c="dimmed">
                    BN trả
                  </Text>
                  <Text fw={700}>{money(detail.bnTraBh ?? detail.patientPay)}</Text>
                </Paper>
              </Group>

              <Group gap="xs">
                <Text size="xs">
                  Mạch {detail.pulse || '—'} · HA {detail.bloodPressure || '—'}/
                  {detail.bloodPressure1 || '—'} · °C {detail.temperature || '—'} · CN{' '}
                  {detail.weight || '—'} · CC {detail.height || '—'}
                </Text>
              </Group>

              <Text fw={600} size="sm">
                Dịch vụ / chi phí (ReportBHYTDetail)
              </Text>
              <ScrollArea h={220}>
                <Table striped fz="xs">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Mã DV</Table.Th>
                      <Table.Th>SL</Table.Th>
                      <Table.Th>Đơn giá</Table.Th>
                      <Table.Th>Thành tiền</Table.Th>
                      <Table.Th>BH trả</Table.Th>
                      <Table.Th>BN trả</Table.Th>
                      <Table.Th>%</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {services.map((s, i) => (
                      <Table.Tr key={i}>
                        <Table.Td>{String(s.serviceCode ?? '')}</Table.Td>
                        <Table.Td>{String(s.quantity ?? '')}</Table.Td>
                        <Table.Td>{money(s.servicePrice as number)}</Table.Td>
                        <Table.Td>{money(s.amount as number)}</Table.Td>
                        <Table.Td>{money(s.bhytPay as number)}</Table.Td>
                        <Table.Td>{money(s.patientPay as number)}</Table.Td>
                        <Table.Td>{s.rateBhyt != null ? String(s.rateBhyt) : '—'}</Table.Td>
                      </Table.Tr>
                    ))}
                    {services.length === 0 && (
                      <Table.Tr>
                        <Table.Td colSpan={7}>
                          <Text c="dimmed" size="xs">
                            {detail.reportId
                              ? 'Chưa có dòng chi tiết / chưa lưu BV.'
                              : 'Chưa có ReportBHYT — chờ lưu BV01 trên WinSoft.'}
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    )}
                  </Table.Tbody>
                </Table>
              </ScrollArea>

              <Alert color="gray" py="xs">
                L1 chỉ đọc. Lưu BV / gửi GĐ / XML 130 ghi vẫn trên WinSoft hoặc bước L3 sau.
              </Alert>
            </Stack>
          )}
        </Paper>
      </div>
    </Stack>
  );
}
