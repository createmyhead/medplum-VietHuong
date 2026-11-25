import { Alert, Button, Group, NumberInput, Stack, Switch, Text, Textarea, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Basic } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import {
  DEFAULT_SITE_CONFIG,
  loadSiteConfig,
  saveSiteConfig,
  type SiteConfigValues,
} from '../lib/site-config';
import { siteMeta } from '../lib/site-meta';

/** WinSoft His_Config / His_CauHinhHeThong — theo từng CSKCB (P-3). */
export function SiteConfigPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const [basic, setBasic] = useState<Basic | undefined>();
  const [values, setValues] = useState<SiteConfigValues>({ ...DEFAULT_SITE_CONFIG });
  const [busy, setBusy] = useState(false);
  const [mauInHtml, setMauInHtml] = useState(
    '<html><body><h1>{{tenBN}}</h1><p>Mẫu in HTML stub (ReportEditGeneral)</p></body></html>'
  );

  const canEdit = role === 'quan-tri-coso' || role === 'quan-tri-he-thong';

  useEffect(() => {
    if (!site?.organizationId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await loadSiteConfig(medplum, site);
        if (!cancelled) {
          setBasic(res.basic);
          setValues(res.values);
        }
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site]);

  const save = async (): Promise<void> => {
    if (!site || !canEdit) return;
    setBusy(true);
    try {
      const saved = await saveSiteConfig(medplum, site, values, basic);
      setBasic(saved);
      showNotification({ color: 'teal', message: 'Đã lưu cấu hình cơ sở' });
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
    <Stack gap="md" maw={520}>
      <div>
        <Title order={2}>Cấu hình hệ thống</Title>
        <Text c="dimmed" size="sm">
          WinSoft His_Config · His_CauHinhHeThong · {site.organizationRef.display} (
          {site.cskcbCode || '—'})
        </Text>
      </div>
      {!canEdit && <Alert color="gray">Chỉ QT được sửa.</Alert>}
      <Switch
        label="STT theo từng phòng"
        checked={values.sttPerRoom}
        disabled={!canEdit}
        onChange={(e) => setValues({ ...values, sttPerRoom: e.currentTarget.checked })}
      />
      <Switch
        label="Bắt buộc thu trước khi làm CLS"
        checked={values.requirePaymentBeforeCls}
        disabled={!canEdit}
        onChange={(e) =>
          setValues({ ...values, requirePaymentBeforeCls: e.currentTarget.checked })
        }
      />
      <Switch
        label="Bắt buộc thu trước khi cấp thuốc"
        checked={values.requirePaymentBeforeMeds}
        disabled={!canEdit}
        onChange={(e) =>
          setValues({ ...values, requirePaymentBeforeMeds: e.currentTarget.checked })
        }
      />
      <Switch
        label="Bật SMS (VNPT) — parity WinSoft; Zalo ZNS ẩn đến sau parity"
        checked={values.smsEnabled}
        disabled={!canEdit}
        onChange={(e) => setValues({ ...values, smsEnabled: e.currentTarget.checked })}
      />
      <NumberInput
        label="Số bản in phiếu STT"
        min={1}
        max={5}
        value={values.sttPrintCopies}
        disabled={!canEdit}
        onChange={(v) =>
          setValues({ ...values, sttPrintCopies: typeof v === 'number' ? v : 1 })
        }
      />
      <NumberInput
        label="Thời gian khám mặc định (phút)"
        min={5}
        max={120}
        value={values.defaultExamMinutes}
        disabled={!canEdit}
        onChange={(v) =>
          setValues({ ...values, defaultExamMinutes: typeof v === 'number' ? v : 15 })
        }
      />
      {canEdit && (
        <Button loading={busy} onClick={() => void save()}>
          Lưu cấu hình
        </Button>
      )}

      <Alert color="blue">
        Kết nối thử SQL WinSoft (Định Quán, chỉ đọc danh mục):{' '}
        <Text span component={Link} to="/cau-hinh/winsoft-db" fw={600}>
          DB WinSoft
        </Text>
      </Alert>

      <Title order={4} mt="md">
        Sao lưu / mẫu in (BackupDatabase · ReportEditGeneral · TemplateBM05)
      </Title>
      <Text size="sm" c="dimmed">
        Backup DB thật = Postgres PITR / snapshot hạ tầng (không trong app). Stub ghi nhật ký Basic.
      </Text>
      <Group>
        <Button
          variant="light"
          disabled={!canEdit}
          onClick={async () => {
            if (!site || !canEdit) return;
            try {
              await medplum.createResource({
                resourceType: 'Basic',
                code: {
                  coding: [
                    {
                      system: 'https://viethuong.vn/fhir/CodeSystem/basic-type',
                      code: 'backup-log',
                      display: 'Backup log stub',
                    },
                  ],
                  text: `Backup stub ${new Date().toISOString()}`,
                },
                meta: siteMeta(site),
              });
              showNotification({
                color: 'teal',
                message: 'Đã ghi nhật ký backup stub (BackupDatabase)',
              });
            } catch (err) {
              showNotification({ color: 'red', message: (err as Error).message });
            }
          }}
        >
          Ghi log backup stub
        </Button>
        <Button component={Link} to="/parity" variant="default">
          Hub parity còn lại
        </Button>
      </Group>
      <Textarea
        label="Sửa mẫu in HTML (ReportEditGeneral)"
        minRows={4}
        value={mauInHtml}
        onChange={(e) => setMauInHtml(e.currentTarget.value)}
        disabled={!canEdit}
      />
      {canEdit && (
        <Button
          variant="light"
          onClick={async () => {
            if (!site) return;
            try {
              await medplum.createResource({
                resourceType: 'Basic',
                code: {
                  coding: [
                    {
                      system: 'https://viethuong.vn/fhir/CodeSystem/basic-type',
                      code: 'print-template',
                      display: 'Mẫu in HTML',
                    },
                  ],
                  text: 'ReportEditGeneral',
                },
                extension: [
                  {
                    url: 'https://viethuong.vn/fhir/StructureDefinition/print-html',
                    valueString: mauInHtml,
                  },
                ],
                meta: siteMeta(site),
              });
              showNotification({ color: 'teal', message: 'Đã lưu mẫu in HTML stub' });
            } catch (err) {
              showNotification({ color: 'red', message: (err as Error).message });
            }
          }}
        >
          Lưu mẫu in stub
        </Button>
      )}
    </Stack>
  );
}
