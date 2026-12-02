import { Alert, Button, Checkbox, Divider, Group, Modal, NumberInput, PasswordInput, Select, Stack, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useEffect, useState } from 'react';
import { readLegacyConnSaved, readSiteConn, saveSiteConn } from '../lib/legacy-session';
import { syncAgentHealth, syncSetActive, type SyncSource } from '../lib/sync-api';
import { SITES } from '../sites';
import { WinsoftSyncPanel } from './WinsoftSyncPanel';

type Form = { host: string; port: number | string; database: string; user: string; password: string; encrypt: boolean };

function formFor(code: string): Form {
  const site = readSiteConn(code);
  const old = readLegacyConnSaved();
  const c = site || (old && (!old.cskcbCode || old.cskcbCode === code) ? old : null);
  return {
    host: c?.host || '',
    port: c?.port || 1433,
    database: c?.database || 'iHIS_VietHuong',
    user: c?.user || 'db_remote',
    password: '',
    encrypt: !!c?.encrypt,
  };
}

/**
 * Màn đăng nhập › "Kết nối CSDL & Sync":
 *  - Nhập kết nối server WinSoft (production, user chỉ đọc) của từng cơ sở → Kiểm tra kết nối.
 *  - Dùng kết nối đó để đăng nhập (đọc thẳng production, chỉ đọc), và/hoặc
 *  - Sync CSDL của server về máy dev: đã có container SQL cho server → chỉ sync dữ liệu; chưa có → tạo container rồi sync.
 *  Sync chạy nền trong dịch vụ sync: thu nhỏ / đóng cửa sổ vẫn chạy, tiến độ ở góc phải dưới.
 */
