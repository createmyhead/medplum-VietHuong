import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Code,
  Group,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Claim, Encounter } from '@medplum/fhirtypes';
import { formatVnd } from '@viethuong/bhyt-calc';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  buildAndStoreXml130,
  CHECKIN_SYSTEM,
  CLAIM_XML_SYSTEM,
  claimStatusOf,
  listBhytEncounters,
  listClaims,
  loadBangKe,
  maLkFromEncounter,
  stubSubmitBatch,
  stubSubmitClaim,
  type BangKeBundle,
  type BhytClaimStatus,
} from '../lib/bhyt-claim';

function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const STATUS_COLOR: Record<BhytClaimStatus, string> = {
  draft: 'gray',
  'validation-error': 'red',
  ready: 'blue',
  submitted: 'teal',
  rejected: 'orange',
};

export function BhytClaimPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [encounterId, setEncounterId] = useState('');
  const [queue, setQueue] = useState<Encounter[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [bundle, setBundle] = useState<BangKeBundle>();
  const [xmlPreview, setXmlPreview] = useState<string>();
  const [lastClaim, setLastClaim] = useState<Claim>();
  const [tables, setTables] = useState<string[]>([]);
  const [issues, setIssues] = useState<{ level: string; path: string; message: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setQueue([]);
      setClaims([]);
      return;
    }
    try {
      const [encs, cls] = await Promise.all([
        listBhytEncounters(medplum, site),
        listClaims(medplum, site),
      ]);
      setQueue(encs);
      setClaims(cls);
    } catch {
      setQueue([]);
      setClaims([]);
    }
  }, [medplum, site]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 15000);
    return () => window.clearInterval(t);
  }, [reload]);

  const filteredClaims = useMemo(() => {
    if (statusFilter === 'all') return claims;
    return claims.filter((c) => claimStatusOf(c) === statusFilter);
  }, [claims, statusFilter]);

  const load = async (id?: string): Promise<void> => {
    const eid = (id || encounterId).trim();
    if (!site || !eid) {
      showNotification({ color: 'red', message: 'Nhập Encounter id' });
      return;
    }
    setLoading(true);
    setXmlPreview(undefined);
    setLastClaim(undefined);
    setTables([]);
    setIssues([]);
    try {
      setEncounterId(eid);
      setBundle(await loadBangKe(medplum, eid, site));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
      setBundle(undefined);
    } finally {
      setLoading(false);
    }
  };

  const exportXml = async (): Promise<void> => {
    if (!site || !bundle) return;
    setLoading(true);
    try {
      const result = await buildAndStoreXml130(medplum, bundle, site);
      setLastClaim(result.claim);
      setXmlPreview(result.xml.combinedXml.slice(0, 5000));
      setTables(result.xml.files.map((f) => f.table));
      setIssues(result.issues);
      for (const f of result.xml.files) {
        downloadText(f.name, f.xml);
      }
      downloadText(`HSGD_${result.xml.maLk}.xml`, result.xml.combinedXml);
      showNotification({
        color: result.issues.some((i) => i.level === 'error') ? 'yellow' : 'teal',
        title: `Claim ${claimStatusOf(result.claim)}`,
        message: `${result.xml.files.length} bảng · Claim/${result.claim.id}`,
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const submitOne = async (claim?: Claim): Promise<void> => {
    const c = claim || lastClaim;
    if (!site || !c) {
      showNotification({ color: 'yellow', message: 'Chọn / xuất Claim ready trước' });
      return;
    }
    setLoading(true);
    try {
      await stubSubmitClaim(medplum, c, site);
      showNotification({ color: 'teal', message: 'Đã gửi stub cổng BHXH' });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const submitSelected = async (): Promise<void> => {
    if (!site) return;
    const batch = claims.filter((c) => c.id && selected[c.id] && claimStatusOf(c) === 'ready');
    if (!batch.length) {
      showNotification({ color: 'yellow', message: 'Chọn Claim trạng thái ready' });
      return;
    }
    setLoading(true);
    try {
      const r = await stubSubmitBatch(medplum, batch, site);
      showNotification({ color: 'teal', message: `Lô stub: ${r.ok} OK · ${r.fail} lỗi` });
      setSelected({});
      void reload();
    } finally {
      setLoading(false);
    }
  };

  const checkedIn = bundle?.encounter.meta?.tag?.some(
    (t) => t.system === CHECKIN_SYSTEM && t.code === 'checked-in'
  );

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={2}>Giám định BHYT</Title>
          <Text c="dimmed" size="sm">
            XML0–15 stub · validator · gửi từng hồ sơ / theo lô · Binary DocumentReference
          </Text>
        </div>
        <Button component={Link} to="/giam-dinh/bao-cao" variant="light">
          Báo cáo 19/20/21…
        </Button>
      </Group>

      <Alert color="gray" title="GĐ4 — stub cổng">
        Schema/mức hưởng TODO-VERIFY. Không gọi API BHXH thật. Sửa dữ liệu nguồn rồi sinh lại XML.
      </Alert>

      <Group align="flex-end">
        <TextInput
          label="Encounter id"
          value={encounterId}
          onChange={(e) => setEncounterId(e.currentTarget.value)}
          style={{ flex: 1 }}
        />
        <Button loading={loading} onClick={() => void load()}>
          Tải bảng kê
        </Button>
      </Group>

      {queue.length > 0 && (
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Bệnh nhân</Table.Th>
              <Table.Th>MA_LK</Table.Th>
              <Table.Th>TT</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {queue.slice(0, 12).map((enc) => (
              <Table.Tr key={enc.id}>
                <Table.Td>{enc.subject?.display || enc.subject?.reference}</Table.Td>
                <Table.Td>
                  <Code>{maLkFromEncounter(enc) || '—'}</Code>
                </Table.Td>
                <Table.Td>
                  <Badge size="sm">{enc.status}</Badge>
                </Table.Td>
                <Table.Td>
                  <Button size="xs" variant="light" onClick={() => void load(enc.id)}>
                    Mở
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      <Group>
        <Text fw={600}>Hồ sơ Claim</Text>
        {(['all', 'ready', 'submitted', 'rejected', 'validation-error'] as const).map((s) => (
          <Button
            key={s}
            size="xs"
            variant={statusFilter === s ? 'filled' : 'light'}
            onClick={() => setStatusFilter(s)}
          >
            {s}
          </Button>
        ))}
        <Button size="xs" loading={loading} onClick={() => void submitSelected()}>
          Gửi lô đã chọn
        </Button>
      </Group>

      {filteredClaims.length > 0 && (
        <Table withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th />
              <Table.Th>MA_LK</Table.Th>
              <Table.Th>BN</Table.Th>
              <Table.Th>Tổng</Table.Th>
              <Table.Th>TT</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredClaims.slice(0, 20).map((c) => {
              const st = claimStatusOf(c);
              const maLk = c.identifier?.find((i) => i.system === CLAIM_XML_SYSTEM)?.value || c.id;
              return (
                <Table.Tr key={c.id}>
                  <Table.Td>
                    <Checkbox
                      checked={!!(c.id && selected[c.id])}
                      disabled={st !== 'ready'}
                      onChange={(e) =>
                        c.id && setSelected((prev) => ({ ...prev, [c.id as string]: e.currentTarget.checked }))
                      }
                    />
                  </Table.Td>
                  <Table.Td>
                    <Code>{maLk}</Code>
                  </Table.Td>
                  <Table.Td>{c.patient?.display}</Table.Td>
                  <Table.Td>{formatVnd(c.total?.value || 0)}</Table.Td>
                  <Table.Td>
                    <Badge color={STATUS_COLOR[st]} size="sm">
                      {st}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {st === 'ready' && (
                      <Button size="xs" variant="light" onClick={() => void submitOne(c)}>
                        Gửi
                      </Button>
                    )}
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      )}

      {bundle && (
        <Stack gap="sm">
          <Group>
            <Text fw={600}>{bundle.encounter.subject?.display}</Text>
            <Badge>{checkedIn ? 'Đã check-in' : 'Chưa check-in'}</Badge>
            <Code>{bundle.maLk || 'chưa MA_LK'}</Code>
            <Text size="sm" c="dimmed">
              {(bundle.split.benefitRate * 100).toFixed(0)}%
              {bundle.dungTuyen ? ' đúng tuyến' : ' trái tuyến'}
            </Text>
          </Group>

          <Table withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Mã</Table.Th>
                <Table.Th>Nội dung</Table.Th>
                <Table.Th ta="right">Tiền</Table.Th>
                <Table.Th ta="right">BH</Table.Th>
                <Table.Th ta="right">BN</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {bundle.split.lines.map((line) => (
                <Table.Tr key={`${line.code}-${line.name}`}>
                  <Table.Td>{line.code}</Table.Td>
                  <Table.Td>{line.name}</Table.Td>
                  <Table.Td ta="right">{formatVnd(line.amount)}</Table.Td>
                  <Table.Td ta="right">{formatVnd(line.bhytPaid)}</Table.Td>
                  <Table.Td ta="right">{formatVnd(line.patientPay)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          <Group>
            <Text size="sm">BHTT {formatVnd(bundle.split.bhytPaid)}</Text>
            <Text size="sm">BNCCT {formatVnd(bundle.split.patientCopay)}</Text>
            <Text size="sm">BNTT {formatVnd(bundle.split.patientSelfPay)}</Text>
          </Group>

          <Group>
            <Button loading={loading} onClick={() => void exportXml()}>
              Sinh XML + lưu Claim
            </Button>
            <Button
              loading={loading}
              variant="light"
              disabled={!lastClaim || claimStatusOf(lastClaim) !== 'ready'}
              onClick={() => void submitOne()}
            >
              Gửi stub
            </Button>
          </Group>

          {tables.length > 0 && (
            <Group gap="xs">
              {tables.map((t) => (
                <Badge key={t} variant="outline">
                  {t}
                </Badge>
              ))}
            </Group>
          )}

          {issues.length > 0 && (
            <Alert color="yellow" title="Validator">
              {issues.map((i) => (
                <Text key={`${i.path}-${i.message}`} size="sm">
                  [{i.level}] {i.path}: {i.message}
                </Text>
              ))}
            </Alert>
          )}

          {xmlPreview && (
            <Code block style={{ maxHeight: 240, overflow: 'auto', whiteSpace: 'pre-wrap' }}>
              {xmlPreview}
              {xmlPreview.length >= 5000 ? '\n…' : ''}
            </Code>
          )}
        </Stack>
      )}
    </Stack>
  );
}
