import { Alert, Center, Stack, Text, Title } from '@mantine/core';
import type { Task } from '@medplum/fhirtypes';
import { SignInForm, useMedplum, useMedplumProfile } from '@medplum/react';
import React, { useEffect, useRef, useState } from 'react';
import { useActiveSite } from '@his/hooks/useActiveSite';
import { STT_CODE, STT_CODE_SYSTEM } from '@his/lib/site';

function sttOf(task: Task): string {
  return (
    task.identifier?.find((id) => id.system?.includes('number'))?.value ||
    task.description?.replace(/^STT\s+/i, '') ||
    '—'
  );
}

export function App(): React.JSX.Element {
  const profile = useMedplumProfile();
  if (!profile) {
    return (
      <Center mih="100vh" p="md">
        <SignInForm onSuccess={() => window.location.reload()} projectId={import.meta.env.MEDPLUM_PROJECT_ID}>
          <Title order={2}>LCD gọi số — Việt Hương</Title>
        </SignInForm>
      </Center>
    );
  }
  return <LcdPanel />;
}

function LcdPanel(): React.JSX.Element {
  const medplum = useMedplum();
  const { site, loading } = useActiveSite();
  const [calling, setCalling] = useState<Task[]>([]);
  const [waiting, setWaiting] = useState<Task[]>([]);
  const lastAnnounced = useRef<string>('');

  useEffect(() => {
    if (!site?.organizationId) return;

    const load = async (): Promise<void> => {
      const day = new Date().toISOString().slice(0, 10);
      const list = await medplum.searchResources('Task', {
        code: `${STT_CODE_SYSTEM}|${STT_CODE}`,
        'authored-on': `ge${day}`,
        _compartment: `Organization/${site.organizationId}`,
        _sort: '-_lastUpdated',
        _count: 50,
      });
      const inProgress = list.filter((t) => t.status === 'in-progress');
      const ready = list.filter((t) => t.status === 'ready').slice(0, 8);
      setCalling(inProgress);
      setWaiting(ready);

      const top = inProgress[0];
      if (top?.id && top.id !== lastAnnounced.current) {
        lastAnnounced.current = top.id;
        const num = sttOf(top);
        const room = top.location?.display || 'phòng khám';
        const utter = new SpeechSynthesisUtterance(`Mời số ${num.replace(/\D/g, ' ').trim() || num} vào ${room}`);
        utter.lang = 'vi-VN';
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      }
    };

    void load();
    const id = window.setInterval(() => void load(), 4000);
    return () => window.clearInterval(id);
  }, [medplum, site?.organizationId]);

  if (loading) return <Text p="xl">Đang tải…</Text>;
  if (!site?.organizationId) {
    return (
      <Alert m="xl" color="orange">
        Đăng nhập tài khoản gắn cơ sở để hiển thị LCD đúng phòng khám.
      </Alert>
    );
  }

  const current = calling[0];

  return (
    <Stack
      mih="100vh"
      p="xl"
      style={{
        background: 'linear-gradient(160deg, #0b3d2e 0%, #126b4f 45%, #0a2a22 100%)',
        color: '#fff',
      }}
      gap="xl"
    >
      <div>
        <Title order={2} c="teal.1">
          {site.organizationRef.display}
        </Title>
        <Text c="teal.2">Màn hình gọi số · chỉ dữ liệu cơ sở này</Text>
      </div>

      <Center style={{ flex: 1 }}>
        <Stack ta="center" gap="xs">
          <Text fz={28} c="teal.2">
            MỜI BỆNH NHÂN
          </Text>
          <Text fz={140} fw={900} lh={1} style={{ letterSpacing: 4 }}>
            {current ? sttOf(current) : '—'}
          </Text>
          <Text fz={28}>{current?.for?.display || 'Chờ gọi số…'}</Text>
          <Text fz={22} c="teal.2">
            {current?.location?.display || ''}
          </Text>
        </Stack>
      </Center>

      <div>
        <Text fz={20} mb="sm" c="teal.1">
          Đang chờ
        </Text>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {waiting.map((t) => (
            <div
              key={t.id}
              style={{
                background: 'rgba(255,255,255,0.08)',
                borderRadius: 12,
                padding: '12px 20px',
                minWidth: 100,
                textAlign: 'center',
              }}
            >
              <Text fw={800} fz={32}>
                {sttOf(t)}
              </Text>
            </div>
          ))}
          {waiting.length === 0 && <Text c="dimmed">Không có số chờ</Text>}
        </div>
      </div>
    </Stack>
  );
}
