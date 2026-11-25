import { Alert, Button, Divider, Group, Stack, Text, TextInput, Textarea, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter, QuestionnaireResponse } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  kskBieuMauFromEncounter,
  kskHinhThucFromEncounter,
  kskSummary,
} from '../lib/encounter-kind';
import { labelBieuMau, labelHinhThuc } from '../lib/ksk';
import {
  KSK03_ITEMS,
  answersFromQr,
  loadKskPhieu,
  saveKskPhieuMau03,
  type Ksk03Answers,
} from '../lib/ksk-phieu';
import type { ActiveSite } from '../lib/site';
import { saveVitals } from '../lib/vitals';
import { finishEncounter, getEncounterFinishBlockers } from '../lib/workflow';

const GROUPS: { title: string; prefix: string }[] = [
  { title: 'I. Khám thể lực', prefix: 'the-luc.' },
  { title: 'II. Nội khoa', prefix: 'noi.' },
  { title: 'III. Ngoại / Da liễu', prefix: 'ngoai.' },
  { title: '', prefix: 'da-lieu.' },
  { title: 'IV. Mắt', prefix: 'mat.' },
  { title: 'V. Tai–Mũi–Họng', prefix: 'tmh.' },
  { title: 'VI. Răng–Hàm–Mặt', prefix: 'rhm.' },
  { title: 'VII. Kết luận', prefix: 'ket-luan.' },
];

export function KskExamForm(props: {
  encounter: Encounter;
  site: ActiveSite;
  onEncounterUpdate: (enc: Encounter) => void;
}): React.JSX.Element {
  const { encounter, site, onEncounterUpdate } = props;
  const medplum = useMedplum();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Ksk03Answers>({});
  const [qr, setQr] = useState<QuestionnaireResponse>();
  const [saving, setSaving] = useState(false);

  const bieuMau = kskBieuMauFromEncounter(encounter) || '03';
  const hinhThuc = kskHinhThucFromEncounter(encounter);

  useEffect(() => {
    if (!encounter.id) return;
    loadKskPhieu(medplum, encounter.id)
      .then((existing) => {
        setQr(existing);
        setAnswers(answersFromQr(existing));
      })
      .catch(() => undefined);
  }, [medplum, encounter.id]);

  const setField = (linkId: string, value: string): void => {
    setAnswers((prev) => ({ ...prev, [linkId]: value }));
  };

  const save = async (): Promise<void> => {
    if (!encounter.subject?.reference?.startsWith('Patient/')) {
      showNotification({ color: 'red', message: 'Encounter thiếu Patient' });
      return;
    }
    setSaving(true);
    try {
      const subject = {
        reference: encounter.subject.reference,
        display: encounter.subject.display,
      };
      const n = (id: string): number | undefined => {
        const v = Number(answers[id]);
        return answers[id]?.trim() && !Number.isNaN(v) ? v : undefined;
      };
      const ha = (answers['the-luc.ha'] || '').split(/[/\\-]/);
      await saveVitals(medplum, {
        site,
        patient: subject,
        encounter: { reference: `Encounter/${encounter.id}` },
        vitals: {
          heightCm: n('the-luc.chieu-cao'),
          weightKg: n('the-luc.can-nang'),
          pulse: n('the-luc.mach'),
          systolic: ha[0] ? Number(ha[0]) : undefined,
          diastolic: ha[1] ? Number(ha[1]) : undefined,
        },
      });

      const saved = await saveKskPhieuMau03(medplum, {
        site,
        patient: subject,
        encounter: { reference: `Encounter/${encounter.id}` },
        answers,
        existing: qr,
      });
      setQr(saved);
      showNotification({ color: 'teal', message: 'Đã lưu phiếu KSK' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const finish = async (): Promise<void> => {
    await save();
    if (!encounter.id) return;
    try {
      const blockers = await getEncounterFinishBlockers(medplum, encounter.id, site);
      if (blockers.length) {
        showNotification({
          color: 'orange',
          title: 'Chưa khóa KSK (R5)',
          message: blockers.map((b) => b.message).join(' · '),
        });
        return;
      }
      const updated = await finishEncounter(medplum, encounter, site);
      onEncounterUpdate(updated);
      showNotification({ color: 'teal', message: 'Kết thúc đợt KSK · đã khóa hồ sơ' });
      navigate('/hang-doi');
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  return (
    <Stack gap="md" maw={880}>
      <div>
        <Title order={2}>Khám sức khỏe</Title>
        <Text c="dimmed" size="sm">
          WinSoft HoSoNgoaiTru_KSK_CTy · {encounter.subject?.display || encounter.subject?.reference} ·{' '}
          {kskSummary(encounter)} · {site.organizationRef.display}
        </Text>
      </div>

      <Alert color="teal">
        Hình thức: <b>{hinhThuc ? labelHinhThuc(hinhThuc) : '—'}</b>
        {' · '}
        Biểu mẫu: <b>{labelBieuMau(bieuMau)}</b>
        {bieuMau !== '03' && (
          <Text size="sm" mt={4}>
            UI phiếu chi tiết hiện theo khung mẫu 03; các mẫu 01/02/04 dùng cùng cấu trúc (bổ sung
            sau).
          </Text>
        )}
      </Alert>

      {GROUPS.map((g) => {
        const items = KSK03_ITEMS.filter((i) => i.linkId.startsWith(g.prefix));
        if (!items.length) return null;
        return (
          <Stack key={g.prefix || g.title} gap="xs">
            {g.title ? <Divider label={g.title} labelPosition="left" /> : null}
            <Group grow align="flex-start">
              {items.map((item) =>
                item.linkId.includes('ket-luan.ghi-chu') || item.linkId.includes('benh') ? (
                  <Textarea
                    key={item.linkId}
                    label={item.text}
                    minRows={2}
                    value={answers[item.linkId] || ''}
                    onChange={(e) => setField(item.linkId, e.currentTarget.value)}
                  />
                ) : (
                  <TextInput
                    key={item.linkId}
                    label={item.text}
                    value={answers[item.linkId] || ''}
                    onChange={(e) => setField(item.linkId, e.currentTarget.value)}
                  />
                )
              )}
            </Group>
          </Stack>
        );
      })}

      <Group>
        <Button loading={saving} onClick={() => void save()}>
          Lưu phiếu (KSK_DuyetHS / InHoSo)
        </Button>
        <Button variant="light" color="teal" onClick={() => void finish()}>
          Duyệt / kết thúc KSK
        </Button>
        <Button variant="default" onClick={() => navigate('/hang-doi')}>
          Hàng đợi
        </Button>
      </Group>
    </Stack>
  );
}
