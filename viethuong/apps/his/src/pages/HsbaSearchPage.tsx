import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Group,
  SegmentedControl,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Coverage, DocumentReference, Encounter, Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { BHYT_CARD_SYSTEM } from '../lib/bhyt';
import { traTheBhyt } from '../lib/bhyt-lookup';
import { mergePatients } from '../lib/hsba-merge';
import { cancelEncounterReg, reopenEncounter, tomTatHssk } from '../lib/hsba-ops';
import {
  legacyPatientReceives,
  legacyPatientsSearch,
  type LegacyPatientRow,
  type LegacyQueueRow,
} from '../lib/legacy-api';
import { getLegacyConnForRequest } from '../lib/legacy-session';
import { CCCD_SYSTEM } from '../lib/site';

/**
 * WinSoft His_HSBA_TraCuu · His_GopMaHSBA · His_TraTheBHYT_CMND
 */
export function HsbaSearchPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [q, setQ] = useState('');
  const [source, setSource] = useState<'winsoft' | 'his'>('winsoft');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [legacyPatients, setLegacyPatients] = useState<LegacyPatientRow[]>([]);
  const [legacyReceives, setLegacyReceives] = useState<LegacyQueueRow[]>([]);
  const [selectedLegacy, setSelectedLegacy] = useState<LegacyPatientRow | null>(null);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [busy, setBusy] = useState(false);
  const [pickKeep, setPickKeep] = useState<string | null>(null);
  const [pickAbsorb, setPickAbsorb] = useState<string | null>(null);

  const [traQ, setTraQ] = useState('');
  const [traPatient, setTraPatient] = useState<Patient>();
  const [traCoverages, setTraCoverages] = useState<Coverage[]>([]);
  const [unpaidClosed, setUnpaidClosed] = useState<
    { encounterId: string; subject?: string; start?: string }[]
  >([]);
  const [phongLuu, setPhongLuu] = useState<Encounter[]>([]);
  const [files, setFiles] = useState<DocumentReference[]>([]);
  const [hssk, setHssk] = useState<{
    encounters: number;
    conditions: { code: string; display: string; date?: string }[];
    patientName: string;
  }>();

  const search = async (): Promise<void> => {
    const term = q.trim();
    if (!term) {
      showNotification({ color: 'orange', message: 'Nhập tên / CCCD / SĐT' });
      return;
    }
    setBusy(true);
    setSelected(null);
    setSelectedLegacy(null);
    setEncounters([]);
    setLegacyReceives([]);
    setPatients([]);
    setLegacyPatients([]);
    try {
      if (source === 'winsoft') {
        const conn = getLegacyConnForRequest(site?.cskcbCode);
        const result = await legacyPatientsSearch({
          ...conn,
          cskcbCode: site?.cskcbCode,
          q: term,
        });
        if (!result.ok) {
          showNotification({ color: 'red', message: result.error || 'Tra cứu WinSoft thất bại' });
          return;
        }
        setLegacyPatients(result.rows || []);
        if ((result.rows || []).length === 1) {
          await loadLegacyReceives(result.rows![0]);
        }
        if (!(result.rows || []).length) {
          showNotification({ color: 'yellow', message: 'Không thấy BN trên WinSoft' });
        }
        return;
      }
      let list: Patient[] = [];
      if (/^\d{9,12}$/.test(term)) {
        list = await medplum.searchResources('Patient', {
          identifier: `${CCCD_SYSTEM}|${term}`,
          _count: 20,
        });
      } else if (/^\d{9,11}$/.test(term)) {
        list = await medplum.searchResources('Patient', { telecom: term, _count: 20 });
      } else {
        list = await medplum.searchResources('Patient', { name: term, _count: 20 });
      }
      setPatients(list);
      if (list.length === 1) await loadEncounters(list[0]);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const loadLegacyReceives = async (p: LegacyPatientRow): Promise<void> => {
    if (!p.patientCode) return;
    setSelectedLegacy(p);
    try {
      const conn = getLegacyConnForRequest(site?.cskcbCode);
      const result = await legacyPatientReceives({
        ...conn,
        cskcbCode: site?.cskcbCode,
        patientCode: p.patientCode,
      });
      if (!result.ok) {
        showNotification({ color: 'red', message: result.error || 'Không tải lịch sử tiếp nhận' });
        return;
      }
      setLegacyReceives(result.rows || []);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const loadEncounters = async (p: Patient): Promise<void> => {
    if (!p.id || !site?.organizationId) return;
    setSelected(p);
    try {
      const [list, docs] = await Promise.all([
        medplum.searchResources('Encounter', {
          subject: `Patient/${p.id}`,
          _compartment: `Organization/${site.organizationId}`,
          _sort: '-date',
          _count: 30,
        }),
        medplum.searchResources('DocumentReference', {
          subject: `Patient/${p.id}`,
          _count: 20,
          _sort: '-date',
        }),
      ]);
      setEncounters(list);
      setFiles(docs);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const onMerge = async (): Promise<void> => {
    if (!site || !pickKeep || !pickAbsorb) {
      showNotification({ color: 'orange', message: 'Chọn BN giữ và BN gộp' });
      return;
    }
    if (!window.confirm('Gộp hồ sơ? Encounter tại CSKCB sẽ chuyển sang BN giữ.')) return;
    setBusy(true);
    try {
      const r = await mergePatients(medplum, site, {
        keepId: pickKeep,
        absorbId: pickAbsorb,
      });
      showNotification({
        color: 'teal',
        title: 'Đã gộp (His_GopMaHSBA)',
        message: `Chuyển ${r.movedEncounters} đợt khám → Patient/${r.keep.id}`,
      });
      setPickKeep(null);
      setPickAbsorb(null);
      void search();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const onTraThe = async (): Promise<void> => {
    setBusy(true);
    try {
      const r = await traTheBhyt(medplum, traQ);
      setTraPatient(r.patient);
      setTraCoverages(r.coverages);
      if (!r.patient && !r.coverages.length) {
        showNotification({ color: 'yellow', message: 'Không tìm thấy thẻ / CCCD' });
      }
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const loadUnpaidClosed = async (): Promise<void> => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const charges = await medplum.searchResources('ChargeItem', {
        status: 'billable',
        _compartment: `Organization/${site.organizationId}`,
        _count: 100,
      });
      const encIds = [
        ...new Set(
          charges
            .map((c) => c.context?.reference?.split('/')[1])
            .filter((id): id is string => !!id)
        ),
      ];
      const rows: { encounterId: string; subject?: string; start?: string }[] = [];
      for (const id of encIds.slice(0, 40)) {
        try {
          const e = await medplum.readResource('Encounter', id);
          if (e.status !== 'finished') continue;
          rows.push({
            encounterId: id,
            subject: e.subject?.display || charges.find((c) => c.context?.reference?.endsWith(id))
              ?.subject?.display,
            start: e.period?.start,
          });
        } catch {
          /* skip */
        }
      }
      setUnpaidClosed(rows);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const loadPhongLuu = async (): Promise<void> => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const list = await medplum.searchResources('Encounter', {
        status: 'onleave',
        _compartment: `Organization/${site.organizationId}`,
        _count: 50,
        _sort: '-date',
      });
      setPhongLuu(list);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const patientLabel = (p: Patient): string =>
    p.name?.[0]?.text ||
    [p.name?.[0]?.given?.join(' '), p.name?.[0]?.family].filter(Boolean).join(' ') ||
    p.id ||
    '';

  if (!site?.organizationId) {
    return <Alert color="orange">Chọn CSKCB trước.</Alert>;
  }

  return (
    <Stack gap="md" maw={960}>
      <div>
        <Title order={2}>Tra cứu HSBA</Title>
        <Text c="dimmed" size="sm">
          WinSoft His_HSBA_TraCuu · His_GopMaHSBA · His_TraTheBHYT_CMND ·{' '}
          {site.organizationRef.display}
        </Text>
      </div>

      <Group align="flex-end">
        <SegmentedControl
          value={source}
          onChange={(v) => setSource(v as 'winsoft' | 'his')}
          data={[
            { label: 'WinSoft DB', value: 'winsoft' },
            { label: 'HIS (FHIR)', value: 'his' },
          ]}
        />
        <TextInput
          style={{ flex: 1 }}
          label="Tìm bệnh nhân"
          placeholder="Họ tên / mã BN / CCCD / SĐT"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void search();
          }}
        />
        <Button loading={busy} onClick={() => void search()}>
          Tìm
        </Button>
      </Group>

      {source === 'winsoft' && legacyPatients.length > 0 && (
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Mã BN</Table.Th>
              <Table.Th>Họ tên</Table.Th>
              <Table.Th>NS</Table.Th>
              <Table.Th>CCCD</Table.Th>
              <Table.Th>SĐT</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {legacyPatients.map((p) => (
              <Table.Tr key={p.patientCode}>
                <Table.Td>{p.patientCode}</Table.Td>
                <Table.Td>
                  <Text fw={600}>{p.patientName}</Text>
                  <Text size="xs" c="dimmed" lineClamp={1}>
                    {p.address || ''}
                  </Text>
                </Table.Td>
                <Table.Td>{p.birthYear || '—'}</Table.Td>
                <Table.Td>{p.cmnd || '—'}</Table.Td>
                <Table.Td>{p.mobile || '—'}</Table.Td>
                <Table.Td>
                  <Button size="xs" variant="light" onClick={() => void loadLegacyReceives(p)}>
                    Lịch sử TN
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      {selectedLegacy && (
        <Stack gap="xs">
          <Text fw={600}>
            Tiếp nhận WinSoft — {selectedLegacy.patientName} ({selectedLegacy.patientCode})
          </Text>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Ngày</Table.Th>
                <Table.Th>STT</Table.Th>
                <Table.Th>Phòng</Table.Th>
                <Table.Th>Đối tượng</Table.Th>
                <Table.Th>Lý do</Table.Th>
                <Table.Th>MA_LK</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {legacyReceives.map((r) => (
                <Table.Tr key={String(r.patientReceiveId)}>
                  <Table.Td>
                    {r.createDate
                      ? new Date(r.createDate).toLocaleString('vi-VN')
                      : '—'}
                  </Table.Td>
                  <Table.Td>{r.stt ?? '—'}</Table.Td>
                  <Table.Td>{r.departmentName || r.departmentCode || '—'}</Table.Td>
                  <Table.Td>
                    <Badge size="sm">{r.objectName || '—'}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" lineClamp={2}>
                      {r.reason || '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>{r.maLk || '—'}</Table.Td>
                </Table.Tr>
              ))}
              {legacyReceives.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={6}>
                    <Text c="dimmed">Chưa có lần tiếp nhận.</Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Stack>
      )}

      {source === 'his' && (
      <>
      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Giữ</Table.Th>
            <Table.Th>Gộp</Table.Th>
            <Table.Th>Họ tên</Table.Th>
            <Table.Th>NS</Table.Th>
            <Table.Th>CCCD</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {patients.map((p) => (
            <Table.Tr key={p.id}>
              <Table.Td>
                <Checkbox
                  checked={pickKeep === p.id}
                  onChange={() => setPickKeep(pickKeep === p.id ? null : (p.id as string))}
                />
              </Table.Td>
              <Table.Td>
                <Checkbox
                  checked={pickAbsorb === p.id}
                  onChange={() => setPickAbsorb(pickAbsorb === p.id ? null : (p.id as string))}
                />
              </Table.Td>
              <Table.Td>
                {patientLabel(p)}
                {p.active === false ? ' · inactive' : ''}
              </Table.Td>
              <Table.Td>{p.birthDate || '—'}</Table.Td>
              <Table.Td>
                {p.identifier?.find((i) => i.system === CCCD_SYSTEM)?.value || '—'}
              </Table.Td>
              <Table.Td>
                <Button size="xs" variant="light" onClick={() => void loadEncounters(p)}>
                  Xem đợt khám
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
          {patients.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Text c="dimmed" size="sm">
                  Nhập điều kiện tìm kiếm.
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Button
        variant="light"
        color="orange"
        disabled={!pickKeep || !pickAbsorb || pickKeep === pickAbsorb}
        loading={busy}
        onClick={() => void onMerge()}
        w={280}
      >
        Gộp mã HSBA (His_GopMaHSBA)
      </Button>

      {selected && (
        <>
          <Title order={4}>Đợt khám — {patientLabel(selected)}</Title>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Ngày</Table.Th>
                <Table.Th>TT</Table.Th>
                <Table.Th>Phòng</Table.Th>
                <Table.Th>Lý do</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {encounters.map((e) => (
                <Table.Tr key={e.id}>
                  <Table.Td>
                    {e.period?.start
                      ? new Date(e.period.start).toLocaleString('vi-VN')
                      : '—'}
                  </Table.Td>
                  <Table.Td>{e.status}</Table.Td>
                  <Table.Td>{e.location?.[0]?.location?.display || '—'}</Table.Td>
                  <Table.Td>{e.reasonCode?.[0]?.text || e.type?.[0]?.text || '—'}</Table.Td>
                  <Table.Td>
                    <Group gap={4}>
                      {e.id && (
                        <Button size="xs" onClick={() => navigate(`/kham/${e.id}`)}>
                          Mở
                        </Button>
                      )}
                      {e.status === 'finished' && (
                        <Button
                          size="xs"
                          variant="light"
                          onClick={async () => {
                            if (!site) return;
                            try {
                              const u = await reopenEncounter(medplum, site, e);
                              showNotification({
                                color: 'teal',
                                message: 'Đã hủy đóng HS (KB_Huy_DongHS_DKKham)',
                              });
                              setEncounters((prev) =>
                                prev.map((x) => (x.id === u.id ? u : x))
                              );
                            } catch (err) {
                              showNotification({ color: 'red', message: (err as Error).message });
                            }
                          }}
                        >
                          Mở lại
                        </Button>
                      )}
                      {(e.status === 'in-progress' ||
                        e.status === 'arrived' ||
                        e.status === 'planned') && (
                        <Button
                          size="xs"
                          variant="default"
                          color="red"
                          onClick={async () => {
                            if (!site) return;
                            const reason = window.prompt('Lý do hủy ĐKKB:');
                            if (!reason) return;
                            try {
                              const u = await cancelEncounterReg(medplum, site, e, reason);
                              showNotification({ color: 'teal', message: 'Đã hủy ĐKKB' });
                              setEncounters((prev) =>
                                prev.map((x) => (x.id === u.id ? u : x))
                              );
                            } catch (err) {
                              showNotification({ color: 'red', message: (err as Error).message });
                            }
                          }}
                        >
                          Hủy ĐK
                        </Button>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
              {encounters.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Text c="dimmed" size="sm">
                      Chưa có Encounter tại cơ sở này.
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>

          <Button
            variant="light"
            size="xs"
            w={280}
            onClick={async () => {
              if (!site || !selected) return;
              try {
                setHssk(await tomTatHssk(medplum, site, selected));
              } catch (err) {
                showNotification({ color: 'red', message: (err as Error).message });
              }
            }}
          >
            Tóm tắt HSSK (KB_TomTatHSSKCaNhan)
          </Button>
          {hssk && (
            <Text size="sm">
              {hssk.patientName} · {hssk.encounters} đợt · ICD:{' '}
              {hssk.conditions.map((c) => `${c.code} ${c.display}`).join('; ') || '—'}
            </Text>
          )}

          <Title order={5}>File hồ sơ (HoSoNgoaiTru_FileHoSo)</Title>
          <Table withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Loại</Table.Th>
                <Table.Th>Ngày</Table.Th>
                <Table.Th>Mô tả</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {files.map((d) => (
                <Table.Tr key={d.id}>
                  <Table.Td>{d.type?.text || d.type?.coding?.[0]?.code || '—'}</Table.Td>
                  <Table.Td>{d.date ? new Date(d.date).toLocaleDateString('vi-VN') : '—'}</Table.Td>
                  <Table.Td>{d.description || d.content?.[0]?.attachment?.title || '—'}</Table.Td>
                </Table.Tr>
              ))}
              {files.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={3}>
                    <Text c="dimmed" size="sm">
                      Chưa có DocumentReference.
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </>
      )}
      </>
      )}

      <Title order={4} mt="md">
        HS đóng chưa thanh toán VP (KB_DSDongHSBA_ChuaThanhToanVP)
      </Title>
      <Group>
        <Button variant="light" loading={busy} onClick={() => void loadUnpaidClosed()}>
          Tải danh sách
        </Button>
        <Button
          variant="default"
          loading={busy}
          onClick={() => void loadPhongLuu()}
        >
          Phòng lưu (KB_PhongLuu)
        </Button>
      </Group>
      {unpaidClosed.length > 0 && (
        <Table withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>BN</Table.Th>
              <Table.Th>Ngày</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {unpaidClosed.map((r) => (
              <Table.Tr key={r.encounterId}>
                <Table.Td>{r.subject || r.encounterId}</Table.Td>
                <Table.Td>
                  {r.start ? new Date(r.start).toLocaleString('vi-VN') : '—'}
                </Table.Td>
                <Table.Td>
                  <Button size="xs" onClick={() => navigate(`/thu-ngan?e=${r.encounterId}`)}>
                    Thu ngân
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
      {phongLuu.length > 0 && (
        <Table withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>BN</Table.Th>
              <Table.Th>Phòng</Table.Th>
              <Table.Th>TT</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {phongLuu.map((e) => (
              <Table.Tr key={e.id}>
                <Table.Td>{e.subject?.display || e.subject?.reference}</Table.Td>
                <Table.Td>{e.location?.[0]?.location?.display || '—'}</Table.Td>
                <Table.Td>{e.status}</Table.Td>
                <Table.Td>
                  {e.id && (
                    <Button size="xs" onClick={() => navigate(`/kham/${e.id}`)}>
                      Mở
                    </Button>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      <Title order={4} mt="md">
        Tra thẻ BHYT / CCCD (His_TraTheBHYT_CMND)
      </Title>
      <Group align="flex-end">
        <TextInput
          label="CCCD hoặc mã thẻ"
          value={traQ}
          onChange={(e) => setTraQ(e.currentTarget.value)}
          style={{ flex: 1 }}
        />
        <Button loading={busy} variant="light" onClick={() => void onTraThe()}>
          Tra thẻ
        </Button>
      </Group>
      {traPatient && (
        <Text size="sm">
          BN: {patientLabel(traPatient)} ·{' '}
          {traPatient.identifier?.find((i) => i.system === CCCD_SYSTEM)?.value || '—'}
        </Text>
      )}
      {traCoverages.length > 0 && (
        <Table withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Mã thẻ</Table.Th>
              <Table.Th>TT</Table.Th>
              <Table.Th>BN</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {traCoverages.map((c) => (
              <Table.Tr key={c.id}>
                <Table.Td>
                  {c.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value ||
                    c.identifier?.[0]?.value ||
                    '—'}
                </Table.Td>
                <Table.Td>{c.status}</Table.Td>
                <Table.Td>{c.beneficiary?.display || c.beneficiary?.reference}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Stack>
  );
}
