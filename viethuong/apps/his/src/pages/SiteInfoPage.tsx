import { Alert, Button, Stack, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Organization } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import { orgToSiteInfo, saveSiteInfo, type SiteInfoForm } from '../lib/site-config';

/** WinSoft His_ThongTinPK */
export function SiteInfoPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const [org, setOrg] = useState<Organization | null>(null);
  const [form, setForm] = useState<SiteInfoForm>({
    name: '',
    phone: '',
    email: '',
    addressLine: '',
    city: '',
    license: '',
  });
  const [busy, setBusy] = useState(false);

  const canEdit = role === 'quan-tri-coso' || role === 'quan-tri-he-thong';

  useEffect(() => {
    if (!site?.organizationId) {
      setOrg(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const o = await medplum.readResource('Organization', site.organizationId!);
        if (!cancelled) {
          setOrg(o);
          setForm(orgToSiteInfo(o));
        }
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site?.organizationId]);

  const save = async (): Promise<void> => {
    if (!org || !canEdit) return;
    setBusy(true);
    try {
      const saved = await saveSiteInfo(medplum, org, form);
      setOrg(saved);
      setForm(orgToSiteInfo(saved));
      showNotification({ color: 'teal', message: 'Đã lưu thông tin phòng khám' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (!site?.organizationId) {
    return <Alert color="orange">Chọn CSKCB trước.</Alert>;
  }

  return (
    <Stack gap="md" maw={560}>
      <div>
        <Title order={2}>Thông tin phòng khám</Title>
        <Text c="dimmed" size="sm">
          WinSoft His_ThongTinPK · mã CSKCB {site.cskcbCode || '—'}
        </Text>
      </div>
      {!canEdit && <Alert color="gray">Chỉ QT được sửa. Đang xem chỉ đọc.</Alert>}
      <TextInput
        label="Tên cơ sở"
        value={form.name}
        disabled={!canEdit}
        onChange={(e) => setForm({ ...form, name: e.currentTarget.value })}
      />
      <TextInput label="Mã CSKCB" value={site.cskcbCode || ''} disabled />
      <TextInput
        label="Địa chỉ"
        value={form.addressLine}
        disabled={!canEdit}
        onChange={(e) => setForm({ ...form, addressLine: e.currentTarget.value })}
      />
      <TextInput
        label="Tỉnh / thành"
        value={form.city}
        disabled={!canEdit}
        onChange={(e) => setForm({ ...form, city: e.currentTarget.value })}
      />
      <TextInput
        label="Điện thoại"
        value={form.phone}
        disabled={!canEdit}
        onChange={(e) => setForm({ ...form, phone: e.currentTarget.value })}
      />
      <TextInput
        label="Email"
        value={form.email}
        disabled={!canEdit}
        onChange={(e) => setForm({ ...form, email: e.currentTarget.value })}
      />
      <TextInput
        label="Số giấy phép hoạt động"
        value={form.license}
        disabled={!canEdit}
        onChange={(e) => setForm({ ...form, license: e.currentTarget.value })}
      />
      {canEdit && (
        <Button loading={busy} onClick={() => void save()}>
          Lưu
        </Button>
      )}
    </Stack>
  );
}
