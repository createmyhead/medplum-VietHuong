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
  listEmails,
  listReferrals,
  listSms,
  recordReferral,
  sendEmailStub,
  sendSmsStub,
  type SmsTemplate,
} from '../lib/cskh';
import { CCCD_SYSTEM } from '../lib/site';

/** WinSoft CSKHListSendSMS / EntryEmail / His_NguoiGioiThieu */
export function CskhPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [sms, setSms] = useState<Communication[]>([]);
  const [emails, setEmails] = useState<Communication[]>([]);
  const [refs, setRefs] = useState<Basic[]>([]);
  const [loading, setLoading] = useState(false);

  const [cccd, setCccd] = useState('');
  const [phone, setPhone] = useState('');
  const [template, setTemplate] = useState<string | null>('nhac-hen');
  const [body, setBody] = useState('');

  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('Thông báo phòng khám');
  const [emailBody, setEmailBody] = useState('');

  const [referrer, setReferrer] = useState('');
  const [amount, setAmount] = useState<number | string>(50000);
  const [refNote, setRefNote] = useState('');

  const reload = useCallback(async () => {
    if (!site?.organizationId) return;
    try {
      const [s, e, r] = await Promise.all([
        listSms(medplum, site),
        listEmails(medplum, site),
        listReferrals(medplum, site),
      ]);
      setSms(s);
      setEmails(e);
      setRefs(r);
    } catch {
      setSms([]);
      setEmails([]);
      setRefs([]);
    }
  }, [medplum, site]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const resolvePatient = async () => {
    if (!cccd.trim()) return undefined;
    return medplum.searchOne('Patient', {
      identifier: `${CCCD_SYSTEM}|${cccd.trim()}`,
    });
  };

  const send = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      const patient = await resolvePatient();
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

  const sendMail = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      const patient = await resolvePatient();
      const c = await sendEmailStub(medplum, {
        site,
        patient: patient || undefined,
        email: emailTo.trim() || undefined,
        subject: emailSubject,
        body: emailBody,
      });
      showNotification({ color: 'teal', message: `Email stub Communication/${c.id}` });
      setEmailBody('');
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
          WinSoft CSKHListSendSMS · EntryEmail · His_NguoiGioiThieu · stub (không nhà mạng/SMTP)
        </Text>
      </div>

      <Alert color="gray">Zalo ZNS sau parity (§6.3). SMS/email lưu Communication completed.</Alert>

      <Title order={4}>Gửi SMS (KH_SendSMS)</Title>
      <Group grow>
        <TextInput
          label="CCCD (tuỳ chọn)"
          value={cccd}
          onChange={(e) => setCccd(e.currentTarget.value)}
        />
        <TextInput label="SĐT" value={phone} onChange={(e) => setPhone(e.currentTarget.value)} />
      </Group>
      <Select
        label="Mẫu (KB_SendSMSContent)"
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
      <Textarea
        label="Nội dung thêm / tuỳ chỉnh"
        value={body}
        onChange={(e) => setBody(e.currentTarget.value)}
      />
      <Button loading={loading} onClick={() => void send()}>
        Gửi SMS stub
      </Button>

      <Table withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Đã gửi</Table.Th>
            <Table.Th>Nội dung</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {sms.slice(0, 10).map((c) => (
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
        Email (EntryEmail / KH_SendMail)
      </Title>
      <Group grow>
        <TextInput
          label="Email nhận"
          value={emailTo}
          onChange={(e) => setEmailTo(e.currentTarget.value)}
        />
        <TextInput
          label="Tiêu đề"
          value={emailSubject}
          onChange={(e) => setEmailSubject(e.currentTarget.value)}
        />
      </Group>
      <Textarea
        label="Nội dung"
        value={emailBody}
        onChange={(e) => setEmailBody(e.currentTarget.value)}
        minRows={3}
      />
      <Button loading={loading} variant="light" onClick={() => void sendMail()}>
        Gửi email stub
      </Button>
      <Table withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Đã gửi</Table.Th>
            <Table.Th>Nội dung</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {emails.slice(0, 8).map((c) => (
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
        Hoa hồng giới thiệu (His_NguoiGioiThieu)
      </Title>
      <Group grow>
        <TextInput
          label="Người GT"
          value={referrer}
          onChange={(e) => setReferrer(e.currentTarget.value)}
        />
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
