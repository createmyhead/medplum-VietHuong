import {
  Alert,
  Button,
  Code,
  Group,
  NumberInput,
  PasswordInput,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { WinsoftSyncPanel } from '../components/WinsoftSyncPanel';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import {
  legacyDefaults,
  legacyPreview,
  legacyTest,
  type LegacyConnInput,
  type LegacyPreviewAction,
} from '../lib/legacy-api';

const LS_KEY = 'vh.legacy.db.conn.v1';

type SavedConn = Omit<LegacyConnInput, 'password'>;

function loadSaved(): SavedConn | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedConn;
  } catch {
    return null;
  }
}

function saveSaved(c: SavedConn): void {
  localStorage.setItem(LS_KEY, JSON.stringify(c));
}

/** WinSoft SQL — L0 test kết nối Định Quán (chỉ đọc danh mục). */
export function LegacyDbPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const canUse = role === 'quan-tri-he-thong' || role === 'quan-tri-coso';

  const [host, setHost] = useState('');
  const [port, setPort] = useState<number | string>(1433);
  const [database, setDatabase] = useState('iHIS_VietHuong');
  const [user, setUser] = useState('db_remote');
  const [password, setPassword] = useState('');
  const [encrypt, setEncrypt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    ok?: boolean;
    error?: string;
    ms?: number;
    label?: string;
    rows?: Record<string, unknown>[];
    meta?: SavedConn;
  } | null>(null);
  const [hasEnvPassword, setHasEnvPassword] = useState(false);
  /** Tăng mỗi lần kiểm tra kết nối OK → panel sync hỏi có sync server này không */
  const [syncOffer, setSyncOffer] = useState(0);

  const conn = useMemo((): LegacyConnInput => {
    return {
      host: host.trim(),
      port: Number(port) || 1433,
      database: database.trim(),
      user: user.trim(),
      password,
      encrypt,
      cskcbCode: site?.cskcbCode || '75298',
    };
  }, [host, port, database, user, password, encrypt, site?.cskcbCode]);

  useEffect(() => {
    const saved = loadSaved();
    if (saved) {
      setHost(saved.host || '');
      setPort(saved.port || 1433);
      setDatabase(saved.database || 'iHIS_VietHuong');
      setUser(saved.user || 'db_remote');
      setEncrypt(!!saved.encrypt);
    }
    let cancelled = false;
    (async () => {
      try {
        const d = await legacyDefaults();
        if (cancelled) return;
        setHasEnvPassword(!!d.hasEnvPassword);
        if (!saved?.host && d.host) setHost(d.host);
        if (!saved?.database && d.database) setDatabase(d.database);
        if (!saved?.user && d.user) setUser(d.user);
        if (d.port) setPort(d.port);
        if (d.encrypt != null && !saved) setEncrypt(!!d.encrypt);
      } catch {
        /* gateway chưa chạy */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistNonSecret = useCallback(() => {
    saveSaved({
      host: conn.host,
      port: conn.port,
      database: conn.database,
      user: conn.user,
      encrypt: conn.encrypt,
      cskcbCode: conn.cskcbCode,
    });
  }, [conn]);

  const runTest = async (): Promise<void> => {
    setBusy(true);
    setResult(null);
    try {
      persistNonSecret();
      const r = await legacyTest(conn);
      setResult(r);
      if (r.ok) setSyncOffer((x) => x + 1);
      showNotification({
        color: r.ok ? 'teal' : 'red',
        message: r.ok ? `Kết nối OK (${r.ms} ms)` : r.error || 'Thất bại',
      });
    } catch (err) {
      const msg = (err as Error).message;
      setResult({ ok: false, error: msg });
      showNotification({ color: 'red', message: msg });
    } finally {
      setBusy(false);
    }
  };

  const runPreview = async (action: LegacyPreviewAction): Promise<void> => {
    setBusy(true);
    setResult(null);
    try {
      persistNonSecret();
      const r = await legacyPreview(conn, action);
      setResult(r);
      showNotification({
        color: r.ok ? 'teal' : 'red',
        message: r.ok
          ? `${r.label || action}: ${r.rows?.length ?? 0} dòng (${r.ms} ms)`
          : r.error || 'Thất bại',
      });
    } catch (err) {
      const msg = (err as Error).message;
      setResult({ ok: false, error: msg });
      showNotification({ color: 'red', message: msg });
    } finally {
      setBusy(false);
    }
  };

  if (!canUse) {
    return <Alert color="orange">Chỉ quản trị được dùng màn kết nối DB WinSoft.</Alert>;
  }

  const columns = result?.rows?.length
    ? Object.keys(result.rows[0] as Record<string, unknown>)
    : [];

  return (
    <Stack gap="md" maw={920}>
      <div>
        <Title order={2}>DB WinSoft (chỉ đọc)</Title>
        <Text c="dimmed" size="sm">
          L0 legacy-gateway · thử kết nối Định Quán / iHIS · site hiện tại{' '}
          {site?.cskcbCode || '—'} ·{' '}
          <Text span component={Link} to="/cau-hinh/he-thong" size="sm">
            ← Cấu hình HT
          </Text>
        </Text>
      </div>

      <Alert color="yellow">
        Chỉ SELECT whitelist (ping / sys.tables / RateBHYT). Không lấy dữ liệu bệnh nhân. Mật khẩu
        không ghi vào repo — chỉ localStorage (host/user/db) + nhập tạm khi Test.
        {hasEnvPassword ? ' Gateway đã có LEGACY_DQ_PASSWORD — có thể để trống ô mật khẩu.' : ''}
      </Alert>

      <Group grow align="flex-start">
        <TextInput
          label="Host / IP"
          placeholder="100.x.x.x hoặc hostname"
          value={host}
          onChange={(e) => setHost(e.currentTarget.value)}
        />
        <NumberInput label="Port" value={port} onChange={setPort} min={1} max={65535} />
      </Group>
      <Group grow>
        <TextInput
          label="Database"
          value={database}
          onChange={(e) => setDatabase(e.currentTarget.value)}
        />
        <TextInput label="User" value={user} onChange={(e) => setUser(e.currentTarget.value)} />
      </Group>
      <PasswordInput
        label="Password"
        description="Không lưu. Để trống nếu đã set env trên gateway."
        value={password}
        onChange={(e) => setPassword(e.currentTarget.value)}
      />
      <Switch
        label="Encrypt (TLS)"
        checked={encrypt}
        onChange={(e) => setEncrypt(e.currentTarget.checked)}
      />

      <Group>
        <Button loading={busy} onClick={() => void runTest()}>
          Kiểm tra kết nối
        </Button>
        <Button loading={busy} variant="light" onClick={() => void runPreview('ratebhyt')}>
          Lấy thử RateBHYT
        </Button>
        <Button loading={busy} variant="light" onClick={() => void runPreview('ratebhyt-count')}>
          Đếm RateBHYT
        </Button>
        <Button loading={busy} variant="default" onClick={() => void runPreview('sys-tables')}>
          sys.tables
        </Button>
      </Group>

      {result && (
        <Stack gap="xs">
          <Text size="sm">
            {result.ok ? (
              <Text span c="teal" fw={600}>
                OK
              </Text>
            ) : (
              <Text span c="red" fw={600}>
                Lỗi
              </Text>
            )}
            {result.ms != null ? ` · ${result.ms} ms` : ''}
            {result.label ? ` · ${result.label}` : ''}
          </Text>
          {result.error && <Code block>{result.error}</Code>}
          {result.meta && (
            <Text size="xs" c="dimmed">
              {result.meta.user}@{result.meta.host}:{result.meta.port}/{result.meta.database}
            </Text>
          )}
          {columns.length > 0 && (
            <Table striped withTableBorder withColumnBorders stickyHeader>
              <Table.Thead>
                <Table.Tr>
                  {columns.map((c) => (
                    <Table.Th key={c}>{c}</Table.Th>
                  ))}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(result.rows || []).map((row, i) => (
                  <Table.Tr key={i}>
                    {columns.map((c) => (
                      <Table.Td key={c}>
                        <Text size="xs" ff="monospace">
                          {String((row as Record<string, unknown>)[c] ?? '')}
                        </Text>
                      </Table.Td>
                    ))}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          )}
        </Stack>
      )}

      <WinsoftSyncPanel
        source={conn}
        offerToken={syncOffer}
        onPickSource={(x) => {
          setHost(x.host);
          setPort(x.port);
          if (x.database) setDatabase(x.database);
          if (x.user) setUser(x.user);
          setPassword('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showNotification({ message: 'Nhập mật khẩu (để trống nếu đã lưu) rồi bấm Kiểm tra kết nối để sync lại' });
        }}
      />
    </Stack>
  );
}
