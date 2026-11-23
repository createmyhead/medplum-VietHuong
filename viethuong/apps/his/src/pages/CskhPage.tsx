import {
  Alert,
  Button,
  Group,
  NumberInput,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Basic, Communication } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  listReferrals,
  listSms,
  recordReferral,
  sendSmsStub,
  type SmsTemplate,
} from '../lib/cskh';
import { CCCD_SYSTEM } from '../lib/site';

export function CskhPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [sms, setSms] = useState<Communication[]>([]);
  const [refs, setRefs] = useState<Basic[]>([]);
  const [loading, setLoading] = useState(false);

  const [cccd, setCccd] = useState('');
  const [phone, setPhone] = useState('');
  const [template, setTemplate] = useState<string | null>('nhac-hen');
  const [body, setBody] = useState('');

  const [referrer, setReferrer] = useState('');
  const [amount, setAmount] = useState<number | string>(50000);
  const [refNote, setRefNote] = useState('');

  const reload = useCallback(async () => {
    if (!site?.organizationId) return;
    try {
      const [s, r] = await Promise.all([listSms(medplum, site), listReferrals(medplum, site)]);
      setSms(s);
      setRefs(r);
    } catch {
      setSms([]);
      setRefs([]);
    }
  }, [medplum, site]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const send = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      let patient;
      if (cccd.trim()) {
        patient = await medplum.searchOne('Patient', {
          identifier: `${CCCD_SYSTEM}|${cccd.trim()}`,
        });
      }
      const c = await sendSmsStub(medplum, {
        site,
        patient: patient || undefined,
        phone: phone.trim() || undefined,
        template: (template as SmsTemplate) || 'tuy-chinh',
        body: body.trim() || undefined,
      });
      showNotification({ color: 'teal', message: `SMS stub Communication/${c.id}` });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const saveRef = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      await recordReferral(medplum, {
        site,
        referrerName: referrer,
        amount: Number(amount) || 0,
        note: refNote,
      });
      showNotification({ color: 'teal', message: 'Đã ghi hoa hồng stub' });
      setReferrer('');
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap="md" maw={720}>
      <div>
        <Title order={2}>CSKH</Title>
        <Text c="dimmed" size="sm">
          SMS/Zalo stub · hoa hồng người giới thiệu
        </Text>
      </div>

      <Alert color="gray">Chưa gọi nhà mạng / ZNS — lưu Communication completed (stub).</Alert>

      <Title order={4}>Gửi SMS stub</Title>
      <Group grow>
        <TextInput label="CCCD (tuỳ chọn)" value={cccd} onChange={(e) => setCccd(e.currentTarget.value)} />
        <TextInput label="SĐT" value={phone} onChange={(e) => setPhone(e.currentTarget.value)} />
      </Group>
      <Select
        label="Mẫu"
        data={[
          { value: 'nhac-hen', label: 'Nhắc hẹn' },
          { value: 'ket-qua', label: 'Có kết quả' },
          { value: 'sinh-nhat', label: 'Sinh nhật' },
          { value: 'khuyen-mai', label: 'Khuyến mãi' },
          { value: 'tuy-chinh', label: 'Tuỳ chỉnh' },
        ]}
        value={template}
        onChange={setTemplate}
      />
      <Textarea label="Nội dung thêm / tuỳ chỉnh" value={body} onChange={(e) => setBody(e.currentTarget.value)} />
      <Button loading={loading} onClick={() => void send()}>
        Gửi stub
      </Button>

      <Table withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Đã gửi</Table.Th>
            <Table.Th>Nội dung</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {sms.slice(0, 15).map((c) => (
            <Table.Tr key={c.id}>
              <Table.Td>{c.sent?.slice(0, 19)}</Table.Td>
              <Table.Td>
                <Text size="sm" lineClamp={2}>
                  {c.payload?.[0]?.contentString}
                </Text>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      <Title order={4} mt="md">
        Hoa hồng giới thiệu
      </Title>
      <Group grow>
        <TextInput label="Người GT" value={referrer} onChange={(e) => setReferrer(e.currentTarget.value)} />
        <NumberInput label="Số tiền" value={amount} onChange={setAmount} />
      </Group>
      <TextInput label="Ghi chú" value={refNote} onChange={(e) => setRefNote(e.currentTarget.value)} />
      <Button loading={loading} variant="light" onClick={() => void saveRef()}>
        Ghi nhận
      </Button>
      <Table withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Người GT</Table.Th>
            <Table.Th>Tiền</Table.Th>
            <Table.Th>Ngày</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {refs.map((b) => (
            <Table.Tr key={b.id}>
              <Table.Td>{b.author?.display}</Table.Td>
              <Table.Td>
                {b.extension?.find((e) => e.url.includes('referral-amount'))?.valueMoney?.value ?? 0}
              </Table.Td>
              <Table.Td>{b.created}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
