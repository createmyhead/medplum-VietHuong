import { Badge, Button, Group, Text } from '@mantine/core';
import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  clearWorkStation,
  readWorkStation,
  workStationFromPath,
  type WorkStation,
} from '../lib/work-station';
import { ChooseKhoModal } from './ChooseKhoModal';
import { ChooseRoomDoctorModal } from './ChooseRoomDoctorModal';

/**
 * WinSoft: vào khoa/phòng → bắt buộc CHỌN PHÒNG & BÁC SỸ THỰC HIỆN.
 */
export function RequireWorkStation({ children }: { children: React.ReactNode }): React.JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const { site } = useActiveSite();
  const meta = useMemo(() => workStationFromPath(location.pathname), [location.pathname]);
  const cskcb = site?.cskcbCode || '';

  const [ws, setWs] = useState<WorkStation | null>(null);
  const [forceOpen, setForceOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!meta || !cskcb) {
      setWs(null);
      setForceOpen(false);
      setReady(true);
      return;
    }
    setWs(readWorkStation(cskcb, meta.moduleKey));
    setForceOpen(false);
    setReady(true);
  }, [meta, cskcb, location.pathname]);

  if (!meta || !cskcb) {
    return <>{children}</>;
  }

  if (!ready) {
    return <Text size="sm" c="dimmed">Đang tải phiên phòng…</Text>;
  }

  const needModal = forceOpen || !ws;

  return (
    <>
      {ws && !forceOpen && (
        <Group gap="xs" mb="sm" justify="space-between">
          <Group gap="xs">
            <Badge variant="light" color="teal">
              {ws.locationName}
            </Badge>
            <Text size="sm">{ws.performerName}</Text>
            {ws.assistantName && (
              <Text size="xs" c="dimmed">
                · KTV {ws.assistantName}
              </Text>
            )}
            {ws.machineName && (
              <Text size="xs" c="dimmed">
                · Máy {ws.machineName}
              </Text>
            )}
          </Group>
          <Button size="compact-xs" variant="default" onClick={() => setForceOpen(true)}>
            {meta.khoGroup ? 'Đổi kho' : 'Đổi phòng / BS'}
          </Button>
        </Group>
      )}

      {meta.khoGroup ? (
        <ChooseKhoModal
          opened={needModal}
          group={meta.khoGroup}
          moduleKey={meta.moduleKey}
          initial={ws}
          onConfirm={(next) => {
            setWs(next);
            setForceOpen(false);
          }}
          onCancel={() => {
            if (!ws) {
              clearWorkStation(cskcb, meta.moduleKey);
              navigate('/');
              return;
            }
            setForceOpen(false);
          }}
        />
      ) : (
      <ChooseRoomDoctorModal
        opened={needModal}
        kind={meta.kind}
        moduleKey={meta.moduleKey}
        moduleTitle={meta.title}
        initial={ws}
        onConfirm={(next) => {
          setWs(next);
          setForceOpen(false);
        }}
        onCancel={() => {
          if (!ws) {
            clearWorkStation(cskcb, meta.moduleKey);
            navigate('/');
            return;
          }
          setForceOpen(false);
        }}
      />
      )}

      {!needModal && children}
    </>
  );
}
