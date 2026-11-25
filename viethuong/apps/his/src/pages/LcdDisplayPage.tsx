import { Badge, Center, Stack, Text, Title } from '@mantine/core';
import type { Task } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { compareSttTasks, STT_CODE, STT_CODE_SYSTEM } from '../lib/stt';

const STT_NUM = `${STT_CODE_SYSTEM}/number`;

/**
 * WinSoft His_ManHinhSTT_LCD — màn hình chờ full-screen (poll Task ready).
 * Mở /lcd trên TV; cần đã chọn CSKCB (QT) hoặc user gắn cơ sở.
 */
export function LcdDisplayPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [calling, setCalling] = useState<Task | null>(null);

  useEffect(() => {
    if (!site?.organizationId) return;
    let cancelled = false;
    const load = async (): Promise<void> => {
      try {
        const list = await medplum.searchResources('Task', {
          code: `${STT_CODE_SYSTEM}|${STT_CODE}`,
          status: 'ready,in-progress',
          _compartment: `Organization/${site.organizationId}`,
          _count: 40,
          _sort: '-_lastUpdated',
        });
        if (cancelled) return;
        const sorted = [...list].sort(compareSttTasks);
        setTasks(sorted.filter((t) => t.status === 'ready'));
        setCalling(sorted.find((t) => t.status === 'in-progress') || null);
      } catch {
        /* ignore poll errors */
      }
    };
    void load();
    const id = window.setInterval(() => void load(), 4000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [medplum, site?.organizationId]);

  const sttOf = (t: Task): string =>
    t.identifier?.find((i) => i.system === STT_NUM)?.value || t.description || '—';

  if (!site?.organizationId) {
    return (
      <Center h="100vh" bg="#0b1a2b">
        <Text c="white">Chọn cơ sở trước khi mở LCD</Text>
      </Center>
    );
  }

  return (
    <Center
      h="100vh"
      bg="linear-gradient(160deg, #0b1a2b 0%, #123252 50%, #0b1a2b 100%)"
      p="xl"
      style={{ color: '#fff' }}
    >
      <Stack align="center" gap="xl" w="100%" maw={960}>
        <div style={{ textAlign: 'center' }}>
          <Text size="lg" opacity={0.7}>
            {site.organizationRef.display}
          </Text>
          <Title order={1} style={{ fontSize: '2.2rem', fontWeight: 600 }}>
            Mời vào phòng khám
          </Title>
          <Text size="sm" opacity={0.55}>
            WinSoft His_ManHinhSTT_LCD
          </Text>
        </div>

        {calling ? (
          <Stack align="center" gap={4}>
            <Text size="sm" opacity={0.7}>
              Đang gọi
            </Text>
            <Text style={{ fontSize: '7rem', fontWeight: 700, lineHeight: 1 }}>
              {sttOf(calling)}
            </Text>
            <Text size="xl">{calling.for?.display || calling.description}</Text>
            <Badge size="lg" color="teal" variant="filled">
              {calling.location?.display || 'Phòng khám'}
            </Badge>
          </Stack>
        ) : (
          <Text size="xl" opacity={0.5}>
            Chưa có số đang gọi
          </Text>
        )}

        <div style={{ width: '100%' }}>
          <Text mb="sm" opacity={0.7}>
            Đang chờ ({tasks.length})
          </Text>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(88px, 1fr))',
              gap: 12,
            }}
          >
            {tasks.slice(0, 24).map((t) => (
              <Center
                key={t.id}
                p="md"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: 8,
                  fontSize: '1.6rem',
                  fontWeight: 600,
                }}
              >
                {sttOf(t)}
              </Center>
            ))}
          </div>
        </div>
      </Stack>
    </Center>
  );
}
