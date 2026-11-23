import { Alert, Button, Center, Select, Stack, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Location } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { receivePatient } from '../lib/reception';

export function KioskPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site, loading } = useActiveSite();
  const [name, setName] = useState('');
  const [cccd, setCccd] = useState('');
  const [locationId, setLocationId] = useState<string | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [stt, setStt] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!site?.organizationId) return;
    medplum
      .searchResources('Location', {
        organization: `Organization/${site.organizationId}`,
        _count: 50,
      })
      .then((locs) => {
        setLocations(locs);
        setLocationId(locs.find((l) => (l.name || '').includes('Phòng khám'))?.id || locs[0]?.id || null);
      })
      .catch(() => undefined);
  }, [medplum, site?.organizationId]);

  const submit = async (): Promise<void> => {
    if (!site || !name.trim() || !locationId) return;
    setBusy(true);
    try {
      const result = await receivePatient(medplum, {
        site,
        fullName: name.trim(),
        cccd: cccd.trim() || undefined,
        doiTuong: '2',
        locationId,
      });
      setStt(result.stt);
      setName('');
      setCccd('');
      showNotification({ color: 'teal', title: `STT ${result.stt}`, message: 'Vui lòng chờ gọi số' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Text>Đang tải…</Text>;
  if (!site?.organizationId) {
    return (
      <Alert color="orange">
        Cần đăng nhập tài khoản gắn cơ sở (ví dụ tiepdon.tanphu@…) để cấp số đúng phòng khám.
      </Alert>
    );
  }

  return (
    <Center py="xl">
      <Stack maw={480} w="100%" gap="lg">
        <div>
          <Title order={2}>Kiosk — Cấp số khám</Title>
          <Text c="dimmed">{site.organizationRef.display}</Text>
        </div>
        {stt && (
          <Alert color="teal" title="Số của bạn">
            <Text fz={64} fw={800} ta="center">
              {stt}
            </Text>
          </Alert>
        )}
        <TextInput
          size="lg"
          label="Họ và tên"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
        />
        <TextInput
          size="lg"
          label="CCCD (tuỳ chọn)"
          value={cccd}
          onChange={(e) => setCccd(e.currentTarget.value)}
        />
        <Select
          size="lg"
          label="Phòng"
          data={locations.map((l) => ({ value: l.id as string, label: l.name || '' }))}
          value={locationId}
          onChange={setLocationId}
        />
        <Button size="xl" loading={busy} onClick={() => void submit()}>
          Lấy số
        </Button>
      </Stack>
    </Center>
  );
}
