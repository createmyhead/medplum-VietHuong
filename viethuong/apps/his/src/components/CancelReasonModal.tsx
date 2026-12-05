import { Alert, Button, Group, Modal, Text, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { cancelReceipt, getReceipt, performedServices, revertChargesAfterCancel, type Receipt } from '../lib/vien-phi';

/** Hộp "Lý do hủy" như WinSoft frmLyDoHuyPhieuThu: bắt buộc nhập lý do, Đồng ý / Đóng. */
export function ReasonModal(props: {
  opened: boolean;
  title: string;
  label?: string;
  warning?: React.ReactNode;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}): React.JSX.Element {
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    if (props.opened) {
      setReason('');
      setErr('');
    }
  }, [props.opened]);
  const ok = (): void => {
    if (!reason.trim()) {
      setErr('Vui lòng nhập lý do.');
      return;
    }
    props.onConfirm(reason.trim());
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={props.title} size="md" centered>
      {props.warning ? (
        <Alert color="orange" mb="sm">
          {props.warning}
        </Alert>
      ) : null}
      <Text size="sm" mb={4}>
        {props.label || 'Nhập lý do hủy:'}
      </Text>
      <Textarea
        autosize
        minRows={3}
        data-autofocus
        value={reason}
        onChange={(e) => setReason(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            ok();
          }
        }}
        error={err || undefined}
      />
      <Group justify="flex-end" mt="md">
        <Button variant="default" onClick={props.onClose}>
          Đóng
        </Button>
        <Button color="red" loading={props.busy} onClick={ok}>
          Đồng ý
        </Button>
      </Group>
    </Modal>
  );
}

/**
 * Hủy phiếu thu như WinSoft: chặn nếu DVKT trong phiếu đã thực hiện; lý do bắt buộc; server lưu người/giờ hủy;
 * sau khi hủy, các dòng đã thu trở về "chờ thu" (ChargeItem billable) và chỉ định khóa lại chờ thanh toán.
 */
export function CancelReceiptModal(props: { cskcbCode: string; receiptId?: string; onClose: () => void; onDone?: (r: Receipt) => void }): React.JSX.Element {
  const medplum = useMedplum();
  const [busy, setBusy] = useState(false);
  const [rc, setRc] = useState<Receipt>();
  const [performed, setPerformed] = useState<string[]>([]);
  useEffect(() => {
    setRc(undefined);
    setPerformed([]);
    if (!props.receiptId) return;
    void getReceipt(props.cskcbCode, props.receiptId).then(async (r) => {
      setRc(r);
      const ids = (r.lines || []).map((l) => l.chargeId).filter(Boolean) as string[];
      if (r.book_type === 'thu' && ids.length) setPerformed(await performedServices(medplum, ids));
    });
  }, [props.receiptId, props.cskcbCode, medplum]);

  const confirm = async (reason: string): Promise<void> => {
    if (!rc) return;
    if (performed.length) {
      showNotification({ color: 'red', message: `Những dịch vụ kỹ thuật sau đã thực hiện: ${performed.join(', ')}. Không được phép hoàn trả phiếu thu.` });
      return;
    }
    setBusy(true);
    try {
      const r = await cancelReceipt(props.cskcbCode, rc.id, reason);
      const ids = (rc.lines || []).map((l) => l.chargeId).filter(Boolean) as string[];
      const n = rc.book_type === 'thu' && ids.length ? await revertChargesAfterCancel(medplum, ids, reason, rc.doc_number) : 0;
      showNotification({ color: 'teal', title: `Đã hủy ${rc.doc_number}`, message: n ? `${n} dòng trở về chờ thu` : 'Đã lưu lý do hủy' });
      props.onDone?.(r);
      props.onClose();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ReasonModal
      opened={!!props.receiptId}
      title="Lý do hủy phiếu thu"
      label={rc ? `Phiếu ${rc.doc_number} · ${Number(rc.amount).toLocaleString('vi-VN')}đ · ${rc.patient_display || ''}` : 'Đang tải phiếu…'}
      warning={performed.length ? `Những dịch vụ kỹ thuật sau đã thực hiện: ${performed.join(', ')} — không được phép hoàn trả phiếu thu.` : undefined}
      busy={busy}
      onClose={props.onClose}
      onConfirm={(r) => void confirm(r)}
    />
  );
}
