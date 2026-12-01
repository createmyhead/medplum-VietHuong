import { Button, Group, Modal, Paper, Progress, Text } from '@mantine/core';
import React, { useEffect, useRef, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { syncAgentHealth, syncServers, type SyncServer } from '../lib/sync-api';
import { WinsoftSyncPanel } from './WinsoftSyncPanel';

/**
 * Sync CSDL chạy nền trong dịch vụ sync (không phụ thuộc màn hình). Ô nổi góc phải dưới hiện tiến độ ở mọi trang
 * khi đang có sync; bấm "Xem" mở lại màn sync (log, hủy). Chỉ hiện trên máy dev có dịch vụ sync.
 */
export function SyncJobIndicator(): React.JSX.Element | null {
  const { site } = useActiveSite();
  const [running, setRunning] = useState<SyncServer[]>([]);
  const [finished, setFinished] = useState<string>();
  const [open, setOpen] = useState(false);
  const agentOk = useRef<boolean | null>(null);
  const prev = useRef<Set<string>>(new Set());

  useEffect(() => {
    let stop = false;
    let timer: number | undefined;
    const tick = async (): Promise<void> => {
      try {
        if (agentOk.current === null) {
          const h = await syncAgentHealth().catch(() => ({ docker: false }));
          agentOk.current = !!h.docker;
        }
        if (!agentOk.current) return;
        const r = await syncServers();
        const now = r.servers.filter((s) => s.job && !['done', 'failed', 'cancelled'].includes(s.job.status));
        const ids = new Set(now.map((s) => s.id));
        const ended = [...prev.current].filter((id) => !ids.has(id));
        if (ended.length) {
          const s = r.servers.find((x) => x.id === ended[0]);
          setFinished(s ? `${s.label}: ${s.lastSync?.ok ? 'sync xong' : 'sync dừng / lỗi'}` : 'Sync đã kết thúc');
        }
        prev.current = ids;
        if (!stop) setRunning(now);
      } catch {
        /* chưa đăng nhập / không có quyền → bỏ qua */
      } finally {
        if (!stop && agentOk.current !== false) timer = window.setTimeout(() => void tick(), prev.current.size ? 3000 : 8000);
      }
    };
    void tick();
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!running.length && !finished && !open) return null;
  const s = running[0];
  const p = s?.job?.progress;
  const pct = p ? Math.round((p.done / Math.max(1, p.total)) * 100) : 0;

  return (
    <>
      {running.length || finished ? (
        <Paper
          withBorder
          shadow="md"
          p="xs"
          style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 300, width: 320, background: '#f7fbff' }}
        >
          {s ? (
            <>
              <Text size="xs" fw={600}>
                Đang sync CSDL về máy dev · {s.label}
                {running.length > 1 ? ` (+${running.length - 1})` : ''}
              </Text>
              <Text size="xs" c="dimmed">
                {p ? `${p.db}: ${p.done}/${p.total} bảng · ${p.table}` : 'Đang chuẩn bị...'}
              </Text>
              <Progress value={pct} size="sm" mt={4} animated />
            </>
          ) : (
            <Text size="xs" fw={600}>
              {finished}
            </Text>
          )}
          <Group justify="flex-end" gap={4} mt={6}>
            {!s ? (
              <Button size="compact-xs" variant="subtle" onClick={() => setFinished(undefined)}>
                Đóng
              </Button>
            ) : null}
            <Button size="compact-xs" variant="light" onClick={() => setOpen(true)}>
              Xem
            </Button>
          </Group>
        </Paper>
      ) : null}
      <Modal
        opened={open}
        onClose={() => setOpen(false)}
        title="Sync CSDL WinSoft về máy dev"
        size="xl"
        closeOnClickOutside={false}
      >
        <Text size="xs" c="dimmed" mb="xs">
          Sync chạy nền trong dịch vụ sync — đóng cửa sổ này hay chuyển trang không làm dừng sync.
        </Text>
        <WinsoftSyncPanel source={{ host: '', cskcbCode: site?.cskcbCode }} offerToken={0} />
      </Modal>
    </>
  );
}
