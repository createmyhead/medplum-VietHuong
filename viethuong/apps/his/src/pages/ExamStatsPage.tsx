import { Alert, Paper, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core';
import type { Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';

type PivotRow = { practitioner: string; total: number; finished: number; inProgress: number };

/**
 * WinSoft BaoCao_TKeLuotKhamBenh / KB_PivotTKeTheoBSY / KB_TKTheoBSY — lớp 1.
 */
export function ExamStatsPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [today, setToday] = useState<number | null>(null);
  const [finished, setFinished] = useState<number | null>(null);
  const [inProgress, setInProgress] = useState<number | null>(null);
  const [pivot, setPivot] = useState<PivotRow[]>([]);

  useEffect(() => {
    if (!site?.organizationId) return;
    let cancelled = false;
    (async () => {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const date = `ge${start.toISOString()}`;
      const org = `Organization/${site.organizationId}`;
      try {
        const [all, fin, prog, encs] = await Promise.all([
          medplum.search('Encounter', {
            date,
            _compartment: org,
            _count: 0,
            _total: 'accurate',
          }),
          medplum.search('Encounter', {
            date,
            status: 'finished',
            _compartment: org,
            _count: 0,
            _total: 'accurate',
          }),
          medplum.search('Encounter', {
            date,
            status: 'in-progress,arrived,onleave',
            _compartment: org,
            _count: 0,
            _total: 'accurate',
          }),
          medplum.searchResources('Encounter', {
            date,
            _compartment: org,
            _count: 200,
            _sort: '-date',
          }),
        ]);
        if (cancelled) return;
        setToday(all.total ?? 0);
        setFinished(fin.total ?? 0);
        setInProgress(prog.total ?? 0);
        setPivot(buildPivot(encs));
      } catch {
        if (!cancelled) {
          setToday(null);
          setFinished(null);
          setInProgress(null);
          setPivot([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site?.organizationId]);

  if (!site?.organizationId) {
    return <Alert color="orange">Chọn CSKCB trước.</Alert>;
  }

  const card = (label: string, value: number | null): React.JSX.Element => (
    <Paper withBorder p="md">
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text fw={700} size="xl">
        {value == null ? '—' : value}
      </Text>
    </Paper>
  );

  return (
    <Stack gap="md" maw={860}>
      <div>
        <Title order={2}>Thống kê lượt khám</Title>
        <Text c="dimmed" size="sm">
          WinSoft BaoCao_TKeLuotKhamBenh · KB_PivotTKeTheoBSY · hôm nay ·{' '}
          {site.organizationRef.display}
        </Text>
      </div>
      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        {card('Tổng đợt khám', today)}
        {card('Đang khám / onleave', inProgress)}
        {card('Đã khóa (finished)', finished)}
      </SimpleGrid>

      <Title order={4}>Pivot theo BS (KB_PivotTKeTheoBSY)</Title>
      <Table striped withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Bác sĩ / KTV</Table.Th>
            <Table.Th ta="right">Tổng</Table.Th>
            <Table.Th ta="right">Đang khám</Table.Th>
            <Table.Th ta="right">Đã khóa</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {pivot.map((r) => (
            <Table.Tr key={r.practitioner}>
              <Table.Td>{r.practitioner}</Table.Td>
              <Table.Td ta="right">{r.total}</Table.Td>
              <Table.Td ta="right">{r.inProgress}</Table.Td>
              <Table.Td ta="right">{r.finished}</Table.Td>
            </Table.Tr>
          ))}
          {pivot.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed">Chưa có Encounter hôm nay.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}

function buildPivot(encs: Encounter[]): PivotRow[] {
  const map = new Map<string, PivotRow>();
  for (const e of encs) {
    const part =
      e.participant?.find((p) =>
        p.type?.some((t) => t.coding?.some((c) => c.code === 'PPRF' || c.code === 'ATND'))
      ) || e.participant?.[0];
    const name = part?.individual?.display || part?.individual?.reference || '(chưa gán BS)';
    const row = map.get(name) || { practitioner: name, total: 0, finished: 0, inProgress: 0 };
    row.total += 1;
    if (e.status === 'finished') row.finished += 1;
    if (e.status === 'in-progress' || e.status === 'arrived' || e.status === 'onleave') {
      row.inProgress += 1;
    }
    map.set(name, row);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}
