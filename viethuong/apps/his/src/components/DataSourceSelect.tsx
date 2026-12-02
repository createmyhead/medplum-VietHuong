import { Badge, Group, Select, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { readSiteConn } from '../lib/legacy-session';
import { syncAgentHealth, syncServers, syncSetActive, type SyncServer } from '../lib/sync-api';

const LEGACY_URL = import.meta.env.VIETHUONG_LEGACY_URL || 'http://localhost:4110';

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
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const h = await fetch(`${LEGACY_URL}/health`).then((r) => r.json());
      setLiveEnv(!!h?.winsoftLive?.[cskcbCode]);
    } catch {
      setLiveEnv(false);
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

  const siteConn = readSiteConn(cskcbCode);
  const liveLabel = siteConn?.host
    ? `Server production · ${siteConn.host}:${siteConn.port} (chỉ đọc)${siteConn.hasPassword ? '' : ' — cần nhập lại mật khẩu'}`
    : liveEnv
      ? 'Server production · kết nối đã lưu trên server (chỉ đọc)'
      : 'Server production (chỉ đọc) — chưa có kết nối, bấm "Kết nối CSDL & Sync"';
  const liveReady = !!(siteConn?.host && siteConn.hasPassword) || liveEnv;

  const data = useMemo(
    () => [
      { value: 'live', label: liveLabel },
      ...servers.map((s) => ({
        value: s.id,
        label: `Bản sao trên máy · ${s.label} · localhost,${s.hostPort}${
          s.job ? ' · ĐANG SYNC' : s.lastSync?.at ? ` · sync ${new Date(s.lastSync.at).toLocaleString('vi-VN')}${s.lastSync.ok ? '' : ' (có lỗi)'}` : ' · chưa sync'
        }`,
        disabled: !s.lastSync?.at,
      })),
    ],
    [servers, liveLabel]
  );

  // Đang dùng: bản sao đã chọn; không chọn gì → (gateway) production nếu có, không thì bản sao mới nhất
  const current = active && active !== 'live' && servers.some((s) => s.id === active) ? active : active === 'live' ? 'live' : liveReady ? 'live' : servers.find((s) => s.lastSync?.at)?.id || 'live';

  useEffect(() => {
    onChange({ value: current, needsLiveConn: current === 'live' && !liveEnv, ready: current === 'live' ? liveReady : true });
  }, [current, liveEnv, liveReady, onChange]);

  const pick = async (v: string | null): Promise<void> => {
    if (!v || v === current) return;
    if (!agentOk) return;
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
        disabled={busy || !agentOk}
        allowDeselect={false}
        comboboxProps={{ withinPortal: true }}
      />
      <Group gap={6} mt={4}>
        {current === 'live' ? (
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
    </div>
  );
}