export function ConnectDbModal(props: {
  opened: boolean;
  cskcbCode: string;
  onClose: () => void;
  /** Đã chọn dùng kết nối production cho cơ sở (màn đăng nhập cập nhật lựa chọn nguồn) */
  onUseLive: (code: string) => void;
}): React.JSX.Element {
  const [code, setCode] = useState(props.cskcbCode);
  const [form, setForm] = useState<Form>(() => formFor(props.cskcbCode));
  const [agent, setAgent] = useState<'checking' | 'ok' | 'down'>('checking');
  const [source, setSource] = useState<SyncSource | null>(null);
  const [token, setToken] = useState(0);

  useEffect(() => {
    if (!props.opened) return;
    setCode(props.cskcbCode);
    setForm(formFor(props.cskcbCode));
    setSource(null);
    syncAgentHealth()
      .then((h) => setAgent(h.docker ? 'ok' : 'down'))
      .catch(() => setAgent('down'));
  }, [props.opened, props.cskcbCode]);

  const set = <K extends keyof Form>(k: K, v: Form[K]): void => setForm((f) => ({ ...f, [k]: v }));
  const conn = (): SyncSource => ({
    cskcbCode: code,
    host: form.host.trim(),
    port: Number(form.port) || 1433,
    database: form.database.trim() || 'iHIS_VietHuong',
    user: form.user.trim(),
    password: form.password || undefined,
    encrypt: form.encrypt,
  });

  const test = (): void => {
    if (!form.host.trim() || !form.user.trim()) {
      showNotification({ color: 'orange', message: 'Nhập SQL Host và SQL User' });
      return;
    }
    if (form.password) {
      const c = conn();
      saveSiteConn(code, { host: c.host, port: c.port || 1433, database: c.database || 'iHIS_VietHuong', user: c.user || '', password: form.password, encrypt: c.encrypt });
    }
    setSource(conn());
    setToken((t) => t + 1);
  };

  const useLive = async (): Promise<void> => {
    if (!form.host.trim() || !form.user.trim() || !form.password) {
      showNotification({ color: 'orange', message: 'Nhập đủ Host, User và Password rồi bấm lại' });
      return;
    }
    const c = conn();
    saveSiteConn(code, { host: c.host, port: c.port || 1433, database: c.database || 'iHIS_VietHuong', user: c.user || '', password: form.password, encrypt: c.encrypt });
    if (agent === 'ok') {
      // Chọn rõ "production" cho cơ sở → gateway không tự dùng bản sao
      await syncSetActive(code, 'live').catch(() => undefined);
    }
    showNotification({ color: 'teal', message: `Cơ sở ${code}: đăng nhập / làm việc trên server production ${c.host} (chỉ đọc)` });
    props.onUseLive(code);
    props.onClose();
  };

  const siteName = SITES.find((s) => s.code === code)?.shortName || code;

  return (
    <Modal
      opened={props.opened}
      onClose={props.onClose}
      title={<Text fw={600}>Kết nối CSDL &amp; Sync — {siteName}</Text>}
      size="xl"
      closeOnClickOutside={false}
    >
      <Stack gap="sm">
        <Select
          label="Cơ sở"
          data={SITES.map((s) => ({ value: s.code, label: `${s.shortName} — ${s.code}` }))}
          value={code}
          onChange={(v) => {
            if (!v) return;
            setCode(v);
            setForm(formFor(v));
            setSource(null);
          }}
          allowDeselect={false}
        />
        <Text size="xs" c="dimmed">
          Server WinSoft (production) của cơ sở — dùng user SQL chỉ đọc. HIS chỉ đọc, không ghi vào server.
        </Text>
        <Group grow align="flex-end">
          <TextInput label="SQL Host" placeholder="100.x.x.x" value={form.host} onChange={(e) => set('host', e.currentTarget.value)} />
          <NumberInput label="Port" value={form.port} onChange={(v) => set('port', v)} min={1} max={65535} hideControls />
          <TextInput label="Database" value={form.database} onChange={(e) => set('database', e.currentTarget.value)} />
        </Group>
        <Group grow align="flex-end">
          <TextInput label="SQL User" value={form.user} onChange={(e) => set('user', e.currentTarget.value)} />
          <PasswordInput
            label="SQL Password"
            description="Chỉ giữ trong phiên trình duyệt này"
            value={form.password}
            onChange={(e) => set('password', e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') test();
            }}
          />
        </Group>
        <Group justify="space-between">
          <Checkbox label="Mã hóa kết nối (encrypt)" checked={form.encrypt} onChange={(e) => set('encrypt', e.currentTarget.checked)} />
          <Group gap="xs">
            <Button variant="default" onClick={props.onClose}>
              Thu nhỏ / Đóng
            </Button>
            <Button variant="light" onClick={() => void useLive()}>
              Dùng để đăng nhập (production · chỉ đọc)
            </Button>
            <Button onClick={test} disabled={agent !== 'ok'}>
              Kiểm tra kết nối &amp; Sync
            </Button>
          </Group>
        </Group>
        <Divider />
        {agent === 'down' ? (
          <Alert color="yellow" p="xs">
            Dịch vụ sync chưa chạy trên máy này — chạy <b>.\docker-up.cmd</b> (máy dev) để sync CSDL về máy. Vẫn có thể bấm
            &quot;Dùng để đăng nhập&quot; để làm việc thẳng trên server production (chỉ đọc).
          </Alert>
        ) : agent === 'ok' ? (
          <>
            <Text size="xs" c="teal.8">
              Sync chạy nền — đóng hoặc thu nhỏ cửa sổ này không làm dừng sync; tiến độ hiện ở góc phải dưới màn hình.
            </Text>
            {/* Panel: kiểm tra kết nối → báo đã có / chưa có container cho server → sync; bảng bản sao trên máy */}
            <WinsoftSyncPanel source={source || { host: '', cskcbCode: code }} offerToken={source ? token : 0} />
          </>
        ) : (
          <Text size="xs" c="dimmed">
            Đang kiểm tra dịch vụ sync...
          </Text>
        )}
      </Stack>
    </Modal>
  );
}
