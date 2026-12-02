import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Code,
  Group,
  NumberInput,
  Paper,
  Progress,
  Radio,
  ScrollArea,
  SegmentedControl,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SyncScheduleModal } from './SyncScheduleModal';
import {
  syncAgentHealth,
  syncCancel,
  syncJob,
  syncRemove,
  syncServers,
  syncSetActive,
  syncStart,
  syncTest,
  WINSOFT_DBS,
  type SyncJob,
  type SyncMode,
  type SyncRange,
  type SyncServer,
  type SyncSource,
} from '../lib/sync-api';

/** yyyy-MM-dd (giờ máy) cách hôm nay `offset` ngày. */
function isoDay(offset: number): string {
  const d = new Date(Date.now() + offset * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Sync CSDL WinSoft về máy dev — gắn dưới form kết nối.
 * Sau khi "Kiểm tra kết nối" OK → hỏi có sync server này không.
 * Mỗi server nguồn (host:port) = 1 container SQL Server riêng (vh-winsoft-<server>), cổng máy riêng.
 */
export function WinsoftSyncPanel(props: {
  source: SyncSource;
  /** Tăng lên mỗi lần kiểm tra kết nối thành công → hiện câu hỏi sync */
  offerToken: number;
  /** Bấm "Không sync" */
  onDecline?: () => void;
  /** Điền lại form kết nối (nút "Sync lại") */
  onPickSource?: (s: { host: string; port: number; database?: string; user?: string }) => void;
}): React.JSX.Element | null {
  const { source, offerToken } = props;
  const site = source.cskcbCode || '';
  const [agent, setAgent] = useState<'checking' | 'ok' | 'no-docker' | 'down'>('checking');
  const [servers, setServers] = useState<SyncServer[]>([]);
  const [offer, setOffer] = useState<Awaited<ReturnType<typeof syncTest>> | null>(null);
  const [offerBusy, setOfferBusy] = useState(false);
  const [dbs, setDbs] = useState<string[]>([]);
  const [label, setLabel] = useState('');
  const [tables, setTables] = useState('');
  const [useForSite, setUseForSite] = useState(true);
  const [rangeKind, setRangeKind] = useState<SyncRange['kind']>('all');
  const [from, setFrom] = useState(() => isoDay(-30));
  const [to, setTo] = useState(() => isoDay(0));
  const [days, setDays] = useState<number | string>(30);
  const [mode, setMode] = useState<SyncMode>('merge');
  const [savePassword, setSavePassword] = useState(false);
  const [excludeLogs, setExcludeLogs] = useState(true);
  const pollFails = useRef(0);
  const [scheduleFor, setScheduleFor] = useState<SyncServer | null>(null);
  const [job, setJob] = useState<SyncJob | null>(null);
  const logsRef = useRef<string[]>([]);
  const [, force] = useState(0);

  const reload = useCallback(async () => {
    try {
      const r = await syncServers();
      setServers(r.servers);
      const running = r.servers.find((s) => s.job);
      if (running?.job && !job) {
        logsRef.current = [];
        setJob({ ...running.job, logs: [] });
      }
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  }, [job]);

  useEffect(() => {
    syncAgentHealth()
      .then((h) => {
        setAgent(h.docker ? 'ok' : 'no-docker');
        if (h.docker) void reload();
      })
      .catch(() => setAgent('down'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Kiểm tra kết nối OK → hỏi sync
  useEffect(() => {
    if (!offerToken || agent !== 'ok' || (!source.host && !source.cskcbCode)) return;
    setOfferBusy(true);
    setOffer(null);
    syncTest(source)
      .then((r) => {
        setOffer(r);
        const names = (r.databases ?? []).map((d) => d.name);
        setDbs(WINSOFT_DBS.filter((d) => d !== 'winsoft_Img' && names.includes(d)));
        setLabel(r.existing?.label || `${site ? site + ' · ' : ''}${source.host || r.serverName || ''}`);
        setMode(r.existing?.lastSync?.at ? 'merge' : 'replace');
      })
      .catch((err: Error) => setOffer({ ok: false, error: err.message }))
      .finally(() => setOfferBusy(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offerToken, agent]);

  // Theo dõi job
  useEffect(() => {
    if (!job || ['done', 'failed', 'cancelled'].includes(job.status)) return;
    const t = setInterval(async () => {
      try {
        const j = await syncJob(job.id, logsRef.current.length);
        pollFails.current = 0;
        logsRef.current = [...logsRef.current, ...j.logs].slice(-400);
        setJob(j);
        force((x) => x + 1);
        if (['done', 'failed', 'cancelled'].includes(j.status)) {
          showNotification({
            color: j.status === 'done' ? 'teal' : 'red',
            message: j.status === 'done' ? 'Sync xong' : j.status === 'cancelled' ? 'Đã hủy sync' : `Sync lỗi: ${j.error || ''}`,
          });
          void reload();
        }
      } catch (err) {
        // Dịch vụ sync khởi động lại (vd chạy docker-up khi đang sync) → job mất; báo thay vì đứng im
        pollFails.current++;
        const lost = /Không thấy job|404/.test((err as Error).message || '');
        if (lost || pollFails.current >= 15) {
          pollFails.current = 0;
          setJob({
            ...job,
            status: 'failed',
            error: lost
              ? 'Mất job: dịch vụ sync đã khởi động lại (vd chạy docker-up khi đang sync) — bấm Sync lại'
              : 'Không liên lạc được dịch vụ sync — kiểm tra Docker (winsoft-sync-agent) rồi Sync lại',
          });
          showNotification({ color: 'red', message: 'Sync bị gián đoạn — bấm Sync lại' });
          void reload();
        }
      }
    }, 2000);
    return () => clearInterval(t);
  }, [job, reload]);

  const start = async (): Promise<void> => {
    if (!dbs.length) {
      showNotification({ color: 'orange', message: 'Chọn ít nhất 1 CSDL' });
      return;
    }
    try {
      const range: SyncRange =
        rangeKind === 'between'
          ? { kind: 'between', from, to }
          : rangeKind === 'lastDays'
            ? { kind: 'lastDays', days: Number(days) || 1 }
            : { kind: 'all' };
      const r = await syncStart({
        ...source,
        label,
        dbs,
        tables: tables.trim() || undefined,
        excludeLogs,
        useForSite,
        range,
        mode: rangeKind === 'all' ? 'replace' : mode,
        savePassword: savePassword && !!source.password,
      });
      logsRef.current = [];
      setJob({ id: r.jobId, serverId: r.serverId, status: 'preparing', startedAt: new Date().toISOString(), logFrom: 0, logTotal: 0, logs: [] });
      setOffer(null);
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const setActive = async (code: string, sid: string | null): Promise<void> => {
    try {
      await syncSetActive(code, sid);
      showNotification({ color: 'teal', message: sid ? `Cơ sở ${code} đang dùng bản sao trên máy dev` : `Cơ sở ${code} dùng lại server thật` });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const remove = async (s: SyncServer): Promise<void> => {
    const deleteData = window.confirm(
      `Xóa bản sao ${s.label}?\n\nOK = xóa container VÀ dữ liệu đã sync (không khôi phục được)\nCancel = không xóa gì`
    );
    if (!deleteData) return;
    try {
      await syncRemove(s.id, true);
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (agent === 'checking') return null;
  if (agent !== 'ok') {
    return (
      <Alert color="gray" title="Sync DB về máy dev">
        {agent === 'down'
          ? 'Chưa bật dịch vụ sync (winsoft-sync-agent, cổng 4120). Chỉ có trên máy dev: chạy .\\docker-up.cmd.'
          : 'Dịch vụ sync đang chạy nhưng không điều khiển được Docker (thiếu /var/run/docker.sock).'}
      </Alert>
    );
  }

  const busyServer = job && !['done', 'failed', 'cancelled'].includes(job.status) ? job.serverId : null;
  const pct = job?.progress ? Math.round((job.progress.done / Math.max(1, job.progress.total)) * 100) : 0;

  return (
    <Stack gap="sm">
      <Title order={4}>Sync DB về máy dev</Title>

      {offerBusy ? <Text size="sm" c="dimmed">Đang đọc danh sách CSDL trên server...</Text> : null}
      {offer && !offer.ok ? (
        <Alert color="red" title="Dịch vụ sync không kết nối được server này">
          <Code block>{offer.error}</Code>
          <Text size="xs" mt={4}>
            Kiểm tra: VPN đã bật, host/port đúng, SQL Server bật TCP/IP, user chỉ đọc có quyền xem CSDL. Sửa kết nối rồi bấm
            &quot;Kiểm tra kết nối&quot; lại.
          </Text>
        </Alert>
      ) : null}
      {offer?.ok ? (
        <Paper withBorder p="md" bg="blue.0">
          <Stack gap="xs">
            <Text fw={600}>
              Kết nối OK. Sync CSDL của server {source.host ? `${source.host}:${source.port || 1433}` : `WinSoft đã lưu của cơ sở ${site}`} về máy dev?
            </Text>
            <Text size="xs" c="dimmed">
              Server <b>{offer.serverName || '?'}</b> · SQL Server {offer.version || '?'} · đăng nhập <b>{offer.user || '?'}</b>
              {offer.ms != null ? ` · phản hồi ${offer.ms} ms` : ''} · {(offer.databases ?? []).length} CSDL thấy được
            </Text>
            <Text size="sm" c="dimmed">
              {offer.existing
                ? `Đã có container SQL Server cho server này (${offer.existing.container}, cổng máy ${offer.existing.hostPort}) — chỉ thiết lập và chạy sync dữ liệu vào container này.`
                : 'Chưa có container cho server này — sẽ tạo 1 container SQL Server mới (vh-winsoft-…) rồi sync dữ liệu vào đó.'}{' '}
              Chỉ đọc server nguồn. Dữ liệu bệnh nhân thật — chỉ dùng nội bộ.
            </Text>
            <Group gap="lg">
              {(offer.databases ?? [])
                .filter((d) => WINSOFT_DBS.includes(d.name))
                .map((d) => (
                  <Checkbox
                    key={d.name}
                    label={`${d.name} (${d.sizeMb?.toLocaleString('vi-VN') ?? '?'} MB${d.state && d.state !== 'ONLINE' ? ` · ${d.state}` : ''})`}
                    disabled={!!d.state && d.state !== 'ONLINE'}
                    checked={dbs.includes(d.name)}
                    onChange={(e) =>
                      setDbs((x) => (e.currentTarget.checked ? [...x, d.name] : x.filter((y) => y !== d.name)))
                    }
                  />
                ))}
            </Group>
            {!(offer.databases ?? []).some((d) => WINSOFT_DBS.includes(d.name)) ? (
              <Alert color="orange">Không thấy CSDL WinSoft nào trên server (hoặc user không có quyền xem).</Alert>
            ) : null}
            <Group grow>
              <TextInput label="Tên bản sao" value={label} onChange={(e) => setLabel(e.currentTarget.value)} />
              <TextInput
                label="Chỉ chép bảng khớp (regex, tùy chọn)"
                placeholder='vd: ^Patient|^Medical'
                value={tables}
                onChange={(e) => setTables(e.currentTarget.value)}
              />
            </Group>
            <Stack gap={4}>
              <Text size="sm" fw={500}>
                Khoảng thời gian (theo ngày tiếp nhận — danh mục luôn chép đủ)
              </Text>
              <Group align="flex-end">
                <SegmentedControl
                  value={rangeKind}
                  onChange={(v) => setRangeKind(v as SyncRange['kind'])}
                  data={[
                    { value: 'all', label: 'Toàn bộ' },
                    { value: 'between', label: 'Từ ngày – đến ngày' },
                    { value: 'lastDays', label: 'N ngày gần nhất' },
                  ]}
                />
                {rangeKind === 'between' ? (
                  <>
                    <TextInput type="date" label="Từ ngày" value={from} onChange={(e) => setFrom(e.currentTarget.value)} w={160} />
                    <TextInput type="date" label="Đến ngày" value={to} onChange={(e) => setTo(e.currentTarget.value)} w={160} />
                  </>
                ) : null}
                {rangeKind === 'lastDays' ? (
                  <NumberInput label="Số ngày" value={days} onChange={setDays} min={1} max={3650} w={110} />
                ) : null}
              </Group>
              {rangeKind !== 'all' ? (
                <Radio.Group value={mode} onChange={(v) => setMode(v as SyncMode)}>
                  <Group gap="lg" mt={4}>
                    <Radio
                      value="merge"
                      label="Bổ sung vào bản sao hiện có"
                      disabled={!offer.existing?.lastSync?.at}
                      description={offer.existing?.lastSync?.at ? 'Giữ dữ liệu cũ, cập nhật phần trong khoảng' : 'Chưa có bản sao để bổ sung'}
                    />
                    <Radio value="replace" label="Thay thế bản sao" description="Bản sao chỉ còn dữ liệu trong khoảng" />
                  </Group>
                </Radio.Group>
              ) : null}
            </Stack>
            <Checkbox
              label="Bỏ qua bảng nhật ký (Log…, …_Log — rất lớn, HIS không dùng)"
              checked={excludeLogs}
              onChange={(e) => setExcludeLogs(e.currentTarget.checked)}
            />
            {source.password ? (
              <Checkbox
                label="Lưu mật khẩu này (mã hóa, trên máy dev) để đặt lịch tự sync"
                checked={savePassword}
                onChange={(e) => setSavePassword(e.currentTarget.checked)}
              />
            ) : null}
            {site ? (
              <Checkbox
                label={`Sync xong: cơ sở ${site} dùng bản sao này`}
                checked={useForSite}
                onChange={(e) => setUseForSite(e.currentTarget.checked)}
              />
            ) : null}
            <Group>
              <Button onClick={() => void start()} disabled={!!busyServer && busyServer === offer.serverId}>
                Sync ngay
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  setOffer(null);
                  props.onDecline?.();
                }}
              >
                Không sync
              </Button>
            </Group>
          </Stack>
        </Paper>
      ) : null}

      {job ? (
        <Paper withBorder p="sm">
          <Group justify="space-between" mb={4}>
            <Text size="sm" fw={600}>
              {job.status === 'preparing'
                ? 'Đang chuẩn bị container SQL...'
                : job.status === 'running'
                  ? `Đang sync ${job.progress ? `${job.progress.db}: ${job.progress.done}/${job.progress.total} bảng` : ''}`
                  : job.status === 'done'
                    ? 'Sync xong'
                    : job.status === 'cancelled'
                      ? 'Đã hủy'
                      : `Lỗi: ${job.error || ''}`}
            </Text>
            {busyServer ? (
              <Button size="xs" color="red" variant="light" onClick={() => void syncCancel(job.id)}>
                Hủy
              </Button>
            ) : (
              <Button size="xs" variant="subtle" onClick={() => setJob(null)}>
                Đóng
              </Button>
            )}
          </Group>
          {job.status === 'running' ? <Progress value={pct} mb={6} /> : null}
          <ScrollArea h={220} style={{ background: '#111', borderRadius: 4 }}>
            <pre style={{ margin: 0, padding: 8, color: '#ddd', fontSize: 11, whiteSpace: 'pre-wrap' }}>
              {logsRef.current.join('\n') || '...'}
            </pre>
          </ScrollArea>
        </Paper>
      ) : null}

      <Text size="sm" fw={600}>
        Bản sao trên máy dev
      </Text>
      {servers.length === 0 ? (
        <Text size="sm" c="dimmed">
          Chưa có. Nhập kết nối server ở trên → Kiểm tra kết nối → Sync ngay.
        </Text>
      ) : (
        <Table withTableBorder withColumnBorders striped fz="xs">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Bản sao</Table.Th>
              <Table.Th>Server nguồn</Table.Th>
              <Table.Th>Kết nối bản sao (SSMS)</Table.Th>
              <Table.Th>Container</Table.Th>
              <Table.Th>Sync gần nhất</Table.Th>
              <Table.Th>Lịch tự sync</Table.Th>
              <Table.Th>Đang dùng cho</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {servers.map((s) => (
              <Table.Tr key={s.id}>
                <Table.Td>{s.label}</Table.Td>
                <Table.Td>
                  {s.host}:{s.port}
                  {s.cskcbCode ? ` · CS ${s.cskcbCode}` : ''}
                </Table.Td>
                <Table.Td>
                  <Code>localhost,{s.hostPort}</Code> · sa
                </Table.Td>
                <Table.Td>
                  <Badge size="xs" color={s.state === 'đang chạy' ? 'teal' : 'gray'}>
                    {s.state}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  {s.lastSync ? (
                    <Text size="xs" c={s.lastSync.ok ? undefined : 'red'}>
                      {new Date(s.lastSync.at).toLocaleString('vi-VN')} · {(s.lastSync.ms / 60000).toFixed(1)} phút
                      {s.lastSync.ok ? '' : ' · lỗi'}
                      {s.lastSync.range ? ` · ${s.lastSync.range.from} → ${s.lastSync.range.to} (${s.lastSync.mode === 'merge' ? 'bổ sung' : 'thay thế'})` : ' · toàn bộ'}
                      {s.lastSync.scheduled ? ' · theo lịch' : ''}
                    </Text>
                  ) : (
                    '—'
                  )}
                </Table.Td>
                <Table.Td>
                  {s.schedule?.enabled ? (
                    <Text size="xs">
                      {s.schedule.kind === 'weekly' ? `${s.schedule.weekdays?.map((d) => (d === 7 ? 'CN' : `T${d + 1}`)).join(',')} ` : 'Hằng ngày '}
                      {s.schedule.time}
                      {s.schedule.range?.kind === 'lastDays' ? ` · ${s.schedule.range.days} ngày, ${s.schedule.mode === 'merge' ? 'bổ sung' : 'thay thế'}` : ' · toàn bộ'}
                      <br />
                      <Text span size="xs" c="dimmed">
                        Lượt tới: {s.nextRun ?? '—'}
                      </Text>
                    </Text>
                  ) : (
                    '—'
                  )}
                  {s.lastSync?.scheduleError ? (
                    <Text size="xs" c="red">
                      {s.lastSync.scheduleError}
                    </Text>
                  ) : null}
                </Table.Td>
                <Table.Td>{s.activeFor.length ? s.activeFor.map((c) => <Badge key={c} size="xs" mr={2}>{c}</Badge>) : '—'}</Table.Td>
                <Table.Td>
                  <Group gap={4} wrap="nowrap">
                    {site && !s.activeFor.includes(site) ? (
                      <Button size="compact-xs" disabled={!s.lastSync?.ok} onClick={() => void setActive(site, s.id)}>
                        Dùng cho CS {site}
                      </Button>
                    ) : null}
                    {s.activeFor.map((c) => (
                      <Button key={c} size="compact-xs" variant="light" onClick={() => void setActive(c, null)}>
                        CS {c} về server thật
                      </Button>
                    ))}
                    <Button size="compact-xs" variant="light" color="grape" disabled={!s.lastSync?.ok} onClick={() => setScheduleFor(s)}>
                      Đặt lịch
                    </Button>
                    <Button
                      size="compact-xs"
                      variant="default"
                      disabled={busyServer === s.id}
                      onClick={() => props.onPickSource?.({ host: s.host, port: s.port, database: s.database, user: s.user })}
                    >
                      Sync lại
                    </Button>
                    <Button size="compact-xs" color="red" variant="subtle" disabled={busyServer === s.id} onClick={() => void remove(s)}>
                      Xóa
                    </Button>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
      <SyncScheduleModal server={scheduleFor} onClose={() => setScheduleFor(null)} onSaved={() => void reload()} />
    </Stack>
  );
}
