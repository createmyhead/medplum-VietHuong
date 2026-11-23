import {
  Alert,
  Button,
  Group,
  Select,
  Stack,
  Tabs,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  PatientIntakeFields,
  type PatientIntakeValues,
} from '../components/PatientIntakeFields';
import {
  emptyVitalsForm,
  hasAnyVital,
  VitalsFields,
  vitalsFromForm,
  type VitalsFormValues,
} from '../components/VitalsFields';
import { useActiveSite } from '../hooks/useActiveSite';
import { useSiteLocations } from '../hooks/useSiteLocations';
import { examServiceSelectData } from '../lib/exam-services';
import {
  KSK_BIEU_MAU,
  KSK_HINH_THUC,
  suggestBieuMau,
  type KskBieuMau,
  type KskHinhThuc,
} from '../lib/ksk';
import { clinicRoomsOnly, locationSelectLabel } from '../lib/locations';
import { listSiteDoctors } from '../lib/practitioners';
import { receivePatient } from '../lib/reception';
import { receiveKskPatient } from '../lib/reception-ksk';

const emptyPatient = (): PatientIntakeValues => ({
  selectedId: undefined,
  fullName: '',
  cccd: '',
  birthDate: '',
  gender: 'unknown',
  phone: '',
});

export function ReceptionPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site, loading: siteLoading } = useActiveSite();
  const { locations, locationId, setLocationId, ready: locationReady } = useSiteLocations(site);

  const clinicOptions = useMemo(() => clinicRoomsOnly(locations), [locations]);

  const [tab, setTab] = useState<string | null>('kcb');
  const [patient, setPatient] = useState<PatientIntakeValues>(emptyPatient);
  const [vitalsForm, setVitalsForm] = useState<VitalsFormValues>(emptyVitalsForm);
  const [saving, setSaving] = useState(false);
  const [lastMsg, setLastMsg] = useState<string>();

  // WinSoft: phòng · bác sĩ · dịch vụ
  const [practitionerId, setPractitionerId] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<{ value: string; label: string }[]>([]);
  const [examServiceCode, setExamServiceCode] = useState<string | null>('cong-kham');

  // KCB
  const [doiTuong, setDoiTuong] = useState<string | null>('2');
  const [maThe, setMaThe] = useState('');
  const [maDkbd, setMaDkbd] = useState('');
  const [theTu, setTheTu] = useState('');
  const [theDen, setTheDen] = useState('');

  // KSK
  const [hinhThuc, setHinhThuc] = useState<string | null>('dinh-ky');
  const [bieuMau, setBieuMau] = useState<string | null>('03');
  const [lyDoKsk, setLyDoKsk] = useState('');
  const [ngheNghiep, setNgheNghiep] = useState('');
  const [noiLamViec, setNoiLamViec] = useState('');
  const [tenCongTy, setTenCongTy] = useState('');
  const [soHopDong, setSoHopDong] = useState('');
  const [maNvCty, setMaNvCty] = useState('');
  const [nguonChiTra, setNguonChiTra] = useState<string | null>('cong-ty');

  useEffect(() => {
    setBieuMau(suggestBieuMau(patient.birthDate || undefined));
  }, [patient.birthDate]);

  useEffect(() => {
    if (!site?.organizationId) {
      setDoctors([]);
      setPractitionerId(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await listSiteDoctors(medplum, site, locationId);
        if (cancelled) return;
        setDoctors(list.map((d) => ({ value: d.id, label: d.label })));
        setPractitionerId((prev) => {
          if (prev && list.some((d) => d.id === prev)) return prev;
          return list[0]?.id || null;
        });
      } catch {
        if (!cancelled) {
          setDoctors([]);
          setPractitionerId(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site, locationId]);

  const roomSelect = (
    <Select
      label="Phòng khám"
      description="WinSoft: chọn phòng trước khi cấp STT"
      data={clinicOptions.map((loc) => ({
        value: loc.id as string,
        label: locationSelectLabel(loc, site),
      }))}
      value={locationId}
      onChange={setLocationId}
      required
      searchable
      nothingFoundMessage="Chưa có phòng — chạy seed:orgs"
    />
  );

  const doctorSelect = (
    <Select
      label="Bác sĩ"
      description={doctors.length ? undefined : 'Chưa có PractitionerRole bac-si — chạy seed:demo-users'}
      data={doctors}
      value={practitionerId}
      onChange={setPractitionerId}
      searchable
      clearable
      nothingFoundMessage="Không có bác sĩ gắn phòng/cơ sở"
    />
  );

  const saveKcb = async (): Promise<void> => {
    if (!site || !patient.fullName.trim() || !doiTuong) {
      showNotification({ color: 'red', message: 'Nhập họ tên và đối tượng' });
      return;
    }
    if (!locationReady) {
      showNotification({ color: 'yellow', message: 'Đang tải danh mục phòng…' });
      return;
    }
    if (!locationId) {
      showNotification({
        color: 'red',
        message: 'Chọn phòng khám — hoặc chạy npm run seed:orgs',
      });
      return;
    }
    if (!examServiceCode) {
      showNotification({ color: 'red', message: 'Chọn dịch vụ khám' });
      return;
    }
    setSaving(true);
    try {
      const doctorLabel = doctors.find((d) => d.value === practitionerId)?.label;
      const result = await receivePatient(medplum, {
        site,
        fullName: patient.fullName,
        cccd: patient.cccd.trim() || undefined,
        birthDate: patient.birthDate || undefined,
        gender: (patient.gender as 'male' | 'female' | 'other' | 'unknown') || 'unknown',
        phone: patient.phone.trim() || undefined,
        doiTuong: doiTuong as '1' | '2' | '3',
        locationId,
        practitionerId: practitionerId || undefined,
        practitionerDisplay: doctorLabel,
        examServiceCode,
        chiefComplaint: vitalsForm.chiefComplaint.trim() || undefined,
        vitals: hasAnyVital(vitalsForm) ? vitalsFromForm(vitalsForm) : undefined,
        patientId: patient.selectedId,
        bhyt:
          doiTuong === '1'
            ? {
                maThe: maThe.trim(),
                maDkbd: maDkbd.trim() || site.cskcbCode,
                validFrom: theTu || undefined,
                validTo: theDen || undefined,
              }
            : undefined,
      });
      const roomName = clinicOptions.find((l) => l.id === locationId)?.name || locationId;
      const maLk = result.encounter.identifier?.find(
        (i) => i.system === 'https://viethuong.vn/fhir/sid/xml130-malik'
      )?.value;
      setLastMsg(
        `KCB · STT ${result.stt} · ${roomName}` +
          (doctorLabel ? ` · BS ${doctorLabel}` : '') +
          (result.thongTuyen ? ` · ${result.thongTuyen.message}` : '') +
          (maLk ? ` · check-in MA_LK ${maLk}` : '')
      );
      showNotification({
        color: 'teal',
        title: `STT ${result.stt}`,
        message: `Đã tiếp đón → ${roomName}`,
      });
      setPatient(emptyPatient());
      setVitalsForm(emptyVitalsForm());
      setMaThe('');
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const saveKsk = async (): Promise<void> => {
    if (!site || !patient.fullName.trim() || !hinhThuc || !bieuMau) {
      showNotification({
        color: 'red',
        message: 'Nhập họ tên, chọn hình thức KSK và biểu mẫu',
      });
      return;
    }
    if (!locationReady) {
      showNotification({ color: 'yellow', message: 'Đang tải danh mục phòng…' });
      return;
    }
    if (!locationId) {
      showNotification({
        color: 'red',
        message: 'Chọn phòng khám — hoặc chạy npm run seed:orgs',
      });
      return;
    }
    setSaving(true);
    try {
      const result = await receiveKskPatient(medplum, {
        site,
        fullName: patient.fullName,
        cccd: patient.cccd.trim() || undefined,
        birthDate: patient.birthDate || undefined,
        gender: (patient.gender as 'male' | 'female' | 'other' | 'unknown') || 'unknown',
        phone: patient.phone.trim() || undefined,
        locationId,
        patientId: patient.selectedId,
        hinhThuc: hinhThuc as KskHinhThuc,
        bieuMau: bieuMau as KskBieuMau,
        lyDoKsk: lyDoKsk.trim() || undefined,
        chiefComplaint: vitalsForm.chiefComplaint.trim() || lyDoKsk.trim() || undefined,
        vitals: hasAnyVital(vitalsForm) ? vitalsFromForm(vitalsForm) : undefined,
        ngheNghiep: ngheNghiep.trim() || undefined,
        noiLamViec: noiLamViec.trim() || undefined,
        tenCongTy: tenCongTy.trim() || undefined,
        soHopDong: soHopDong.trim() || undefined,
        maNhanVienCty: maNvCty.trim() || undefined,
        nguonChiTra: nguonChiTra || undefined,
      });
      const roomName = clinicOptions.find((l) => l.id === locationId)?.name || locationId;
      setLastMsg(`KSK · STT ${result.stt} · mẫu ${bieuMau} · ${roomName}`);
      showNotification({
        color: 'teal',
        title: `STT ${result.stt}`,
        message: 'Đã tiếp đón khám sức khỏe',
      });
      setPatient(emptyPatient());
      setVitalsForm(emptyVitalsForm());
      setLyDoKsk('');
      setMaNvCty('');
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  if (siteLoading) {
    return <Text>Đang tải cơ sở…</Text>;
  }

  if (!site?.organizationId) {
    return (
      <Alert color="orange" title="Chưa có cơ sở">
        Đăng nhập user gắn cơ sở, hoặc QT hệ thống chọn cơ sở trên trang chủ.
      </Alert>
    );
  }

  return (
    <Stack gap="md" maw={800}>
      <div>
        <Title order={2}>Tiếp đón</Title>
        <Text c="dimmed" size="sm">
          {site.organizationRef.display || site.site?.name} · CSKCB {site.cskcbCode || '—'} · theo
          WinSoft (phòng / bác sĩ / dịch vụ)
        </Text>
      </div>

      {lastMsg && (
        <Alert color="teal" title="Đã tiếp đón">
          {lastMsg}
          <Button variant="light" size="xs" ml="sm" onClick={() => navigate('/hang-doi')}>
            Hàng đợi
          </Button>
        </Alert>
      )}

      <Tabs value={tab} onChange={setTab}>
        <Tabs.List>
          <Tabs.Tab value="kcb">1. Khám chữa bệnh</Tabs.Tab>
          <Tabs.Tab value="ksk">2. Khám sức khỏe (KSK)</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="kcb" pt="md">
          <Stack gap="md">
            <PatientIntakeFields value={patient} onChange={setPatient} />

            <Group grow align="flex-start">
              {roomSelect}
              {doctorSelect}
            </Group>

            <Group grow align="flex-start">
              <Select
                label="Đối tượng"
                data={[
                  { value: '1', label: 'BHYT' },
                  { value: '2', label: 'Dịch vụ' },
                  { value: '3', label: 'Miễn phí' },
                ]}
                value={doiTuong}
                onChange={setDoiTuong}
                required
              />
              <Select
                label="Dịch vụ khám"
                data={examServiceSelectData()}
                value={examServiceCode}
                onChange={setExamServiceCode}
                required
                searchable
              />
            </Group>

            {doiTuong === '1' && (
              <Stack gap="sm">
                <Text fw={600} size="sm">
                  Thẻ BHYT
                </Text>
                <Group grow>
                  <TextInput
                    label="Mã thẻ"
                    required
                    value={maThe}
                    onChange={(e) => setMaThe(e.currentTarget.value)}
                  />
                  <TextInput
                    label="Mã ĐKBĐ"
                    value={maDkbd}
                    onChange={(e) => setMaDkbd(e.currentTarget.value)}
                    placeholder={site.cskcbCode || ''}
                  />
                </Group>
                <Group grow>
                  <TextInput
                    label="Hiệu lực từ"
                    type="date"
                    value={theTu}
                    onChange={(e) => setTheTu(e.currentTarget.value)}
                  />
                  <TextInput
                    label="Đến"
                    type="date"
                    value={theDen}
                    onChange={(e) => setTheDen(e.currentTarget.value)}
                  />
                </Group>
                <Text size="xs" c="dimmed">
                  Thông tuyến hiện là stub (chưa gọi cổng BHXH).
                </Text>
              </Stack>
            )}

            <VitalsFields value={vitalsForm} onChange={setVitalsForm} />

            <Group>
              <Button
                loading={saving}
                onClick={() => void saveKcb()}
                onKeyDown={(e) => {
                  if (e.key === 'F5') {
                    e.preventDefault();
                    void saveKcb();
                  }
                }}
              >
                Lưu tiếp đón KCB (F5)
              </Button>
              <Button variant="default" onClick={() => navigate('/hang-doi')}>
                Hàng đợi
              </Button>
            </Group>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="ksk" pt="md">
          <Stack gap="md">
            <Alert color="gray">
              KSK bổ sung sau luồng KCB WinSoft. Hình thức (Điều 83) + biểu mẫu TT 25/2026.
            </Alert>

            <PatientIntakeFields value={patient} onChange={setPatient} />
            {roomSelect}

            <Group grow>
              <Select
                label="Hình thức khám sức khỏe"
                description="Điều 83 Luật khám bệnh, chữa bệnh 2023"
                data={KSK_HINH_THUC.map((h) => ({ value: h.value, label: h.label }))}
                value={hinhThuc}
                onChange={setHinhThuc}
                required
                searchable
              />
              <Select
                label="Biểu mẫu giấy KSK"
                description="TT 25/2026/TT-BYT — Phụ lục XXIV"
                data={KSK_BIEU_MAU.map((b) => ({
                  value: b.value,
                  label: b.bytGateCode
                    ? `${b.label} (cổng BYT mã ${b.bytGateCode})`
                    : b.label,
                }))}
                value={bieuMau}
                onChange={setBieuMau}
                required
              />
            </Group>

            <TextInput
              label="Lý do khám sức khỏe"
              placeholder="Tuyển dụng / định kỳ năm… / theo yêu cầu…"
              value={lyDoKsk}
              onChange={(e) => setLyDoKsk(e.currentTarget.value)}
            />

            <VitalsFields
              value={vitalsForm}
              onChange={setVitalsForm}
              hideChiefComplaint
            />

            <Group grow>
              <TextInput
                label="Nghề nghiệp"
                value={ngheNghiep}
                onChange={(e) => setNgheNghiep(e.currentTarget.value)}
              />
              <TextInput
                label="Nơi làm việc / học tập"
                value={noiLamViec}
                onChange={(e) => setNoiLamViec(e.currentTarget.value)}
              />
            </Group>

            <Group grow>
              <TextInput
                label="Công ty / đơn vị (nếu KSK hợp đồng)"
                value={tenCongTy}
                onChange={(e) => setTenCongTy(e.currentTarget.value)}
              />
              <TextInput
                label="Số hợp đồng KSK"
                value={soHopDong}
                onChange={(e) => setSoHopDong(e.currentTarget.value)}
              />
            </Group>
            <Group grow>
              <TextInput
                label="Mã NV tại công ty"
                value={maNvCty}
                onChange={(e) => setMaNvCty(e.currentTarget.value)}
              />
              <Select
                label="Nguồn chi trả"
                data={[
                  { value: 'cong-ty', label: 'Công ty / hợp đồng' },
                  { value: 'ca-nhan', label: 'Cá nhân tự trả' },
                  { value: 'khac', label: 'Khác' },
                ]}
                value={nguonChiTra}
                onChange={setNguonChiTra}
              />
            </Group>

            <Group>
              <Button loading={saving} onClick={() => void saveKsk()}>
                Lưu tiếp đón KSK
              </Button>
              <Button variant="default" onClick={() => navigate('/hang-doi')}>
                Hàng đợi
              </Button>
            </Group>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
