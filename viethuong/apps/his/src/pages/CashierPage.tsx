import { WinsoftVienPhiPanel } from '../components/WinsoftVienPhiPanel';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import {
  Alert,
  Badge,
  Button,
  Group,
  NumberInput,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { ChargeItem, Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { TinhTienModal } from '../components/TinhTienModal';
import { openPrintHtml, renderPhieuThuHtml } from '@viethuong/print-templates';
import { CancelReceiptModal } from '../components/CancelReasonModal';
import { useActiveSite } from '../hooks/useActiveSite';
import { listBooks, type ReceiptBook } from '../lib/vien-phi';
import { mucHuongForEncounter } from '../lib/bhyt-claim';
import { chargeAmountVnd, computeBhytShare } from '../lib/bhyt-share';
import { advanceBalance, listCashToday, postCashReceipt } from '../lib/core-api';
import { isFeatureEnabled } from '../lib/feature-flags';
import { refundCharges } from '../lib/refunds';
import {
  applyUuDaiAmount,
  findProgramByGift,
  listUuDaiPrograms,
  saveUuDaiProgram,
  type UuDaiProgram,
} from '../lib/uu-dai';
import { issueHddtStub } from '../lib/hddt';
import { loadVpLimits, saveVpLimits, type VpLimitConfig } from '../lib/vp-limits';
import {
  ensureEncounterCharges,
  listBillableEncounterIds,
  markChargesPaidAndUnlock,
  sumChargesVnd,
} from '../lib/workflow';

/** Thu ngân: tài khoản có menu WinSoft → màn phiếu thu WinSoft (frmVP_PhieuThuTien); còn lại → thu ngân HIS. */
export function CashierPage(): React.JSX.Element {
  const ws = useWinsoftMenu();
  return ws.allowed ? <WinsoftVienPhiPanel /> : <HisCashierPage />;
}

function HisCashierPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [encounterId, setEncounterId] = useState('');
  const [encounter, setEncounter] = useState<Encounter>();
  const [charges, setCharges] = useState<ChargeItem[]>([]);
  /** Mức hưởng thẻ BHYT (%) — có giá trị khi lượt khám là BHYT */
  const [mucHuongCard, setMucHuongCard] = useState<number>();
  const [loading, setLoading] = useState(false);
  const [advanceAmt, setAdvanceAmt] = useState<number | string>(100000);
  const [advBal, setAdvBal] = useState<{
    advances: number;
    refunds: number;
    paid: number;
    balance: number;
  }>();
  const [receipts, setReceipts] = useState<
    {
      doc_number: string;
      amount: string | number;
      method: string;
      patient_display: string | null;
      book_type?: string;
      direction?: string;
      id?: string;
      status?: string;
      cancel_reason?: string | null;
      advance_used?: string | number;
    }[]
  >([]);
  const [books, setBooks] = useState<ReceiptBook[]>([]);
  const [cancelId, setCancelId] = useState<string>();
  const [queue, setQueue] = useState<
    { encounterId: string; subject?: string; billableCount: number; totalVnd: number }[]
  >([]);
  const [payMethod, setPayMethod] = useState<string | null>('tien-mat');
  const [tinhTien, setTinhTien] = useState(false);
  const [quyenSo, setQuyenSo] = useState<string | null>('PT');
  const showVietQr = isFeatureEnabled('vietqr_payos');
  const [programs, setPrograms] = useState<UuDaiProgram[]>([]);
  const [programId, setProgramId] = useState<string | null>(null);
  const [giftCode, setGiftCode] = useState('');
  const [uuPercent, setUuPercent] = useState(0);
  const [ctCode, setCtCode] = useState('KM-DEMO');
  const [ctName, setCtName] = useState('Giảm 10% dịch vụ');
  const [ctPercent, setCtPercent] = useState<number | string>(10);
  const [ctGift, setCtGift] = useState('VH10');
  const [vpLimits, setVpLimits] = useState<VpLimitConfig>();
  const [vpBasicId, setVpBasicId] = useState<string>();

  const reloadQueue = useCallback(async () => {
    if (!site?.organizationId) {
      setQueue([]);
      return;
    }
    try {
      setQueue(await listBillableEncounterIds(medplum, site));
      try {
        setPrograms(await listUuDaiPrograms(medplum, site));
      } catch {
        setPrograms([]);
      }
      if (site.cskcbCode) {
        try {
          setReceipts(await listCashToday(site.cskcbCode));
        } catch {
          setReceipts([]);
        }
        listBooks(site.cskcbCode)
          .then((b) => setBooks(b.filter((x) => x.active && x.book_type === 'thu')))
          .catch(() => undefined);
      }
    } catch {
      setQueue([]);
    }
  }, [medplum, site]);

  useEffect(() => {
    void reloadQueue();
    const t = window.setInterval(() => void reloadQueue(), 12000);
    return () => window.clearInterval(t);
  }, [reloadQueue]);

  useEffect(() => {
    if (!site?.organizationId) return;
    let cancelled = false;
    void loadVpLimits(medplum, site).then((r) => {
      if (cancelled) return;
      setVpLimits(r.values);
      setVpBasicId(r.basic?.id);
    });
    return () => {
      cancelled = true;
    };
  }, [medplum, site]);

  const refreshAdvance = async (eid: string): Promise<void> => {
    if (!site?.cskcbCode) return;
    try {
      setAdvBal(await advanceBalance(site.cskcbCode, eid));
    } catch {
      setAdvBal(undefined);
    }
  };

  const load = async (id?: string): Promise<void> => {
    const eid = (id || encounterId).trim();
    if (!site?.organizationId || !eid) {
      showNotification({ color: 'red', message: 'Nhập Encounter id' });
      return;
    }
    setLoading(true);
    try {
      setEncounterId(eid);
      const enc = await medplum.readResource('Encounter', eid);
      setEncounter(enc);
      const items = await ensureEncounterCharges(medplum, enc, site);
      setCharges(items);
      setMucHuongCard(await mucHuongForEncounter(medplum, enc).catch(() => undefined));
      await refreshAdvance(eid);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const applyGift = (): void => {
    const hit = findProgramByGift(programs, giftCode);
    if (!hit) {
      showNotification({ color: 'yellow', message: 'Gift code không khớp CT nào' });
      return;
    }
    setProgramId(hit.id || hit.code);
    setUuPercent(hit.percent);
    showNotification({
      color: 'teal',
      message: `Áp ${hit.name} (−${hit.percent}%)`,
    });
  };

  const markPaid = async (): Promise<void> => {
    if (!site?.cskcbCode) {
      showNotification({ color: 'red', message: 'Thiếu mã CSKCB' });
      return;
    }
    try {
      const toPay = charges.filter((c) => c.status === 'billable');
      // BHYT: chỉ thu phần người bệnh (cùng chi trả + tự trả + phụ thu); tính trên cả lần khám
      const share = mucHuongCard != null ? computeBhytShare(charges, mucHuongCard) : null;
      const patientOf = (c: ChargeItem): number =>
        share ? share.lines.find((l) => l.id === c.id)?.patient ?? chargeAmountVnd(c) : chargeAmountVnd(c);
      let amount = toPay.reduce((a, c) => a + patientOf(c), 0);
      const truocUuDai = amount;
      if (uuPercent > 0) {
        amount = applyUuDaiAmount(amount, uuPercent);
      }
      const ct = uuPercent > 0 ? programs.find((p) => (p.id || p.code) === programId) : undefined;
      // Trừ tạm ứng: ghi rõ số tiền trừ trên phiếu thu (server kiểm tra số dư, hủy phiếu sẽ trả lại tạm ứng)
      const credit = advBal?.balance || 0;
      const use = credit > 0 && amount > 0 ? Math.min(credit, amount) : 0;
      amount -= use;
      let receiptNo: string | undefined;
      if (amount > 0 || use > 0) {
        const receipt = await postCashReceipt({
          cskcbCode: site.cskcbCode,
          amount,
          advanceUsed: use,
          encounterId: encounter?.id,
          method: payMethod || 'tien-mat',
          patientDisplay: encounter?.subject?.display,
          patientRef: encounter?.subject?.reference,
          bookType: 'thu',
          symbol: quyenSo || 'PT',
          discountAmount: truocUuDai - amount,
          promotionCode: ct?.code || (uuPercent > 0 ? `UD${uuPercent}` : undefined),
          promotionName: ct?.name || (uuPercent > 0 ? `Ưu đãi ${uuPercent}%` : undefined),
          lines: toPay.map((c) => ({
            chargeId: c.id,
            name: c.code?.text || 'Hạng mục',
            qty: c.quantity?.value || 1,
            amount: chargeAmountVnd(c),
            patient: patientOf(c),
          })),
        });
        receiptNo = receipt.receiptNo;
      }
      const refreshed = await markChargesPaidAndUnlock(medplum, charges);
      setCharges(refreshed);
      if (encounter?.id) await refreshAdvance(encounter.id);
      showNotification({
        color: 'teal',
        title: receiptNo ? `Phiếu ${receiptNo}` : 'Đã thu (trừ tạm ứng)',
        message: 'Mở khóa CLS/toa (R1/R3)',
      });
      if (receiptNo && site) {
        try {
          openPrintHtml(
            renderPhieuThuHtml({
              cskcbName: site.organizationRef.display || 'Việt Hương',
              receiptNo,
              patientName: encounter?.subject?.display || '',
              amount: amount > 0 ? amount : toPay.reduce((a, c) => a + patientOf(c), 0),
              method:
                payMethod === 'chuyen-khoan'
                  ? 'Chuyển khoản'
                  : payMethod === 'the'
                    ? 'Thẻ'
                    : 'Tiền mặt',
              lines: toPay.map((c) => ({
                name: c.code?.text || 'Hạng mục',
                amount: patientOf(c),
              })),
            })
          );
        } catch {
          /* popup blocked */
        }
      }
      void reloadQueue();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const refundPaid = async (): Promise<void> => {
    if (!site?.cskcbCode || !encounter?.id) return;
    const billed = charges.filter((c) => c.status === 'billed');
    if (!billed.length) {
      showNotification({ color: 'orange', message: 'Không có dòng đã thu để hoàn' });
      return;
    }
    const reason = window.prompt('Lý do hoàn tiền (bắt buộc):');
    if (!reason?.trim()) return;
    // BHYT: hoàn đúng phần người bệnh đã trả
    const shareR = mucHuongCard != null ? computeBhytShare(charges, mucHuongCard) : null;
    const amount = shareR
      ? billed.reduce((a, c) => a + (shareR.lines.find((l) => l.id === c.id)?.patient ?? chargeAmountVnd(c)), 0)
      : sumChargesVnd(billed);
    try {
      const r = await refundCharges(medplum, {
        site,
        encounterId: encounter.id,
        charges: billed,
        amount,
        patientDisplay: encounter.subject?.display,
        reason: reason.trim(),
      });
      showNotification({ color: 'teal', title: r.receiptNo, message: 'Đã hoàn tiền' });
      await load(encounter.id);
      void reloadQueue();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const postAdvance = async (bookType: 'tam_ung' | 'hoan'): Promise<void> => {
    if (!site?.cskcbCode || !encounter?.id) {
      showNotification({ color: 'red', message: 'Mở Encounter trước' });
      return;
    }
    const amount = Number(advanceAmt);
    if (!(amount > 0)) {
      showNotification({ color: 'red', message: 'Số tiền > 0' });
      return;
    }
    try {
      const r = await postCashReceipt({
        cskcbCode: site.cskcbCode,
        amount,
        encounterId: encounter.id,
        method: 'tien-mat',
        patientDisplay: encounter.subject?.display,
        bookType,
        refundKind: bookType === 'hoan' ? 'tam_ung' : undefined,
        symbol: bookType === 'tam_ung' ? 'TU' : 'HT',
      });
      showNotification({
        color: 'teal',
        title: r.receiptNo,
        message: bookType === 'tam_ung' ? 'Đã tạm ứng' : 'Đã hoàn ứng',
      });
      await refreshAdvance(encounter.id);
      void reloadQueue();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  const share = mucHuongCard != null ? computeBhytShare(charges, mucHuongCard) : null;
  const lineShare = (c: ChargeItem) => share?.lines.find((l) => l.id === c.id);
  const unpaid = charges.filter((c) => c.status === 'billable');
  const total = share ? share.patient : sumChargesVnd(charges);
  const unpaidTotal = share ? unpaid.reduce((a, c) => a + (lineShare(c)?.patient ?? chargeAmountVnd(c)), 0) : sumChargesVnd(unpaid);

  return (
    <Stack gap="md" maw={1100}>
      <CancelReceiptModal
        cskcbCode={site.cskcbCode || ''}
        receiptId={cancelId}
        onClose={() => setCancelId(undefined)}
        onDone={() => {
          void reloadQueue();
          if (encounter?.id) void load(encounter.id);
        }}
      />
      <div>
        <Title order={2}>Thu ngân / viện phí</Title>
        <Text c="dimmed" size="sm">
          WinSoft VP_ThuTien · bảng kê · PT / TU / HT · {site.organizationRef.display} · CSKCB{' '}
          {site.cskcbCode || '—'}
          {!showVietQr ? ' · VietQR ẩn (sau parity)' : ''}
        </Text>
      </div>

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>BN</Table.Th>
            <Table.Th>Encounter</Table.Th>
            <Table.Th>Dòng chờ thu</Table.Th>
            <Table.Th>Tổng</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {queue.map((row) => (
            <Table.Tr key={row.encounterId}>
              <Table.Td>{row.subject || '—'}</Table.Td>
              <Table.Td>
                <Text size="xs" ff="monospace">
                  {row.encounterId.slice(0, 8)}…
                </Text>
              </Table.Td>
              <Table.Td>{row.billableCount}</Table.Td>
              <Table.Td>{row.totalVnd.toLocaleString('vi-VN')} ₫</Table.Td>
              <Table.Td>
                <Button size="xs" loading={loading} onClick={() => void load(row.encounterId)}>
                  Mở bảng kê
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
          {queue.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={5}>
                <Text c="dimmed" size="sm">
                  Không có ChargeItem billable tại cơ sở này.
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Group align="flex-end">
        <TextInput
          label="Encounter id (thủ công)"
          placeholder="uuid Encounter"
          value={encounterId}
          onChange={(e) => setEncounterId(e.currentTarget.value)}
          style={{ flex: 1 }}
        />
        <Button loading={loading} onClick={() => void load()}>
          Tải / tạo bảng kê
        </Button>
        <Button variant="light" onClick={() => void reloadQueue()}>
          Làm mới hàng đợi
        </Button>
      </Group>

      {encounter && (
        <Alert color="blue">
          {encounter.subject?.display || encounter.subject?.reference} · Encounter/{encounter.id} ·{' '}
          {encounter.status}
          {advBal && (
            <>
              {' · '}
              Tạm ứng còn: <b>{advBal.balance.toLocaleString('vi-VN')} ₫</b> (đã thu PT{' '}
              {advBal.paid.toLocaleString('vi-VN')})
            </>
          )}
        </Alert>
      )}

      {encounter && (
        <Group align="flex-end">
          <NumberInput
            label="Số tiền tạm ứng / hoàn"
            value={advanceAmt}
            onChange={setAdvanceAmt}
            min={1000}
            thousandSeparator="."
            decimalSeparator=","
            w={220}
          />
          <Button variant="light" onClick={() => void postAdvance('tam_ung')}>
            Tạm ứng (TU)
          </Button>
          <Button variant="default" onClick={() => void postAdvance('hoan')}>
            Hoàn ứng (HT)
          </Button>
        </Group>
      )}

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Hạng mục</Table.Th>
            <Table.Th>SL</Table.Th>
            <Table.Th>Số tiền</Table.Th>
            {share ? <Table.Th>Quỹ BHYT</Table.Th> : null}
            {share ? <Table.Th>BN trả</Table.Th> : null}
            <Table.Th>TT</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {charges.map((c) => {
            const amount = chargeAmountVnd(c);
            const qty = c.quantity?.value || 1;
            const ls = lineShare(c);
            return (
              <Table.Tr key={c.id}>
                <Table.Td>
                  {c.code?.text}
                  {share && ls && !ls.inBhyt ? (
                    <Badge size="xs" color="gray" ml={4}>
                      ngoài BHYT
                    </Badge>
                  ) : null}
                </Table.Td>
                <Table.Td>{qty}</Table.Td>
                <Table.Td>{amount.toLocaleString('vi-VN')} ₫</Table.Td>
                {share ? <Table.Td>{(ls?.bhyt ?? 0).toLocaleString('vi-VN')} ₫</Table.Td> : null}
                {share ? <Table.Td>{(ls?.patient ?? amount).toLocaleString('vi-VN')} ₫</Table.Td> : null}
                <Table.Td>
                  <Badge color={c.status === 'billed' ? 'teal' : 'yellow'}>{c.status}</Badge>
                </Table.Td>
              </Table.Tr>
            );
          })}
          {charges.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={share ? 6 : 4}>
                <Text c="dimmed">Chọn Encounter ở hàng đợi hoặc nhập id.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      {charges.length > 0 && (
        <Stack gap="sm">
          <Group align="flex-end">
            <Select
              label="CT ưu đãi (KhaiBaoChuongTrinhUuDai)"
              clearable
              data={programs.map((p) => ({
                value: p.id || p.code,
                label: `${p.name} (−${p.percent}%)`,
              }))}
              value={programId}
              onChange={(v) => {
                setProgramId(v);
                const p = programs.find((x) => (x.id || x.code) === v);
                setUuPercent(p?.percent || 0);
              }}
              w={280}
            />
            <TextInput
              label="Gift code"
              value={giftCode}
              onChange={(e) => setGiftCode(e.currentTarget.value)}
              w={140}
            />
            <Button variant="light" onClick={applyGift}>
              Áp gift
            </Button>
          </Group>
          <Group grow>
            <Select
              label="Hình thức thanh toán (VP_ThuTien)"
              data={[
                { value: 'tien-mat', label: 'Tiền mặt' },
                { value: 'chuyen-khoan', label: 'Chuyển khoản' },
                { value: 'the', label: 'Thẻ' },
                ...(showVietQr ? [{ value: 'vietqr', label: 'VietQR (PayOS)' }] : []),
              ]}
              value={payMethod}
              onChange={setPayMethod}
            />
            <Select
              label="Quyển sổ (VP_ChonQuyenSo / VP_QuyenSo)"
              data={
                books.length
                  ? books.map((b) => ({ value: b.symbol, label: `${b.symbol} — ${b.name || 'Phiếu thu'} (đã dùng ${b.current_no}/${b.to_no})` }))
                  : [{ value: 'PT', label: 'PT — Phiếu thu' }]
              }
              value={quyenSo}
              onChange={setQuyenSo}
            />
          </Group>
          <Group justify="space-between">
            {share ? (
              <Text size="sm">
                BHYT {share.mucHuong}%{share.mucHuong !== share.mucHuongCard ? ` (dưới ${share.underPrice.toLocaleString('vi-VN')}₫ → 100%)` : ''} · Tổng chi phí{' '}
                {share.total.toLocaleString('vi-VN')}₫ · Quỹ BHYT {share.bhyt.toLocaleString('vi-VN')}₫ · Cùng chi trả {share.copay.toLocaleString('vi-VN')}₫ · Tự trả{' '}
                {share.selfPay.toLocaleString('vi-VN')}₫{share.phuThu ? ` · Phụ thu ${share.phuThu.toLocaleString('vi-VN')}₫` : ''}
              </Text>
            ) : null}
            <Text fw={700} size="lg">
              {share ? 'Người bệnh trả' : 'Tổng'}: {total.toLocaleString('vi-VN')} ₫
              {uuPercent > 0
                ? ` · sau ưu đãi ${applyUuDaiAmount(total, uuPercent).toLocaleString('vi-VN')}₫ (−${uuPercent}%)`
                : ''}
              {unpaid.length ? ` · còn ${unpaid.length} dòng chưa thu` : ' · đã thu đủ'}
              {advBal && advBal.balance > 0
                ? ` · trừ tạm ứng còn thu ${Math.max(0, applyUuDaiAmount(unpaidTotal, uuPercent) - advBal.balance).toLocaleString('vi-VN')}₫`
                : ''}
            </Text>
            <Group>
              <Button
                variant="default"
                disabled={!charges.some((c) => c.status === 'billed')}
                onClick={() => void refundPaid()}
              >
                Hoàn tiền (đã thu)
              </Button>
              <Button color="teal" disabled={!unpaid.length} onClick={() => ((payMethod || 'tien-mat') === 'tien-mat' ? setTinhTien(true) : void markPaid())}>
                Thu tiền / ghi sổ PT
              </Button>
              <TinhTienModal
                opened={tinhTien}
                thucThu={Math.max(0, applyUuDaiAmount(unpaidTotal, uuPercent) - (advBal?.balance || 0))}
                onClose={() => setTinhTien(false)}
                onAgree={() => {
                  setTinhTien(false);
                  void markPaid();
                }}
              />
              <Button
                variant="light"
                disabled={!encounter || !charges.some((c) => c.status === 'billed')}
                onClick={async () => {
                  if (!site || !encounter) return;
                  try {
                    const billed = charges.filter((c) => c.status === 'billed');
                    const b = await issueHddtStub(medplum, site, {
                      encounter,
                      amountVnd: share
                        ? billed.reduce((a, c) => a + (lineShare(c)?.patient ?? chargeAmountVnd(c)), 0)
                        : sumChargesVnd(billed),
                      patientDisplay: encounter.subject?.display,
                    });
                    showNotification({
                      color: 'teal',
                      title: 'HDDT stub (VP_XuatHDDT)',
                      message: b.code?.text || b.id,
                    });
                  } catch (err) {
                    showNotification({ color: 'red', message: (err as Error).message });
                  }
                }}
              >
                Xuất HDDT
              </Button>
            </Group>
          </Group>
        </Stack>
      )}

      {receipts.length > 0 && (
        <>
          <Text fw={600} mt="md">
            Sổ thu hôm nay
          </Text>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Số phiếu</Table.Th>
                <Table.Th>Loại</Table.Th>
                <Table.Th>BN</Table.Th>
                <Table.Th>Số tiền</Table.Th>
                <Table.Th>Trừ TU</Table.Th>
                <Table.Th>Tình trạng</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {receipts.map((r) => (
                <Table.Tr key={r.doc_number}>
                  <Table.Td>{r.doc_number}</Table.Td>
                  <Table.Td>
                    <Badge size="sm" variant="light">
                      {r.book_type || 'thu'}
                      {r.direction === 'O' ? ' ↓' : ''}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{r.patient_display || '—'}</Table.Td>
                  <Table.Td>{Number(r.amount).toLocaleString('vi-VN')} ₫</Table.Td>
                  <Table.Td>{Number(r.advance_used || 0) ? `${Number(r.advance_used).toLocaleString('vi-VN')} ₫` : ''}</Table.Td>
                  <Table.Td>
                    {r.status === 'cancelled' ? (
                      <Badge size="sm" color="red" title={r.cancel_reason || ''}>
                        Đã hủy: {r.cancel_reason}
                      </Badge>
                    ) : (
                      <Badge size="sm" color="teal" variant="light">
                        Đã thu
                      </Badge>
                    )}
                  </Table.Td>
                  <Table.Td>
                    {r.status !== 'cancelled' && r.id ? (
                      <Button size="compact-xs" color="red" variant="light" onClick={() => setCancelId(r.id)}>
                        Hủy phiếu
                      </Button>
                    ) : null}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </>
      )}

      {vpLimits && (
        <>
          <Title order={4} mt="md">
            Giới hạn chỉ định / nhóm in (VP_GioiHan* · NoInvoice · NhomIn)
          </Title>
          <Group grow align="flex-end">
            <NumberInput
              label="Max cùng DV/ngày"
              value={vpLimits.maxSameServicePerDay}
              onChange={(v) =>
                setVpLimits({
                  ...vpLimits,
                  maxSameServicePerDay: typeof v === 'number' ? v : vpLimits.maxSameServicePerDay,
                })
              }
              min={1}
            />
            <NumberInput
              label="Phút tối thiểu giữa 2 chỉ định"
              value={vpLimits.minMinutesBetween}
              onChange={(v) =>
                setVpLimits({
                  ...vpLimits,
                  minMinutesBetween: typeof v === 'number' ? v : vpLimits.minMinutesBetween,
                })
              }
              min={0}
            />
            <TextInput
              label="Nhóm in mặc định"
              value={vpLimits.nhomInDefault}
              onChange={(e) =>
                setVpLimits({ ...vpLimits, nhomInDefault: e.currentTarget.value })
              }
            />
            <Select
              label="NoInvoice"
              data={[
                { value: '0', label: 'Bắt buộc có HĐ/PT' },
                { value: '1', label: 'Cho phép không HĐ' },
              ]}
              value={vpLimits.allowNoInvoice ? '1' : '0'}
              onChange={(v) =>
                setVpLimits({ ...vpLimits, allowNoInvoice: v === '1' })
              }
            />
            <Button
              onClick={async () => {
                if (!site || !vpLimits) return;
                try {
                  const existing = vpBasicId
                    ? await medplum.readResource('Basic', vpBasicId)
                    : undefined;
                  const saved = await saveVpLimits(medplum, site, vpLimits, existing);
                  setVpBasicId(saved.id);
                  showNotification({ color: 'teal', message: 'Đã lưu giới hạn VP' });
                } catch (err) {
                  showNotification({ color: 'red', message: (err as Error).message });
                }
              }}
            >
              Lưu VP limits
            </Button>
          </Group>
        </>
      )}

      <Title order={4} mt="md">
        Khai báo CT ưu đãi (stub)
      </Title>
      <Group grow align="flex-end">
        <TextInput label="Mã CT" value={ctCode} onChange={(e) => setCtCode(e.currentTarget.value)} />
        <TextInput label="Tên" value={ctName} onChange={(e) => setCtName(e.currentTarget.value)} />
        <NumberInput label="% giảm" value={ctPercent} onChange={setCtPercent} min={0} max={100} />
        <TextInput label="Gift" value={ctGift} onChange={(e) => setCtGift(e.currentTarget.value)} />
        <Button
          onClick={async () => {
            if (!site) return;
            try {
              await saveUuDaiProgram(medplum, site, {
                code: ctCode,
                name: ctName,
                percent: Number(ctPercent) || 0,
                giftCode: ctGift,
              });
              showNotification({ color: 'teal', message: 'Đã lưu CT ưu đãi' });
              void reloadQueue();
            } catch (err) {
              showNotification({ color: 'red', message: (err as Error).message });
            }
          }}
        >
          Lưu CT
        </Button>
      </Group>
      <Text size="xs" c="dimmed">
        {programs.length} CT · His_DSUuDai / GiftCode
      </Text>
    </Stack>
  );
}
