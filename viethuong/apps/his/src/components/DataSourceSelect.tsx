import { serviceUrl } from '../lib/service-url';
import { Badge, Button, Checkbox, Group, NumberInput, PasswordInput, Paper, Select, Stack, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { readLegacyConnSaved, readSiteConn, saveSiteConn } from '../lib/legacy-session';
import { syncAgentHealth, syncServers, syncSetActive, type SyncServer } from '../lib/sync-api';

const LEGACY_URL = serviceUrl(import.meta.env.VIETHUONG_LEGACY_URL || 'http://localhost:4110');

const RESTORE = 'restore';
/** Cổng máy của bản sao restore (docker-compose.yml winsoft-<mã CSKCB>) */
const RESTORE_PORT: Record<string, number> = { '75440': 14340, '75298': 14398, '75461': 14361, '75466': 14366 };

export type SourceInfo = {
  /** 'live' = server production (chỉ đọc) · id bản sao = container trên máy */
  value: string | null;
  /** Đăng nhập cần kèm kết nối production đã nhập ở màn "Kết nối CSDL" */
  needsLiveConn: boolean;
  ready: boolean;
};

/**
 * Màn đăng nhập › "Nguồn dữ liệu": chọn CSDL WinSoft để đăng nhập / làm việc cho cơ sở đang chọn —
 * server production (chỉ đọc) hoặc một container bản sao đã sync trên máy dev.
 */
export function DataSourceSelect(props: { cskcbCode: string; refreshToken: number; onChange: (s: SourceInfo) => void }): React.JSX.Element {
  const { cskcbCode, onChange } = props;
  const [servers, setServers] = useState<SyncServer[]>([]);
  const [active, setActive] = useState<string | undefined>();
  const [agentOk, setAgentOk] = useState(false);
  const [liveEnv, setLiveEnv] = useState(false);
  /** Gateway đang đọc bản sao restore từ .bak (restore-winsoft.cmd → container winsoft-<mã CSKCB>) */
  const [restoreCopy, setRestoreCopy] = useState(false);
  const [busy, setBusy] = useState(false);
  /** Ô nhập kết nối production ngay trên màn đăng nhập */
  const [editLive, setEditLive] = useState(false);
  const [connVer, setConnVer] = useState(0);
  const [lf, setLf] = useState({ host: '', port: 1433 as number | string, database: 'iHIS_VietHuong', user: 'db_remote', password: '', encrypt: false });
  useEffect(() => {
    const c = readSiteConn(cskcbCode);
    const old = readLegacyConnSaved();
    const src = c || (old && (!old.cskcbCode || old.cskcbCode === cskcbCode) ? old : null);
    setLf({
      host: src?.host || '',
      port: src?.port || 1433,
      database: src?.database || 'iHIS_VietHuong',
      user: src?.user || 'db_remote',
      password: '',
      encrypt: !!src?.encrypt,
    });
    setEditLive(false);
  }, [cskcbCode]);

  const load = useCallback(async () => {
    try {
      const h = await fetch(`${LEGACY_URL}/health`).then((r) => r.json());
      setLiveEnv(!!h?.winsoftLive?.[cskcbCode]);
      setRestoreCopy(h?.winsoftSource?.[cskcbCode] === 'dev-copy');
    } catch {
      setLiveEnv(false);
      setRestoreCopy(false);
    }
    try {
      const a = await syncAgentHealth();
      setAgentOk(!!a.docker);
      if (a.docker) {
        const r = await syncServers();
        setServers(r.servers.filter((s) => String(s.cskcbCode || '') === cskcbCode));
        setActive(r.active?.[cskcbCode]);
      } else {
        setServers([]);
        setActive(undefined);
      }
    } catch {
      setAgentOk(false);
      setServers([]);
    }
  }, [cskcbCode]);

  useEffect(() => {
    void load();
  }, [load, props.refreshToken]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const siteConn = useMemo(() => readSiteConn(cskcbCode), [cskcbCode, connVer]);
  const liveLabel = siteConn?.host
    ? `Server production · ${siteConn.host}:${siteConn.port} (chỉ đọc)${siteConn.hasPassword ? '' : ' — cần nhập lại mật khẩu'}`
    : liveEnv
      ? 'Server production · kết nối đã lưu trên server (chỉ đọc)'
      : 'Server production (chỉ đọc) — chưa có kết nối, bấm "Kết nối CSDL & Sync"';
  const liveReady = !!(siteConn?.host && siteConn.hasPassword) || liveEnv;

  // Bản sao restore .bak chỉ hiện khi không có bản sao sync nào (gateway khi đó đọc winsoft-<mã CSKCB>)
  const showRestore = restoreCopy && !servers.some((s) => s.lastSync?.at);
  const data = useMemo(
    () => [
      ...(showRestore ? [{ value: RESTORE, label: `Bản sao restore (.bak) trên máy · winsoft-${cskcbCode} · localhost,${RESTORE_PORT[cskcbCode] || '?'}` }] : []),
      { value: 'live', label: liveLabel },
      ...servers.map((s) => ({
        value: s.id,
        label: `Bản sao trên máy · ${s.label} · localhost,${s.hostPort}${
          s.job ? ' · ĐANG SYNC' : s.lastSync?.at ? ` · sync ${new Date(s.lastSync.at).toLocaleString('vi-VN')}${s.lastSync.ok ? '' : ' (có lỗi)'}` : ' · chưa sync'
        }`,
        disabled: !s.lastSync?.at,
      })),
    ],
    [servers, liveLabel, showRestore, cskcbCode]
  );

  // Đang dùng: bản sao đã chọn; không chọn gì → (gateway) production nếu có, không thì bản sao mới nhất
  const current = showRestore
    ? RESTORE
    : active && active !== 'live' && servers.some((s) => s.id === active) ? active : active === 'live' ? 'live' : liveReady ? 'live' : servers.find((s) => s.lastSync?.at)?.id || 'live';

  useEffect(() => {
    onChange({ value: current, needsLiveConn: current === 'live' && !liveEnv, ready: current === 'live' ? liveReady : true });
  }, [current, liveEnv, liveReady, onChange]);

  const saveLive = async (): Promise<void> => {
    if (!lf.host.trim() || !lf.user.trim() || !lf.password) {
      showNotification({ color: 'orange', message: 'Nhập SQL Host, User và Password' });
      return;
    }
    saveSiteConn(cskcbCode, {
      host: lf.host.trim(),
      port: Number(lf.port) || 1433,
      database: lf.database.trim() || 'iHIS_VietHuong',
      user: lf.user.trim(),
      password: lf.password,
      encrypt: lf.encrypt,
    });
    if (agentOk) {
      await syncSetActive(cskcbCode, 'live').catch(() => undefined);
      setActive('live');
    }
    setConnVer((x) => x + 1);
    setEditLive(false);
    showNotification({ color: 'teal', message: `Đã lưu kết nối production ${lf.host.trim()} cho cơ sở ${cskcbCode} — đăng nhập để làm việc trên server thật (chỉ đọc)` });
  };

  const pick = async (v: string | null): Promise<void> => {
    if (!v || v === current) return;
    if (!agentOk || v === RESTORE || current === RESTORE) return;
    setBusy(true);
    try {
      await syncSetActive(cskcbCode, v);
      setActive(v);
      showNotification({
        color: 'teal',
        message: v === 'live' ? `Cơ sở ${cskcbCode}: dùng server production (chỉ đọc)` : `Cơ sở ${cskcbCode}: dùng bản sao trên máy`,
      });
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const sel = servers.find((s) => s.id === current);
  return (
    <div>
      <Select
        label="Nguồn dữ liệu (CSDL WinSoft)"
        description={
          agentOk
            ? 'Server production hoặc container bản sao đã sync của cơ sở này'
            : 'Máy này chưa có dịch vụ sync — chỉ dùng server production'
        }
        data={data}
        value={current}
        onChange={(v) => void pick(v)}
        disabled={busy || !agentOk || showRestore}
        allowDeselect={false}
        comboboxProps={{ withinPortal: true }}
      />
      <Group gap={6} mt={4}>
        {current === RESTORE ? (
          <Badge size="xs" color="teal" variant="light">
            Container winsoft-{cskcbCode} · restore từ .bak
          </Badge>
        ) : current === 'live' ? (
          <Badge size="xs" color={liveReady ? 'blue' : 'orange'} variant="light">
            {liveReady ? 'Production · chỉ đọc' : 'Chưa có kết nối production'}
          </Badge>
        ) : (
          <Badge size="xs" color="teal" variant="light">
            Container {sel?.container} · {sel?.state || ''}
          </Badge>
        )}
        {current !== 'live' && sel?.lastSync && !sel.lastSync.ok ? (
          <Text size="xs" c="orange.8">
            Lần sync gần nhất có lỗi / gián đoạn — dữ liệu có thể thiếu
          </Text>
        ) : null}
      </Group>
      {current !== 'live' && sel?.lastSync?.at ? (
        <Text size="xs" c="orange.9" mt={4}>
          Bản sao chỉ có dữ liệu tới <b>{new Date(sel.lastSync.at).toLocaleString('vi-VN')}</b> — lượt khám sau thời điểm này (vd hôm nay)
          sẽ không có. Muốn dữ liệu mới: chọn &quot;Server production&quot; hoặc sync lại.
          {(sel.lastSync.lines || []).slice(0, 2).map((l) => (
            <span key={l} style={{ display: 'block', color: '#666' }}>
              {l}
            </span>
          ))}
        </Text>
      ) : null}
      {current === 'live' && (!liveReady || editLive) ? (
        <Paper withBorder p="xs" mt={6} bg="blue.0">
          <Stack gap={6}>
            <Text size="xs" fw={600}>
              Kết nối server WinSoft production của cơ sở (user SQL chỉ đọc)
            </Text>
            <Group grow gap={6} align="flex-end">
              <TextInput size="xs" label="SQL Host" placeholder="100.x.x.x" value={lf.host} onChange={(e) => setLf({ ...lf, host: e.currentTarget.value })} />
              <NumberInput size="xs" label="Port" value={lf.port} onChange={(v) => setLf({ ...lf, port: v })} hideControls maw={90} />
            </Group>
            <Group grow gap={6} align="flex-end">
              <TextInput size="xs" label="Database" value={lf.database} onChange={(e) => setLf({ ...lf, database: e.currentTarget.value })} />
              <TextInput size="xs" label="SQL User" value={lf.user} onChange={(e) => setLf({ ...lf, user: e.currentTarget.value })} />
            </Group>
            <PasswordInput
              size="xs"
              label="SQL Password"
              description="Chỉ giữ trong tab trình duyệt này"
              value={lf.password}
              onChange={(e) => setLf({ ...lf, password: e.currentTarget.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void saveLive();
                }
              }}
            />
            <Group justify="space-between">
              <Checkbox size="xs" label="Mã hóa (encrypt)" checked={lf.encrypt} onChange={(e) => setLf({ ...lf, encrypt: e.currentTarget.checked })} />
              <Group gap={4}>
                {editLive ? (
                  <Button size="compact-xs" variant="default" onClick={() => setEditLive(false)}>
                    Hủy
                  </Button>
                ) : null}
                <Button size="compact-xs" onClick={() => void saveLive()}>
                  Lưu kết nối
                </Button>
              </Group>
            </Group>
          </Stack>
        </Paper>
      ) : current === 'live' && siteConn?.host ? (
        <Text size="xs" c="blue" mt={2} style={{ cursor: 'pointer' }} onClick={() => setEditLive(true)}>
          Sửa kết nối production…
        </Text>
      ) : null}
    </div>
  );
}
