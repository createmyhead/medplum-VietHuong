import {
  Alert,
  Badge,
  Button,
  Group,
  NumberInput,
  Select,
  Stack,
  Table,
  Tabs,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type {
  AdverseEvent,
  CarePlan,
  Contract,
  Immunization,
  Organization,
  Procedure,
} from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { buildAbcVenReport, type AbcVenRow } from '../lib/abc-ven';
import { listAdr, reportAdr } from '../lib/adr';
import { listImmunizations, recordImmunization } from '../lib/immunization';
import {
  createKskContract,
  listKskCompanies,
  listKskContracts,
  upsertKskCompany,
} from '../lib/ksk-company';
import { importKskEmployees, parseKskCsv } from '../lib/ksk-import';
import { createPtttProcedure, listPtttProcedures, type PtttEkipMember } from '../lib/pttt';
import {
  createLieuTrinh,
  listLieuTrinh,
  recordBuoiDieuTri,
  type LieuTrinhLoai,
} from '../lib/vltl';

export function MoRongPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [loading, setLoading] = useState(false);

  const [ptttEnc, setPtttEnc] = useState('');
  const [ptttName, setPtttName] = useState('Thủ thuật nhỏ');
  const [ptttEkip, setPtttEkip] = useState('BS A');
  const [ptttRole, setPtttRole] = useState<string | null>('phau-thuat-vien');
  const [ptttNote, setPtttNote] = useState('');
  const [ptttList, setPtttList] = useState<Procedure[]>([]);

  const [vltlEnc, setVltlEnc] = useState('');
  const [vltlLoai, setVltlLoai] = useState<string | null>('vltl');
  const [vltlTitle, setVltlTitle] = useState('Liệu trình VLTL');
  const [vltlBuoi, setVltlBuoi] = useState<number | string>(5);
  const [vltlHuyet, setVltlHuyet] = useState('');
  const [plans, setPlans] = useState<CarePlan[]>([]);
  const [sessionPlanId, setSessionPlanId] = useState<string | null>(null);
  const [sessionIdx, setSessionIdx] = useState<number | string>(0);
  const [ktv, setKtv] = useState('KTV A');

  const [coName, setCoName] = useState('');
  const [coTax, setCoTax] = useState('');
  const [hdSo, setHdSo] = useState('');
  const [hdGoi, setHdGoi] = useState('Gói cơ bản');
  const [hdGia, setHdGia] = useState<number | string>(5000000);
  const [companies, setCompanies] = useState<Organization[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selCompany, setSelCompany] = useState<string | null>(null);

  const [immPatient, setImmPatient] = useState('');
  const [immVac, setImmVac] = useState('Vaccine cúm');
  const [immLot, setImmLot] = useState('');
  const [immList, setImmList] = useState<Immunization[]>([]);

  const [adrPatient, setAdrPatient] = useState('');
  const [adrDrug, setAdrDrug] = useState('');
  const [adrMoTa, setAdrMoTa] = useState('');
  const [adrList, setAdrList] = useState<AdverseEvent[]>([]);

  const [abcRows, setAbcRows] = useState<AbcVenRow[]>([]);
  const [csvText, setCsvText] = useState(
    'ho_ten,cccd,ngay_sinh,gioi_tinh,ma_nv,sdt\nNguyen Van A,079000001111,1990-01-01,nam,NV01,0901000001'
  );
  const [importHd, setImportHd] = useState('');

  const reload = useCallback(async () => {
    if (!site?.organizationId) return;
    try {
      const [p, c, co, hd, imm, adr] = await Promise.all([
        listPtttProcedures(medplum, site),
        listLieuTrinh(medplum, site),
        listKskCompanies(medplum, site),
        listKskContracts(medplum, site),
        listImmunizations(medplum, site),
        listAdr(medplum, site),
      ]);
      setPtttList(p);
      setPlans(c);
      setCompanies(co);
      setContracts(hd);
      setImmList(imm);
      setAdrList(adr);
      if (!selCompany && co[0]?.id) setSelCompany(co[0].id);
    } catch {
      /* ignore */
    }
  }, [medplum, site, selCompany]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const onPttt = async (): Promise<void> => {
    if (!site || !ptttEnc.trim()) {
      showNotification({ color: 'red', message: 'Nhập Encounter' });
      return;
    }
    setLoading(true);
    try {
      const enc = await medplum.readResource('Encounter', ptttEnc.trim());
      const ekip: PtttEkipMember[] = [
        {
          role: (ptttRole as PtttEkipMember['role']) || 'phau-thuat-vien',
          display: ptttEkip.trim() || 'BS',
        },
      ];
      const proc = await createPtttProcedure(medplum, {
        site,
        encounter: enc,
        tenThuThuat: ptttName,
        started: new Date().toISOString(),
        tuongTrinh: ptttNote || undefined,
        ekip,
      });
      showNotification({ color: 'teal', message: `Procedure/${proc.id}` });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onLieuTrinh = async (): Promise<void> => {
    if (!site || !vltlEnc.trim()) {
      showNotification({ color: 'red', message: 'Nhập Encounter' });
      return;
    }
    setLoading(true);
    try {
      const enc = await medplum.readResource('Encounter', vltlEnc.trim());
      const plan = await createLieuTrinh(medplum, {
        site,
        encounter: enc,
        loai: (vltlLoai as LieuTrinhLoai) || 'vltl',
        title: vltlTitle,
        soBuoi: Number(vltlBuoi) || 1,
        huyet: vltlHuyet.trim() || undefined,
      });
      showNotification({ color: 'teal', message: `CarePlan/${plan.id}` });
      setSessionPlanId(plan.id || null);
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onBuoi = async (): Promise<void> => {
    if (!site || !sessionPlanId) {
      showNotification({ color: 'red', message: 'Chọn liệu trình' });
      return;
    }
    setLoading(true);
    try {
      const plan = await medplum.readResource('CarePlan', sessionPlanId);
      const proc = await recordBuoiDieuTri(medplum, {
        site,
        carePlan: plan,
        buoiIndex: Number(sessionIdx) || 0,
        ktvDisplay: ktv.trim() || 'KTV',
        vung: vltlHuyet.trim() || undefined,
      });
      showNotification({ color: 'teal', message: `Đã ghi buổi · Procedure/${proc.id}` });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onCompany = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      const org = await upsertKskCompany(medplum, site, {
        name: coName,
        taxCode: coTax.trim() || undefined,
      });
      showNotification({ color: 'teal', message: `Công ty Organization/${org.id}` });
      setSelCompany(org.id || null);
      setCoName('');
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onContract = async (): Promise<void> => {
    if (!site || !selCompany) {
      showNotification({ color: 'red', message: 'Chọn công ty' });
      return;
    }
    setLoading(true);
    try {
      const company = await medplum.readResource('Organization', selCompany);
      const c = await createKskContract(medplum, site, {
        company,
        soHopDong: hdSo,
        goi: hdGoi,
        giaTri: Number(hdGia) || undefined,
        start: new Date().toISOString().slice(0, 10),
      });
      showNotification({ color: 'teal', message: `Contract/${c.id}` });
      setHdSo('');
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onImm = async (): Promise<void> => {
    if (!site || !immPatient.trim()) {
      showNotification({ color: 'red', message: 'Nhập Patient id' });
      return;
    }
    setLoading(true);
    try {
      const patient = await medplum.readResource('Patient', immPatient.trim());
      const imm = await recordImmunization(medplum, {
        site,
        patient,
        vaccineName: immVac,
        lotNumber: immLot.trim() || undefined,
        siteBody: 'Cánh tay trái',
        performer: 'ĐD tiêm',
      });
      showNotification({ color: 'teal', message: `Immunization/${imm.id}` });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onAdr = async (): Promise<void> => {
    if (!site || !adrPatient.trim()) {
      showNotification({ color: 'red', message: 'Nhập Patient id' });
      return;
    }
    setLoading(true);
    try {
      const patient = await medplum.readResource('Patient', adrPatient.trim());
      const ae = await reportAdr(medplum, {
        site,
        patient,
        suspected: adrDrug,
        moTa: adrMoTa,
      });
      showNotification({ color: 'teal', message: `AdverseEvent/${ae.id}` });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onAbc = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      const r = await buildAbcVenReport(medplum, site);
      setAbcRows(r.rows);
      showNotification({
        color: 'teal',
        message: `A:${r.byAbc.A} B:${r.byAbc.B} C:${r.byAbc.C} · V:${r.byVen.V} E:${r.byVen.E} N:${r.byVen.N}`,
      });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onImport = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      const rows = parseKskCsv(csvText);
      const company = companies.find((c) => c.id === selCompany);
      const r = await importKskEmployees(medplum, site, {
        rows,
        soHopDong: importHd.trim() || undefined,
        companyName: company?.name,
      });
      showNotification({
        color: 'teal',
        message: `Import: ${r.created} tạo mới · ${r.reused} đã có`,
      });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap="md">
      <div>
        <Title order={2}>Mở rộng lâm sàng</Title>
        <Text c="dimmed" size="sm">
          GĐ6 — PTTT · VLTL/YHCT · KSK · tiêm · ADR · ABC/VEN · import đoàn
        </Text>
      </div>

      <Alert color="gray">
        Lịch hẹn / CSKH / Portal → menu riêng. Báo cáo kho + migrate iHIS → GĐ7.
      </Alert>

      <Tabs defaultValue="pttt">
        <Tabs.List>
          <Tabs.Tab value="pttt">PTTT</Tabs.Tab>
          <Tabs.Tab value="vltl">VLTL / YHCT</Tabs.Tab>
          <Tabs.Tab value="ksk">KSK công ty</Tabs.Tab>
          <Tabs.Tab value="import">Import đoàn</Tabs.Tab>
          <Tabs.Tab value="tiem">Tiêm chủng</Tabs.Tab>
          <Tabs.Tab value="adr">ADR</Tabs.Tab>
          <Tabs.Tab value="abc">ABC / VEN</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="pttt" pt="md">
          <Stack gap="sm" maw={520}>
            <TextInput label="Encounter id" value={ptttEnc} onChange={(e) => setPtttEnc(e.currentTarget.value)} />
            <TextInput label="Tên PTTT / thủ thuật" value={ptttName} onChange={(e) => setPtttName(e.currentTarget.value)} />
            <Group grow>
              <TextInput label="Ekip (tên)" value={ptttEkip} onChange={(e) => setPtttEkip(e.currentTarget.value)} />
              <Select
                label="Vai trò"
                data={[
                  { value: 'phau-thuat-vien', label: 'Phẫu thuật viên' },
                  { value: 'phu', label: 'Phụ' },
                  { value: 'gay-me', label: 'Gây mê' },
                  { value: 'dung-cu', label: 'Dụng cụ' },
                ]}
                value={ptttRole}
                onChange={setPtttRole}
              />
            </Group>
            <Textarea label="Tường trình" value={ptttNote} onChange={(e) => setPtttNote(e.currentTarget.value)} />
            <Button loading={loading} onClick={() => void onPttt()}>
              Ghi nhận PTTT
            </Button>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Thủ thuật</Table.Th>
                  <Table.Th>Ekip</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {ptttList.slice(0, 10).map((p) => (
                  <Table.Tr key={p.id}>
                    <Table.Td>{p.code?.text}</Table.Td>
                    <Table.Td>{p.performer?.map((x) => x.actor?.display).join(', ')}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="vltl" pt="md">
          <Stack gap="sm" maw={520}>
            <TextInput label="Encounter id" value={vltlEnc} onChange={(e) => setVltlEnc(e.currentTarget.value)} />
            <Group grow>
              <Select
                label="Loại"
                data={[
                  { value: 'vltl', label: 'VLTL/PHCN' },
                  { value: 'yhct', label: 'YHCT' },
                ]}
                value={vltlLoai}
                onChange={setVltlLoai}
              />
              <NumberInput label="Số buổi" value={vltlBuoi} onChange={setVltlBuoi} min={1} />
            </Group>
            <TextInput label="Tên liệu trình" value={vltlTitle} onChange={(e) => setVltlTitle(e.currentTarget.value)} />
            <TextInput
              label="Huyệt / vùng (YHCT)"
              value={vltlHuyet}
              onChange={(e) => setVltlHuyet(e.currentTarget.value)}
            />
            <Button loading={loading} onClick={() => void onLieuTrinh()}>
              Tạo CarePlan
            </Button>
            <Select
              label="Ghi buổi trên liệu trình"
              data={plans.map((p) => ({
                value: p.id as string,
                label: `${p.title} (${p.status})`,
              }))}
              value={sessionPlanId}
              onChange={setSessionPlanId}
            />
            <Group grow>
              <NumberInput label="Buổi # (0-based)" value={sessionIdx} onChange={setSessionIdx} min={0} />
              <TextInput label="KTV" value={ktv} onChange={(e) => setKtv(e.currentTarget.value)} />
            </Group>
            <Button loading={loading} variant="light" onClick={() => void onBuoi()}>
              Ghi buổi điều trị
            </Button>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="ksk" pt="md">
          <Stack gap="sm" maw={520}>
            <Group grow align="flex-end">
              <TextInput label="Tên công ty" value={coName} onChange={(e) => setCoName(e.currentTarget.value)} />
              <TextInput label="MST" value={coTax} onChange={(e) => setCoTax(e.currentTarget.value)} />
              <Button loading={loading} onClick={() => void onCompany()}>
                Lưu công ty
              </Button>
            </Group>
            <Select
              label="Công ty HĐ"
              data={companies.map((c) => ({ value: c.id as string, label: c.name || c.id || '' }))}
              value={selCompany}
              onChange={setSelCompany}
            />
            <Group grow>
              <TextInput label="Số HĐ" value={hdSo} onChange={(e) => setHdSo(e.currentTarget.value)} />
              <TextInput label="Gói" value={hdGoi} onChange={(e) => setHdGoi(e.currentTarget.value)} />
              <NumberInput label="Giá trị" value={hdGia} onChange={setHdGia} />
            </Group>
            <Button loading={loading} onClick={() => void onContract()}>
              Tạo hợp đồng
            </Button>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Hợp đồng</Table.Th>
                  <Table.Th>Công ty</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {contracts.slice(0, 15).map((c) => (
                  <Table.Tr key={c.id}>
                    <Table.Td>{c.title || c.identifier?.[0]?.value}</Table.Td>
                    <Table.Td>{c.subject?.[0]?.display}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="tiem" pt="md">
          <Stack gap="sm" maw={480}>
            <TextInput
              label="Patient id"
              value={immPatient}
              onChange={(e) => setImmPatient(e.currentTarget.value)}
            />
            <TextInput label="Vaccine" value={immVac} onChange={(e) => setImmVac(e.currentTarget.value)} />
            <TextInput label="Số lô" value={immLot} onChange={(e) => setImmLot(e.currentTarget.value)} />
            <Button loading={loading} onClick={() => void onImm()}>
              Ghi nhận mũi tiêm
            </Button>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Vaccine</Table.Th>
                  <Table.Th>Lô</Table.Th>
                  <Table.Th>BN</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {immList.slice(0, 10).map((i) => (
                  <Table.Tr key={i.id}>
                    <Table.Td>{i.vaccineCode?.text}</Table.Td>
                    <Table.Td>{i.lotNumber || '—'}</Table.Td>
                    <Table.Td>{i.patient?.display || i.patient?.reference}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="adr" pt="md">
          <Stack gap="sm" maw={480}>
            <TextInput
              label="Patient id"
              value={adrPatient}
              onChange={(e) => setAdrPatient(e.currentTarget.value)}
            />
            <TextInput
              label="Thuốc / vaccine nghi ngờ"
              value={adrDrug}
              onChange={(e) => setAdrDrug(e.currentTarget.value)}
            />
            <Textarea label="Mô tả phản ứng" value={adrMoTa} onChange={(e) => setAdrMoTa(e.currentTarget.value)} />
            <Button loading={loading} onClick={() => void onAdr()}>
              Báo cáo ADR stub
            </Button>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Sự kiện</Table.Th>
                  <Table.Th>Nghi ngờ</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {adrList.slice(0, 10).map((a) => (
                  <Table.Tr key={a.id}>
                    <Table.Td>{a.event?.text}</Table.Td>
                    <Table.Td>{a.suspectEntity?.[0]?.instance?.display}</Table.Td>
                    <Table.Td>
                      <Badge size="sm">{a.seriousness?.text || '—'}</Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="import" pt="md">
          <Stack gap="sm" maw={640}>
            <Text size="sm" c="dimmed">
              CSV: ho_ten,cccd,ngay_sinh,gioi_tinh,ma_nv,sdt — tạo Patient hàng loạt (không Encounter)
            </Text>
            <Select
              label="Công ty (tuỳ chọn)"
              data={companies.map((c) => ({ value: c.id as string, label: c.name || '' }))}
              value={selCompany}
              onChange={setSelCompany}
              clearable
            />
            <TextInput
              label="Số HĐ gắn mã NV"
              value={importHd}
              onChange={(e) => setImportHd(e.currentTarget.value)}
            />
            <Textarea
              label="CSV"
              minRows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.currentTarget.value)}
            />
            <Button loading={loading} onClick={() => void onImport()}>
              Import đoàn KSK
            </Button>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="abc" pt="md">
          <Stack gap="sm">
            <Button loading={loading} onClick={() => void onAbc()}>
              Tổng hợp ABC/VEN từ toa
            </Button>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Thuốc</Table.Th>
                  <Table.Th>SL</Table.Th>
                  <Table.Th>ABC</Table.Th>
                  <Table.Th>VEN</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {abcRows.slice(0, 30).map((r) => (
                  <Table.Tr key={r.name}>
                    <Table.Td>{r.name}</Table.Td>
                    <Table.Td>{r.qty}</Table.Td>
                    <Table.Td>
                      <Badge size="sm">{r.abc}</Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge size="sm" color={r.ven === 'V' ? 'red' : r.ven === 'E' ? 'teal' : 'gray'}>
                        {r.ven}
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
