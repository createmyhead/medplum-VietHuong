import {
  Button,
  Divider,
  Group,
  Select,
  Stack,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Condition, Encounter, MedicationRequest, ServiceRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { KskExamForm } from '../components/KskExamForm';
import {
  emptyVitalsForm,
  hasAnyVital,
  VitalsFields,
  vitalsFromForm,
  type VitalsFormValues,
} from '../components/VitalsFields';
import { useActiveSite } from '../hooks/useActiveSite';
import { isKskEncounter } from '../lib/encounter-kind';
import { createMedicationOrder, createServiceOrder } from '../lib/orders';
import { encounterDoiTuong, hasWaitingPaymentTag } from '../lib/payment-gate';
import { priceSelectData } from '../lib/price-catalog';
import { checkMedicationAlerts } from '../lib/rx-alerts';
import { loadVitalsForEncounter, saveVitals, vitalsToFormStrings } from '../lib/vitals';
import { submitDonThuocQgForEncounter } from '../lib/lien-thong';
import {
  finishEncounter,
  getEncounterFinishBlockers,
  revokeServiceOrder,
  completeSttTasksForEncounter,
} from '../lib/workflow';

export function ExamPage(): React.JSX.Element {
  const { encounterId } = useParams<{ encounterId: string }>();
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();

  const [encounter, setEncounter] = useState<Encounter>();
  const [vitalsForm, setVitalsForm] = useState<VitalsFormValues>(emptyVitalsForm);
  const [icdCode, setIcdCode] = useState('');
  const [icdDisplay, setIcdDisplay] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const [orders, setOrders] = useState<ServiceRequest[]>([]);
  const [meds, setMeds] = useState<MedicationRequest[]>([]);
  const [orderCode, setOrderCode] = useState('XN-HUYET-HOC');
  const [orderName, setOrderName] = useState('Công thức máu');
  const [orderCat, setOrderCat] = useState<string | null>('xn');
  const [medName, setMedName] = useState('');
  const [medDose, setMedDose] = useState('Uống 1 viên × 2 lần/ngày sau ăn');
  const [medQty, setMedQty] = useState('10');

  const reloadOrders = useCallback(async () => {
    if (!encounterId || !site?.organizationId) return;
    const [sr, mr] = await Promise.all([
      medplum.searchResources('ServiceRequest', {
        encounter: `Encounter/${encounterId}`,
        _compartment: `Organization/${site.organizationId}`,
        _count: 50,
      }),
      medplum.searchResources('MedicationRequest', {
        encounter: `Encounter/${encounterId}`,
        _compartment: `Organization/${site.organizationId}`,
        _count: 50,
      }),
    ]);
    setOrders(sr);
    setMeds(mr);
  }, [medplum, encounterId, site?.organizationId]);

  useEffect(() => {
    if (!encounterId || !site?.organizationId) return;
    let cancelled = false;
    (async () => {
      try {
        const enc = await medplum.readResource('Encounter', encounterId);
        if (cancelled) return;
        setEncounter(enc);
        const vitals = await loadVitalsForEncounter(medplum, encounterId, site.organizationId);
        if (cancelled) return;
        setVitalsForm({
          chiefComplaint: enc.reasonCode?.[0]?.text || '',
          ...vitalsToFormStrings(vitals),
        });
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, encounterId, site?.organizationId]);

  useEffect(() => {
    void reloadOrders();
  }, [reloadOrders]);

  const save = async (): Promise<void> => {
    if (!encounter || !site?.organizationId) return;
    setSaving(true);
    try {
      const updated = await medplum.updateResource<Encounter>({
        ...encounter,
        reasonCode: vitalsForm.chiefComplaint.trim()
          ? [{ text: vitalsForm.chiefComplaint.trim() }]
          : encounter.reasonCode,
        meta: {
          ...encounter.meta,
          accounts: encounter.meta?.accounts?.length
            ? encounter.meta.accounts
            : [site.organizationRef],
        },
      });
      setEncounter(updated);

      if (!encounter.subject?.reference) {
        throw new Error('Encounter thiếu subject (Patient)');
      }
      const subject = encounter.subject;

      if (icdCode.trim()) {
        await medplum.createResource<Condition>({
          resourceType: 'Condition',
          clinicalStatus: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
                code: 'active',
              },
            ],
          },
          code: {
            coding: [
              {
                system: 'http://hl7.org/fhir/sid/icd-10',
                code: icdCode.trim().toUpperCase(),
                display: icdDisplay.trim() || undefined,
              },
            ],
            text: icdDisplay.trim() || icdCode.trim().toUpperCase(),
          },
          subject,
          encounter: { reference: `Encounter/${encounter.id}` },
          meta: { accounts: [site.organizationRef] },
        });
      }

      if (note.trim()) {
        await medplum.createResource({
          resourceType: 'ClinicalImpression',
          status: 'completed',
          subject,
          encounter: { reference: `Encounter/${encounter.id}` },
          summary: note.trim(),
          date: new Date().toISOString(),
          meta: { accounts: [site.organizationRef] },
        });
      }

      if (hasAnyVital(vitalsForm)) {
        await saveVitals(medplum, {
          site,
          patient: { reference: subject.reference as string, display: subject.display },
          encounter: { reference: `Encounter/${encounter.id}` },
          vitals: vitalsFromForm(vitalsForm),
        });
      }

      showNotification({ color: 'teal', message: 'Đã lưu hồ sơ khám' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const patientRef = (): { reference: string; display?: string } | undefined => {
    const ref = encounter?.subject?.reference;
    if (!ref?.startsWith('Patient/')) {
      return undefined;
    }
    return { reference: ref, display: encounter?.subject?.display };
  };

  const addOrder = async (): Promise<void> => {
    const patient = patientRef();
    if (!patient || !site || !orderCat || !encounter) return;
    try {
      await createServiceOrder(medplum, {
        site,
        patient,
        encounter: { reference: `Encounter/${encounter.id}` },
        encounterResource: encounter,
        code: orderCode.trim() || 'DV',
        display: orderName.trim() || orderCode,
        category: orderCat as 'xn' | 'cdha' | 'thu-thuat',
      });
      const needPay = encounterDoiTuong(encounter) === '2' || !encounterDoiTuong(encounter);
      showNotification({
        color: 'teal',
        message: needPay ? 'Đã thêm chỉ định · chờ thu ngân mở khóa CLS' : 'Đã thêm chỉ định',
      });
      void reloadOrders();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const addMed = async (): Promise<void> => {
    const patient = patientRef();
    if (!patient || !site || !medName.trim() || !encounter) return;
    try {
      const alerts = await checkMedicationAlerts(medplum, {
        patientRef: patient.reference,
        medicationName: medName.trim(),
        encounterId: encounter.id,
        organizationId: site.organizationId,
      });
      const high = alerts.filter((a) => a.severity === 'high');
      if (high.length) {
        const ok = window.confirm(
          'Cảnh báo kê toa:\n' +
            alerts.map((a) => `• [${a.severity}] ${a.message}`).join('\n') +
            '\n\nVẫn kê tiếp?'
        );
        if (!ok) return;
      } else if (alerts.length) {
        showNotification({
          color: 'yellow',
          title: 'Cảnh báo toa',
          message: alerts.map((a) => a.message).join(' · '),
        });
      }
      await createMedicationOrder(medplum, {
        site,
        patient,
        encounter: { reference: `Encounter/${encounter.id}` },
        encounterResource: encounter,
        medication: medName.trim(),
        dosage: medDose.trim() || 'Theo chỉ định',
        quantity: Number(medQty) || undefined,
      });
      const needPay = encounterDoiTuong(encounter) === '2' || !encounterDoiTuong(encounter);
      showNotification({
        color: 'teal',
        message: needPay ? 'Đã kê toa · chờ thu tiền trước khi cấp phát' : 'Đã thêm thuốc',
      });
      setMedName('');
      void reloadOrders();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const sendToAncillary = async (): Promise<void> => {
    if (!encounter?.id || !site) return;
    try {
      const updated = await medplum.updateResource<Encounter>({
        ...encounter,
        status: 'onleave',
      });
      setEncounter(updated);
      await completeSttTasksForEncounter(medplum, encounter.id, site);
      showNotification({
        color: 'teal',
        message: 'BN ra khỏi phòng (onleave) · đi CLS / thu ngân',
      });
      navigate('/hang-doi');
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const finish = async (): Promise<void> => {
    if (!encounter?.id || !site) return;
    try {
      const blockers = await getEncounterFinishBlockers(medplum, encounter.id, site);
      if (blockers.length) {
        showNotification({
          color: 'orange',
          title: 'Chưa khóa được hồ sơ (R5)',
          message: blockers.map((b) => b.message).join(' · ') + ' — dùng “Cho BN đi CLS/thu ngân” nếu còn việc',
        });
        return;
      }
      await finishEncounter(medplum, encounter, site);
      showNotification({ color: 'teal', message: 'Kết thúc đợt khám · đã khóa Encounter' });
      navigate('/hang-doi');
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const cancelOrder = async (sr: ServiceRequest): Promise<void> => {
    if (!site) return;
    try {
      await revokeServiceOrder(medplum, sr, site);
      showNotification({ color: 'teal', message: 'Đã hủy chỉ định' });
      void reloadOrders();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!encounter) {
    return <Text>Đang tải Encounter…</Text>;
  }

  if (isKskEncounter(encounter) && site?.organizationId) {
    return (
      <KskExamForm
        encounter={encounter}
        site={site}
        onEncounterUpdate={setEncounter}
      />
    );
  }

  return (
    <Stack gap="md" maw={800}>
      <div>
        <Title order={2}>Khám chữa bệnh</Title>
        <Text c="dimmed" size="sm">
          {encounter.subject?.display || encounter.subject?.reference} · Encounter/{encounter.id} ·{' '}
          {site?.organizationRef.display}
        </Text>
      </div>

      <VitalsFields value={vitalsForm} onChange={setVitalsForm} />

      <Group grow>
        <TextInput
          label="Mã ICD-10"
          placeholder="J06.9"
          value={icdCode}
          onChange={(e) => setIcdCode(e.currentTarget.value)}
        />
        <TextInput
          label="Tên chẩn đoán"
          placeholder="Viêm đường hô hấp trên cấp"
          value={icdDisplay}
          onChange={(e) => setIcdDisplay(e.currentTarget.value)}
        />
      </Group>
      <Textarea
        label="Diễn biến / ghi chú"
        minRows={3}
        value={note}
        onChange={(e) => setNote(e.currentTarget.value)}
      />

      <Group>
        <Button loading={saving} onClick={() => void save()}>
          Lưu hồ sơ
        </Button>
        <Button variant="light" onClick={() => void sendToAncillary()}>
          Cho BN đi CLS / thu ngân
        </Button>
        <Button variant="light" color="teal" onClick={() => void finish()}>
          Khóa hồ sơ (R5)
        </Button>
        <Button variant="default" onClick={() => navigate('/hang-doi')}>
          Hàng đợi
        </Button>
      </Group>

      <Divider label="Chỉ định" labelPosition="left" />
      <Group align="flex-end" grow>
        <Select
          label="Loại"
          data={[
            { value: 'xn', label: 'Xét nghiệm' },
            { value: 'cdha', label: 'CĐHA' },
            { value: 'thu-thuat', label: 'Thủ thuật' },
          ]}
          value={orderCat}
          onChange={setOrderCat}
        />
        <Select
          label="Bảng giá DV"
          searchable
          data={priceSelectData(orderCat === 'cdha' ? 'cdha' : orderCat === 'xn' ? 'xn' : undefined)}
          value={orderCode}
          onChange={(v) => {
            if (!v) return;
            setOrderCode(v);
            const hit = priceSelectData().find((p) => p.value === v);
            if (hit) setOrderName(hit.label.split(' — ')[0] || v);
          }}
        />
        <TextInput label="Tên DV" value={orderName} onChange={(e) => setOrderName(e.currentTarget.value)} />
        <Button onClick={() => void addOrder()}>Thêm</Button>
      </Group>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Loại</Table.Th>
            <Table.Th>Dịch vụ</Table.Th>
            <Table.Th>TT</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {orders.map((o) => (
            <Table.Tr key={o.id}>
              <Table.Td>{o.category?.[0]?.text || '—'}</Table.Td>
              <Table.Td>{o.code?.text || o.code?.coding?.[0]?.display}</Table.Td>
              <Table.Td>
                {o.status}
                {hasWaitingPaymentTag(o) ? ' · chờ thu' : ''}
              </Table.Td>
              <Table.Td>
                {o.status === 'active' && (
                  <Button size="xs" variant="subtle" color="red" onClick={() => void cancelOrder(o)}>
                    Hủy
                  </Button>
                )}
              </Table.Td>
            </Table.Tr>
          ))}
          {orders.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed" size="sm">
                  Chưa có chỉ định
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Divider label="Toa thuốc" labelPosition="left" />
      <Group align="flex-end" grow>
        <TextInput
          label="Thuốc"
          placeholder="Paracetamol 500mg"
          value={medName}
          onChange={(e) => setMedName(e.currentTarget.value)}
        />
        <TextInput label="Cách dùng" value={medDose} onChange={(e) => setMedDose(e.currentTarget.value)} />
        <TextInput label="SL" w={80} value={medQty} onChange={(e) => setMedQty(e.currentTarget.value)} />
        <Button onClick={() => void addMed()}>Thêm</Button>
      </Group>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Thuốc</Table.Th>
            <Table.Th>Cách dùng</Table.Th>
            <Table.Th>SL</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {meds.map((m) => (
            <Table.Tr key={m.id}>
              <Table.Td>
                {m.medicationCodeableConcept?.text}
                {hasWaitingPaymentTag(m) ? ' · chờ thu' : ''}
              </Table.Td>
              <Table.Td>{m.dosageInstruction?.[0]?.text}</Table.Td>
              <Table.Td>{m.dispenseRequest?.quantity?.value ?? '—'}</Table.Td>
            </Table.Tr>
          ))}
          {meds.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={3}>
                <Text c="dimmed" size="sm">
                  Chưa kê thuốc
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
      {meds.length > 0 && encounterId && (
        <Button
          variant="light"
          loading={saving}
          onClick={async () => {
            if (!site) return;
            setSaving(true);
            try {
              const r = await submitDonThuocQgForEncounter(medplum, site, encounterId);
              showNotification({
                color: r.ok ? 'teal' : 'red',
                title: r.remoteId || 'Đơn thuốc QG',
                message: r.message,
              });
              void reloadOrders();
            } catch (err) {
              showNotification({ color: 'red', message: (err as Error).message });
            } finally {
              setSaving(false);
            }
          }}
        >
          Gửi stub Đơn thuốc quốc gia
        </Button>
      )}
    </Stack>
  );
}
