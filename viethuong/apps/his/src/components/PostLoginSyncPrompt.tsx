import { Alert, Button, Checkbox, Divider, Group, Modal, NumberInput, PasswordInput, Stack, Text, TextInput } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { getLegacyConnForRequest } from '../lib/legacy-session';
import type { SyncSource } from '../lib/sync-api';
import { WinsoftSyncPanel } from './WinsoftSyncPanel';

/** Màn đăng nhập ghi cờ này khi người dùng chọn "hỏi sync CSDL sau khi đăng nhập". */
export const SYNC_OFFER_KEY = 'vh.sync.offer.v1';

type Form = {
  host: string;
  port: number | string;
  database: string;
  user: string;
  password: string;
  encrypt: boolean;
};

/**
 * Sau khi đăng nhập WinSoft trên máy dev: hỏi có sync CSDL của server vừa kết nối về máy không
 * (mỗi server = 1 container SQL Server riêng). Có form sửa kết nối + nút "Kiểm tra kết nối";
 * mỗi lần kiểm tra OK → WinsoftSyncPanel hỏi sync.
 */
export function PostLoginSyncPrompt(): React.JSX.Element | null {
  const [offer, setOffer] = useState<SyncSource | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [source, setSource] = useState<SyncSource | null>(null);
  const [token, setToken] = useState(0);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SYNC_OFFER_KEY);
      if (!raw) return;
      const o = JSON.parse(raw) as SyncSource;
      // Mật khẩu SQL nhập lúc đăng nhập chỉ nằm trong sessionStorage của tab này
      const conn = o.host ? getLegacyConnForRequest(o.cskcbCode) : {};
      setOffer(o);
      setForm({
        host: o.host || '',
        port: o.port || 1433,
        database: o.database || 'iHIS_VietHuong',
        user: o.user || '',
        password: conn.password || '',
        encrypt: !!(o.encrypt ?? conn.encrypt),
      });
    } catch {
      /* ignore */
    }
  }, []);

  const close = (): void => {
    try {
      sessionStorage.removeItem(SYNC_OFFER_KEY);
    } catch {
      /* ignore */
    }
    setOffer(null);
  };

  const test = (): void => {
    if (!offer || !form) return;
    const host = form.host.trim();
    setSource(
      host
        ? {
            cskcbCode: offer.cskcbCode,
            host,
            port: Number(form.port) || 1433,
            database: form.database.trim() || 'iHIS_VietHuong',
            user: form.user.trim(),
            password: form.password || undefined,
            encrypt: form.encrypt,
          }
        : // Để trống host: dùng kết nối WinSoft đã lưu trên server cho cơ sở
          { host: '', cskcbCode: offer.cskcbCode }
    );
    setToken((t) => t + 1);
  };

  // Mở cửa sổ → tự kiểm tra kết nối một lần với thông tin vừa đăng nhập
  const ready = !!offer && !!form;
  useEffect(() => {
    if (ready && token === 0) test();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!offer || !form) return null;
  const set = <K extends keyof Form>(k: K, v: Form[K]): void => setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <Modal opened onClose={close} title="Sync CSDL WinSoft về máy dev" size="xl" closeOnClickOutside={false} closeOnEscape={false}>
      <Stack gap="sm">
        <Text size="xs" c="teal.8">
          Sync chạy nền — đóng cửa sổ hay chuyển trang không làm dừng; tiến độ hiện ở góc phải dưới màn hình.
        </Text>
        <Text size="sm" c="dimmed">
          Kết nối server nguồn (cơ sở {offer.cskcbCode}). Chỉ đọc — không ghi gì vào WinSoft. Để trống Host để dùng kết nối đã
          lưu trên server cho cơ sở này.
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
            placeholder={form.host ? '' : 'dùng mật khẩu đã lưu'}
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
            <Button variant="default" onClick={close}>
              Để sau
            </Button>
            <Button onClick={test}>Kiểm tra kết nối</Button>
          </Group>
        </Group>
        {form.host && !form.password ? (
          <Alert color="yellow" p="xs">
            Chưa có mật khẩu SQL trong phiên này — nhập lại, hoặc để trống để dùng mật khẩu đã lưu của server (nếu có).
          </Alert>
        ) : null}
        <Divider />
        {source ? (
          <WinsoftSyncPanel source={source} offerToken={token} onDecline={close} />
        ) : (
          <Text size="sm" c="dimmed">
            Bấm &quot;Kiểm tra kết nối&quot; để xem các CSDL trên server rồi chọn sync.
          </Text>
        )}
      </Stack>
    </Modal>
  );
}
