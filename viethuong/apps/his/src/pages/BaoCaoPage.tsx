import {
  Alert,
  Button,
  Group,
  NumberInput,
  Select,
  Stack,
  Table,
  Tabs,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Condition } from '@medplum/fhirtypes';
import { formatVnd } from '@viethuong/bhyt-calc';
import {
  downloadCsv,
  openPrintHtml,
  renderPhieuKhamHtml,
  toCsv,
} from '@viethuong/print-templates';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  coreHealth,
  reportExpiry,
  reportRevenue,
  stockNxt,
  type ExpiryRow,
  type RevenueReport,
} from '../lib/core-api';
import { loadKskCongNo, type KskCongNoRow } from '../lib/ksk-company';
import { loadSoKham, loadSoNghiBhxh, type SoKhamRow, type SoNghiRow } from '../lib/reports';
import { listTntt, recordTntt, TNTT_LOAI, type TnttLoai } from '../lib/tntt';
import { loadBtngd, loadTt14Stats, type BtngdRow, type Tt14Row } from '../lib/tt14-report';
import { CCCD_SYSTEM } from '../lib/site';

/** Hub báo cáo ưu tiên GĐ7 — sổ KB · doanh thu · NXT/hạn dùng · nghỉ BHXH · link BHYT. */
export function BaoCaoPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const today = new Date().toISOString().slice(0, 10);

  const [day, setDay] = useState(today);
  const [loading, setLoading] = useState(false);
  const [coreOk, setCoreOk] = useState<boolean | null>(null);

  const [soKham, setSoKham] = useState<SoKhamRow[]>([]);
  const [revenue, setRevenue] = useState<RevenueReport>();
  const [nxt, setNxt] = useState<{ medicationCode: string; qtyIn: number; qtyOut: number }[]>([]);
  const [expiry, setExpiry] = useState<ExpiryRow[]>([]);
  const [withinDays, setWithinDays] = useState<number | string>(180);
  const [soNghi, setSoNghi] = useState<SoNghiRow[]>([]);
  const [tnttRows, setTnttRows] = useState<Condition[]>([]);
  const [tnttCccd, setTnttCccd] = useState('');
  const [tnttLoai, setTnttLoai] = useState<string | null>('tn-gt');
  const [tnttMoTa, setTnttMoTa] = useState('');
  const [tt14Enc, setTt14Enc] = useState(0);
  const [tt14Rows, setTt14Rows] = useState<Tt14Row[]>([]);
  const [btngdRows, setBtngdRows] = useState<BtngdRow[]>([]);
  const [kskCongNo, setKskCongNo] = useState<KskCongNoRow[]>([]);

  const runSoKham = useCallback(async () => {
    if (!site) return;
    setLoading(true);
    try {
      setSoKham(await loadSoKham(medplum, site, day));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site, day]);

  const runRevenue = useCallback(async () => {
    if (!site?.cskcbCode) return;
    setLoading(true);
    try {
      setCoreOk(await coreHealth());
      setRevenue(await reportRevenue(site.cskcbCode, day));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
      setRevenue(undefined);
    } finally {
      setLoading(false);
    }
  }, [site?.cskcbCode, day]);

  const runKho = useCallback(async () => {
    if (!site?.cskcbCode) return;
    setLoading(true);
    try {
      setCoreOk(await coreHealth());
      const n = await stockNxt(site.cskcbCode, day, day);
      setNxt(n.summary);
      const ex = await reportExpiry(site.cskcbCode, Number(withinDays) || 180);
      setExpiry(ex.rows);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [site?.cskcbCode, day, withinDays]);

  const runNghi = useCallback(async () => {
    if (!site) return;
    setLoading(true);
    try {
      setSoNghi(await loadSoNghiBhxh(medplum, site));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site]);

  const runTntt = useCallback(async () => {
    if (!site) return;
    setLoading(true);
    try {
      setTnttRows(await listTntt(medplum, site, { day }));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site, day]);

  const runTt14 = useCallback(async () => {
    if (!site) return;
    setLoading(true);
    try {
      const r = await loadTt14Stats(medplum, site, day);
      setTt14Enc(r.encounters);
      setTt14Rows(r.byIcd);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site, day]);

  const runBtngd = useCallback(async () => {
    if (!site) return;
    setLoading(true);
    try {
      setBtngdRows(await loadBtngd(medplum, site, day));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site, day]);

  const runKskCongNo = useCallback(async () => {
    if (!site) return;
    setLoading(true);
    try {
      setKskCongNo(await loadKskCongNo(medplum, site));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site]);

  const saveTntt = async (): Promise<void> => {
    if (!site || !tnttCccd.trim()) {
      showNotification({ color: 'red', message: 'Nhập CCCD BN' });
      return;
    }
    setLoading(true);
    try {
      const patient = await medplum.searchOne('Patient', {
        identifier: `${CCCD_SYSTEM}|${tnttCccd.trim()}`,
      });
      if (!patient?.id) {
        showNotification({ color: 'yellow', message: 'Không tìm thấy BN' });
        return;
      }
      await recordTntt(medplum, {
        site,
        patient: { reference: `Patient/${patient.id}`, display: patient.name?.[0]?.text },
        loai: (tnttLoai as TnttLoai) || 'tn-gt',
        moTa: tnttMoTa.trim() || undefined,
        ngay: `${day}T12:00:00`,
      });
      showNotification({ color: 'teal', message: 'Đã ghi TNTT' });
      setTnttMoTa('');
      void runTntt();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const exportSoKhamCsv = (): void => {
    const csv = toCsv(
      ['Ngày', 'BN', 'Trạng thái', 'Phòng', 'Class', 'Encounter'],
      soKham.map((r) => [r.date, r.patient, r.status, r.room, r.classCode, r.encounterId])
    );
    downloadCsv(`so-kham-${day}.csv`, csv);
  };

  const printSample = (): void => {
    const row = soKham[0];
    openPrintHtml(
      renderPhieuKhamHtml({
        cskcbName: site?.organizationRef.display || site?.site?.name || 'CSKCB',
        patientName: row?.patient || '—',
        encounterId: row?.encounterId,
        room: row?.room,
        at: row?.date || day,
      })
    );
  };

  if (!site?.cskcbCode) {
    return (
      <Alert color="yellow">Chọn cơ sở làm việc trên trang chủ trước khi xem báo cáo.</Alert>
    );
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={2}>Báo cáo</Title>
          <Text c="dimmed" size="sm">
            WinSoft KBSoKhamBenh · TNTT · NXT · {site.organizationRef.display} · CSKCB{' '}
            {site.cskcbCode}
            {coreOk != null ? (coreOk ? ' · core OK' : ' · core offline') : ''}
          </Text>
        </div>
        <Group>
          <Button component={Link} to="/giam-dinh/bao-cao" variant="light">
            Báo cáo BHYT
          </Button>
          <Button component={Link} to="/" variant="subtle">
            ← Trang chủ
          </Button>
        </Group>
      </Group>

      <Alert color="gray">
        178 mẫu e.Medical / Metabase và migrate SQL Server thật → khi có DB iHIS + Q9. In phiếu
        HTML demo; CSV xuất nhanh.
      </Alert>

      <Group align="flex-end">
        <TextInput label="Ngày" type="date" value={day} onChange={(e) => setDay(e.currentTarget.value)} w={160} />
      </Group>

      <Tabs defaultValue="so-kham">
        <Tabs.List>
          <Tabs.Tab value="so-kham">Sổ khám (KBSoKhamBenh)</Tabs.Tab>
          <Tabs.Tab value="doanh-thu">Doanh thu / TU</Tabs.Tab>
          <Tabs.Tab value="kho">NXT / hạn dùng</Tabs.Tab>
          <Tabs.Tab value="tntt">TNTT</Tabs.Tab>
          <Tabs.Tab value="tt14">TT14 / BTNGD</Tabs.Tab>
          <Tabs.Tab value="ksk-cn">KSK công nợ</Tabs.Tab>
          <Tabs.Tab value="nghi">Sổ nghỉ BHXH</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="so-kham" pt="md">
          <Stack gap="sm">
            <Group>
              <Button loading={loading} onClick={() => void runSoKham()}>
                Tải sổ khám
              </Button>
              <Button variant="light" disabled={!soKham.length} onClick={exportSoKhamCsv}>
                Xuất CSV
              </Button>
              <Button variant="light" disabled={!soKham.length} onClick={printSample}>
                In phiếu mẫu
              </Button>
            </Group>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Thời gian</Table.Th>
                  <Table.Th>Người bệnh</Table.Th>
                  <Table.Th>TT</Table.Th>
                  <Table.Th>Phòng</Table.Th>
                  <Table.Th>Class</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {soKham.map((r) => (
                  <Table.Tr key={r.encounterId}>
                    <Table.Td>{r.date}</Table.Td>
                    <Table.Td>
                      <Button
                        component={Link}
                        to={`/kham/${r.encounterId}`}
                        variant="subtle"
                        size="compact-sm"
                        px={0}
                      >
                        {r.patient}
                      </Button>
                    </Table.Td>
                    <Table.Td>{r.status}</Table.Td>
                    <Table.Td>{r.room}</Table.Td>
                    <Table.Td>{r.classCode}</Table.Td>
                  </Table.Tr>
                ))}
                {!soKham.length && (
                  <Table.Tr>
                    <Table.Td colSpan={5}>
                      <Text c="dimmed" size="sm">
                        Chưa tải hoặc không có Encounter ngày {day}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="doanh-thu" pt="md">
          <Stack gap="sm">
            <Text size="sm" c="dimmed">
              WinSoft VP_ThongKeDoanhThuNgay · BaoCao_ThongKeDoanhThu · TU_BaoCao (tách theo book_type)
            </Text>
            <Button loading={loading} onClick={() => void runRevenue()} w={180}>
              Tải doanh thu
            </Button>
            {revenue && (
              <Group>
                <Text fw={600}>Thu {formatVnd(revenue.thu)}</Text>
                <Text>Chi {formatVnd(revenue.chi)}</Text>
                <Text>Ròng {formatVnd(revenue.net)}</Text>
                <Text size="sm" c="dimmed">
                  TU{' '}
                  {formatVnd(
                    Number(
                      revenue.lines.find((l) => l.book_type === 'tam_ung' && l.direction === 'I')
                        ?.total || 0
                    )
                  )}{' '}
                  · HT{' '}
                  {formatVnd(
                    Number(
                      revenue.lines.find((l) => l.book_type === 'hoan' && l.direction === 'O')
                        ?.total || 0
                    )
                  )}
                </Text>
              </Group>
            )}
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Loại sổ</Table.Th>
                  <Table.Th>Chiều</Table.Th>
                  <Table.Th ta="right">Số phiếu</Table.Th>
                  <Table.Th ta="right">Tổng</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(revenue?.lines || []).map((l, i) => (
                  <Table.Tr key={`${l.book_type}-${l.direction}-${i}`}>
                    <Table.Td>{l.book_type}</Table.Td>
                    <Table.Td>{l.direction === 'I' ? 'Thu' : 'Chi'}</Table.Td>
                    <Table.Td ta="right">{l.n}</Table.Td>
                    <Table.Td ta="right">{formatVnd(Number(l.total))}</Table.Td>
                  </Table.Tr>
                ))}
                {!revenue?.lines?.length && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="sm">
                        Chưa có phiếu cash_ledger ngày {day} (cần viethuong-core)
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="kho" pt="md">
          <Stack gap="sm">
            <Group align="flex-end">
              <NumberInput
                label="Hạn dùng trong (ngày)"
                value={withinDays}
                onChange={setWithinDays}
                w={160}
                min={1}
              />
              <Button loading={loading} onClick={() => void runKho()}>
                Tải NXT + hạn dùng
              </Button>
            </Group>
            <Text fw={600} size="sm">
              NXT ngày {day}
            </Text>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mã thuốc</Table.Th>
                  <Table.Th ta="right">Nhập</Table.Th>
                  <Table.Th ta="right">Xuất</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {nxt.map((r) => (
                  <Table.Tr key={r.medicationCode}>
                    <Table.Td>{r.medicationCode}</Table.Td>
                    <Table.Td ta="right">{r.qtyIn}</Table.Td>
                    <Table.Td ta="right">{r.qtyOut}</Table.Td>
                  </Table.Tr>
                ))}
                {!nxt.length && (
                  <Table.Tr>
                    <Table.Td colSpan={3}>
                      <Text c="dimmed" size="sm">
                        Không có phát sinh NXT
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
            <Text fw={600} size="sm">
              Lô sắp hết hạn
            </Text>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Thuốc</Table.Th>
                  <Table.Th>Lô</Table.Th>
                  <Table.Th>HSD</Table.Th>
                  <Table.Th ta="right">Tồn</Table.Th>
                  <Table.Th ta="right">Còn (ngày)</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {expiry.map((r) => (
                  <Table.Tr key={`${r.medication_code}-${r.lot_number}`}>
                    <Table.Td>{r.medication_name || r.medication_code}</Table.Td>
                    <Table.Td>{r.lot_number}</Table.Td>
                    <Table.Td>{String(r.expiry_date).slice(0, 10)}</Table.Td>
                    <Table.Td ta="right">{r.qty_on_hand}</Table.Td>
                    <Table.Td ta="right">{r.days_to_expiry}</Table.Td>
                  </Table.Tr>
                ))}
                {!expiry.length && (
                  <Table.Tr>
                    <Table.Td colSpan={5}>
                      <Text c="dimmed" size="sm">
                        Không có lô trong cửa sổ hạn dùng
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="tntt" pt="md">
          <Stack gap="sm" maw={720}>
            <Text size="sm" c="dimmed">
              WinSoft KB_ThongTinTNTT · His_DMTNTT · TK_DS_TNTT
            </Text>
            <Group grow align="flex-end">
              <TextInput
                label="CCCD BN"
                value={tnttCccd}
                onChange={(e) => setTnttCccd(e.currentTarget.value)}
              />
              <Select
                label="Loại TNTT"
                data={TNTT_LOAI.map((l) => ({ value: l.value, label: l.label }))}
                value={tnttLoai}
                onChange={setTnttLoai}
              />
            </Group>
            <TextInput
              label="Mô tả"
              value={tnttMoTa}
              onChange={(e) => setTnttMoTa(e.currentTarget.value)}
            />
            <Group>
              <Button loading={loading} onClick={() => void saveTntt()}>
                Ghi TNTT
              </Button>
              <Button loading={loading} variant="light" onClick={() => void runTntt()}>
                Tải danh sách ngày
              </Button>
            </Group>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Ngày</Table.Th>
                  <Table.Th>BN</Table.Th>
                  <Table.Th>Loại</Table.Th>
                  <Table.Th>Mô tả</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {tnttRows.map((c) => (
                  <Table.Tr key={c.id}>
                    <Table.Td>{(c.onsetDateTime || c.recordedDate || '').slice(0, 10)}</Table.Td>
                    <Table.Td>{c.subject?.display || c.subject?.reference}</Table.Td>
                    <Table.Td>{c.code?.coding?.[0]?.display || c.code?.text}</Table.Td>
                    <Table.Td>{c.code?.text}</Table.Td>
                  </Table.Tr>
                ))}
                {!tnttRows.length && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="sm">
                        Chưa có TNTT ngày {day}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="tt14" pt="md">
          <Stack gap="sm" maw={720}>
            <Text size="sm" c="dimmed">
              WinSoft KB_BC_TK_KCB_TT_142013 · KB_BTNGD — stub theo ICD ngày
            </Text>
            <Group>
              <Button loading={loading} onClick={() => void runTt14()}>
                Tải TT14
              </Button>
              <Button loading={loading} variant="light" onClick={() => void runBtngd()}>
                Tải BTNGD
              </Button>
            </Group>
            <Text size="sm">
              Lượt khám ngày {day}: <b>{tt14Enc}</b>
            </Text>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>ICD</Table.Th>
                  <Table.Th>Tên</Table.Th>
                  <Table.Th ta="right">SL</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {tt14Rows.map((r) => (
                  <Table.Tr key={r.icd}>
                    <Table.Td>{r.icd}</Table.Td>
                    <Table.Td>{r.display}</Table.Td>
                    <Table.Td ta="right">{r.count}</Table.Td>
                  </Table.Tr>
                ))}
                {!tt14Rows.length && (
                  <Table.Tr>
                    <Table.Td colSpan={3}>
                      <Text c="dimmed" size="sm">
                        Chưa tải TT14
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
            {btngdRows.length > 0 && (
              <Table withTableBorder>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>ICD</Table.Th>
                    <Table.Th>BN</Table.Th>
                    <Table.Th>Ngày</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {btngdRows.map((r, i) => (
                    <Table.Tr key={`${r.code}-${i}`}>
                      <Table.Td>
                        {r.code} {r.display}
                      </Table.Td>
                      <Table.Td>{r.patient}</Table.Td>
                      <Table.Td>{r.date}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="ksk-cn" pt="md">
          <Stack gap="sm" maw={720}>
            <Text size="sm" c="dimmed">
              WinSoft KSK_BC_CongNo · KSK_BC_TheoDoiCongNoKH
            </Text>
            <Button loading={loading} onClick={() => void runKskCongNo()} w={220}>
              Tải công nợ KSK
            </Button>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Số HĐ</Table.Th>
                  <Table.Th>Công ty</Table.Th>
                  <Table.Th>Gói</Table.Th>
                  <Table.Th ta="right">Giá trị</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {kskCongNo.map((r) => (
                  <Table.Tr key={r.contractId}>
                    <Table.Td>{r.soHd}</Table.Td>
                    <Table.Td>{r.company || '—'}</Table.Td>
                    <Table.Td>{r.goi || '—'}</Table.Td>
                    <Table.Td ta="right">{formatVnd(r.giaTri)}</Table.Td>
                  </Table.Tr>
                ))}
                {!kskCongNo.length && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="sm">
                        Chưa có Contract KSK / chưa tải
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="nghi" pt="md">
          <Stack gap="sm">
            <Button loading={loading} onClick={() => void runNghi()} w={200}>
              Tải sổ nghỉ BHXH
            </Button>
            <Table withTableBorder striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Ngày</Table.Th>
                  <Table.Th>Người bệnh</Table.Th>
                  <Table.Th>Tiêu đề</Table.Th>
                  <Table.Th>Mã stub</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {soNghi.map((r) => (
                  <Table.Tr key={r.compositionId}>
                    <Table.Td>{r.date}</Table.Td>
                    <Table.Td>{r.patient}</Table.Td>
                    <Table.Td>{r.title}</Table.Td>
                    <Table.Td>{r.remoteId}</Table.Td>
                  </Table.Tr>
                ))}
                {!soNghi.length && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="sm">
                        Chưa có Composition nghỉ BHXH — tạo tại Liên thông QG
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
