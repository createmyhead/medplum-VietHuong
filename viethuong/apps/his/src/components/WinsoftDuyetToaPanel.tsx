/**
 * Dược | Duyệt toa BHYT - DV trên DB WinSoft — bố cục như e.Medical frmDuyetToa_BHYT_DV_MultiKho:
 * trên = kho (nhóm 2,4 theo quyền NV) + khoảng ngày + Chưa duyệt / Đã duyệt; trái = DS bệnh nhân; phải = chi tiết toa,
 * nút Duyệt (F5) / Hủy duyệt, "Không lấy toa". Lô, đơn giá, thành tiền do gateway tính theo đúng form + SP WinSoft.
 */
import { Alert, Badge, Button, Checkbox, Group, Loader, MultiSelect, Paper, SegmentedControl, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { wsDuocDetail, wsDuocDuyet, wsDuocHuy, wsDuocQueue, type WsDuocLine, type WsDuocRow } from '../lib/legacy-api';

const KHO_KEY = 'his.ws.duoc.kho';
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const fmt = (n: number | undefined): string => (n ?? 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });

export function WinsoftDuyetToaPanel({ initialStatus = 0 }: { initialStatus?: 0 | 1 }): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [status, setStatus] = useState<0 | 1>(initialStatus);
  const [kho, setKho] = useState<{ code: string; name: string }[]>([]);
  const [repos, setRepos] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KHO_KEY) || '[]') as string[];
    } catch {
      return [];
    }
  });
  const [khacNgay, setKhacNgay] = useState(true);
  const [rows, setRows] = useState<WsDuocRow[]>([]);
  const [ms, setMs] = useState<number>();
  const [filter, setFilter] = useState('');
  const [sel, setSel] = useState<WsDuocRow>();
  const [lines, setLines] = useState<WsDuocLine[]>([]);
  const [khongLayToa, setKhongLayToa] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const pick = repos.length ? repos : undefined;
  const loadQueue = useCallback(() => {
    if (!code) return;
    const t = Date.now();
    wsDuocQueue(code, from, khacNgay ? to : from, status, pick)
      .then((r) => {
        setRows(r.rows);
        setKho(r.kho);
        setKhacNgay(r.khacNgay !== false);
        setMs(Date.now() - t);
      })
      .catch((e: Error) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, from, to, status, repos.join(','), khacNgay]);
  useEffect(loadQueue, [loadQueue]);
  useEffect(() => {
    const t = setInterval(loadQueue, 20000);
    return () => clearInterval(t);
  }, [loadQueue]);
  useEffect(() => {
    localStorage.setItem(KHO_KEY, JSON.stringify(repos));
  }, [repos]);
  useEffect(() => {
    setSel(undefined);
    setLines([]);
  }, [status]);

  const open = async (r: WsDuocRow): Promise<void> => {
    if (!code) return;
    setSel(r);
    setKhongLayToa(r.khongLayToa);
    setLoading(true);
    setError(undefined);
    try {
      setLines(await wsDuocDetail(code, r, status, pick));
    } catch (e) {
      setError((e as Error).message);
      setLines([]);
    } finally {
      setLoading(false);
    }
  };

  const duyet = useCallback(async () => {
    if (!code || !sel || status !== 0 || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsDuocDuyet(code, { medicalRecordCode: sel.medicalRecordCode, patientReceiveId: sel.patientReceiveId, rowIdGeneral: sel.rowIdGeneral, repositories: pick, khongLayToa });
      showNotification({ color: 'green', message: `Đã duyệt toa ${sel.patientCode}: ${r.lines.length} dòng, ${fmt(r.total)} đ` });
      setSel(undefined);
      setLines([]);
      loadQueue();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, sel, status, busy, khongLayToa, repos.join(','), loadQueue]);

  const huy = async (): Promise<void> => {
    if (!code || !sel || status !== 1 || !sel.rowIdMedicines) return;
    if (!window.confirm('Bạn có muốn hủy phiếu duyệt kho này hay không?')) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsDuocHuy(code, sel.medicalRecordCode, sel.rowIdMedicines);
      showNotification({ color: 'green', message: r.message || 'Hủy duyệt toa thuốc thành công!' });
      setSel(undefined);
      setLines([]);
      loadQueue();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const k = (e: KeyboardEvent): void => {
      if (e.key === 'F5') {
        e.preventDefault();
        void duyet();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [duyet]);

  const f = filter.trim().toLowerCase();
  const shown = f ? rows.filter((r) => r.patientCode.toLowerCase().includes(f) || r.patientName.toLowerCase().includes(f) || r.medicalRecordCode.toLowerCase().includes(f)) : rows;
  const total = lines.reduce((a, x) => a + x.amount, 0);

  return (
    <Stack gap="xs" p="xs">
      <Group justify="space-between" wrap="nowrap">
        <Title order={4}>Dược | Duyệt toa BHYT - DV</Title>
        <Group gap="xs">
          <MultiSelect
            size="xs"
            w={360}
            placeholder="Tất cả kho được phép"
            data={kho.map((k) => ({ value: k.code, label: k.name }))}
            value={repos}
            onChange={setRepos}
            clearable
          />
          <TextInput size="xs" type="date" value={from} onChange={(e) => setFrom(e.currentTarget.value)} w={140} />
          <TextInput size="xs" type="date" value={to} onChange={(e) => setTo(e.currentTarget.value)} w={140} disabled={!khacNgay} />
          <SegmentedControl
            size="xs"
            value={String(status)}
            onChange={(v) => setStatus(v === '1' ? 1 : 0)}
            data={[
              { value: '0', label: 'Chưa duyệt' },
              { value: '1', label: 'Đã duyệt' },
            ]}
          />
          <Button size="xs" variant="light" onClick={loadQueue}>
            Tải lại
          </Button>
        </Group>
      </Group>
      {error && (
        <Alert color="red" withCloseButton onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
      <Group align="flex-start" wrap="nowrap" gap="xs">
        <Paper withBorder p={4} w={470} style={{ flexShrink: 0 }}>
          <Group justify="space-between" mb={4}>
            <Text size="xs" c="dimmed">
              {shown.length} bệnh nhân{ms !== undefined ? ` · ${ms} ms` : ''}
            </Text>
            <TextInput size="xs" placeholder="Lọc mã / tên BN" value={filter} onChange={(e) => setFilter(e.currentTarget.value)} w={180} />
          </Group>
          <div style={{ maxHeight: 'calc(100vh - 260px)', overflowY: 'auto' }}>
            <Table striped highlightOnHover withRowBorders={false} fz="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Ngày</Table.Th>
                  <Table.Th>Mã BN</Table.Th>
                  <Table.Th>Họ tên</Table.Th>
                  <Table.Th>Đối tượng</Table.Th>
                  <Table.Th>Phòng</Table.Th>
                  {status === 1 && <Table.Th>VP</Table.Th>}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {shown.map((r) => (
                  <Table.Tr
                    key={r.medicalRecordCode + r.rowIdGeneral + r.rowIdMedicines}
                    onClick={() => void open(r)}
                    style={{ cursor: 'pointer', background: sel === r ? 'var(--mantine-color-blue-1)' : undefined }}
                  >
                    <Table.Td>{r.postingDate.slice(0, 10)}</Table.Td>
                    <Table.Td>{r.patientCode}</Table.Td>
                    <Table.Td>
                      {r.patientName} {r.loai && <Badge size="xs">{r.loai}</Badge>}
                    </Table.Td>
                    <Table.Td>{r.objectName}</Table.Td>
                    <Table.Td>{r.departmentName}</Table.Td>
                    {status === 1 && <Table.Td>{r.paid ? 'x' : ''}</Table.Td>}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </div>
        </Paper>
        <Paper withBorder p="xs" style={{ flex: 1, minWidth: 0 }}>
          {!sel ? (
            <Text c="dimmed" size="sm">
              Chọn bệnh nhân bên trái để xem toa.
            </Text>
          ) : (
            <Stack gap="xs">
              <Group justify="space-between">
                <Text fw={600}>
                  {sel.patientName} · {sel.patientCode} · {sel.birthYear} · {sel.gender} · <Badge size="sm">{sel.objectName}</Badge>
                </Text>
                <Text size="xs" c="dimmed">
                  HS {sel.medicalRecordCode}
                  {status === 1 && sel.approvedBy ? ` · duyệt: ${sel.approvedBy}` : ''}
                </Text>
              </Group>
              {loading ? (
                <Loader size="sm" />
              ) : (
                <Table striped withTableBorder fz="xs">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Tên thuốc</Table.Th>
                      <Table.Th>Hoạt chất</Table.Th>
                      <Table.Th>ĐVT</Table.Th>
                      <Table.Th>Kho</Table.Th>
                      <Table.Th>Ngày</Table.Th>
                      <Table.Th>S/T/C/T</Table.Th>
                      <Table.Th ta="right">SL</Table.Th>
                      {status === 1 && <Table.Th>Lô</Table.Th>}
                      <Table.Th ta="right">Đơn giá</Table.Th>
                      <Table.Th ta="right">Thành tiền</Table.Th>
                      <Table.Th>Cách dùng</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {lines.map((l, i) => (
                      <Table.Tr key={l.rowId + '-' + i}>
                        <Table.Td>{l.name}</Table.Td>
                        <Table.Td>{l.active}</Table.Td>
                        <Table.Td>{l.unit}</Table.Td>
                        <Table.Td>{l.repositoryName}</Table.Td>
                        <Table.Td>{l.dateOfIssues}</Table.Td>
                        <Table.Td>{[l.morning, l.noon, l.afternoon, l.evening].map((x) => x || '0').join('/')}</Table.Td>
                        <Table.Td ta="right">{fmt(l.quantity)}</Table.Td>
                        {status === 1 && <Table.Td>{l.shipment}</Table.Td>}
                        <Table.Td ta="right">{fmt(l.unitPrice)}</Table.Td>
                        <Table.Td ta="right">{fmt(l.amount)}</Table.Td>
                        <Table.Td>{l.instruction}</Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              )}
              <Group justify="space-between">
                <Checkbox label="Không lấy toa" checked={khongLayToa} disabled={status !== 0} onChange={(e) => setKhongLayToa(e.currentTarget.checked)} />
                <Group gap="xs">
                  <Text size="sm">
                    Tổng (theo toa kê): <b>{fmt(total)}</b>
                  </Text>
                  {status === 0 ? (
                    <Button size="xs" color="green" loading={busy} disabled={!lines.length} onClick={() => void duyet()}>
                      Duyệt (F5)
                    </Button>
                  ) : (
                    <Button size="xs" color="red" variant="light" loading={busy} disabled={!sel.rowIdMedicines} onClick={() => void huy()}>
                      Hủy duyệt
                    </Button>
                  )}
                </Group>
              </Group>
              {status === 0 && (
                <Text size="xs" c="dimmed">
                  Khi duyệt, thuốc được xuất theo lô (hạn dùng → số lô → ngày nhập) và đơn giá, thành tiền tính lại theo lô như WinSoft.
                </Text>
              )}
            </Stack>
          )}
        </Paper>
      </Group>
    </Stack>
  );
}
