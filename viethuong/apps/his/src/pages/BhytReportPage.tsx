import {
  Alert,
  Button,
  Group,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatVnd } from '@viethuong/bhyt-calc';
import type { BhytReportSummary } from '@viethuong/xml130';
import { useMedplum } from '@medplum/react';
import React, { useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { buildBhytReport } from '../lib/bhyt-claim';

const MAU_OPTIONS = [
  { value: '19', label: 'Mẫu 19' },
  { value: '20', label: 'Mẫu 20' },
  { value: '21', label: 'Mẫu 21' },
  { value: '79a', label: '79a' },
  { value: '80a', label: '80a' },
  { value: 'BV01', label: 'BV01' },
];

export function BhytReportPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const defaultYm = new Date().toISOString().slice(0, 7);
  const [mau, setMau] = useState<string | null>('79a');
  const [period, setPeriod] = useState<string | null>(defaultYm);
  const [report, setReport] = useState<BhytReportSummary>();
  const [loading, setLoading] = useState(false);

  const periods = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const v = d.toISOString().slice(0, 7);
    return { value: v, label: v };
  });

  const run = async (): Promise<void> => {
    if (!site || !mau || !period) return;
    setLoading(true);
    try {
      const r = await buildBhytReport(
        medplum,
        site,
        mau as BhytReportSummary['mau'],
        period
      );
      setReport(r);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={2}>Báo cáo BHYT</Title>
          <Text c="dimmed" size="sm">
            Tổng hợp stub từ Claim đã tạo / đã gửi — đối chiếu cổng khi có môi trường thử
          </Text>
        </div>
        <Button component={Link} to="/giam-dinh" variant="light">
          ← Giám định
        </Button>
      </Group>

      <Alert color="gray">
        Mẫu 19/20/21/79a/80a/BV01 là khung số liệu từ Claim FHIR. Layout in/CSV đầy đủ và đối
        soát cổng → sau khi có tài khoản thử (Q5).
      </Alert>

      <Group align="flex-end">
        <Select label="Mẫu" data={MAU_OPTIONS} value={mau} onChange={setMau} w={140} />
        <Select label="Kỳ (YYYY-MM)" data={periods} value={period} onChange={setPeriod} w={160} />
        <Button loading={loading} onClick={() => void run()}>
          Tổng hợp
        </Button>
      </Group>

      {report && (
        <Stack gap="sm">
          <Group>
            <Text fw={600}>
              {report.mau} · CSKCB {report.maCskcb} · {report.period}
            </Text>
            <Text size="sm">{report.soHoSo} hồ sơ</Text>
            <Text size="sm">Tổng {formatVnd(report.tongChi)}</Text>
            <Text size="sm">BHTT {formatVnd(report.bhTt)}</Text>
            <Text size="sm">BNCCT {formatVnd(report.bnCct)}</Text>
            <Text size="sm">BNTT {formatVnd(report.bnTt)}</Text>
          </Group>

          <Table withTableBorder striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>MA_LK</Table.Th>
                <Table.Th>Họ tên</Table.Th>
                <Table.Th ta="right">Tổng</Table.Th>
                <Table.Th ta="right">BHTT</Table.Th>
                <Table.Th ta="right">BN</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {report.rows.map((row) => (
                <Table.Tr key={row.maLk}>
                  <Table.Td>{row.maLk}</Table.Td>
                  <Table.Td>{row.hoTen}</Table.Td>
                  <Table.Td ta="right">{formatVnd(row.t_tongchi)}</Table.Td>
                  <Table.Td ta="right">{formatVnd(row.t_bhtt)}</Table.Td>
                  <Table.Td ta="right">{formatVnd(row.t_bncct + row.t_bntt)}</Table.Td>
                </Table.Tr>
              ))}
              {!report.rows.length && (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Text c="dimmed" size="sm">
                      Chưa có Claim trong kỳ — xuất XML tại Giám định trước
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Stack>
      )}
    </Stack>
  );
}
