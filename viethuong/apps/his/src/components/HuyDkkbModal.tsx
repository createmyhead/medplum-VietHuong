/**
 * frmPopupCancelServiceDetail + KB_Huy_HoSoDKKB — xem bảng kê dịch vụ / thuốc / phí của lượt khám trước khi hủy hồ sơ ĐKKB.
 * Dòng đã thu tiền / đã có kết quả / đã cấp phát hoặc thẻ đang giữ → chặn hủy, ghi rõ lý do.
 */
import { Alert, Group, Modal, Text, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { cancelEncounterReg, loadBangKeHuyDkkb, type HuyDkkbDong } from '../lib/hsba-ops';
import type { ActiveSite } from '../lib/site';
import { LOAI_GIAY, listGiuThe } from '../lib/tiep-don';
import { WsGrid } from './winsoft-ui';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const LOAI: Record<HuyDkkbDong['loai'], string> = { 'dich-vu': 'Dịch vụ', thuoc: 'Thuốc', phi: 'Phí khác' };
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');

export function HuyDkkbModal(props: { site: ActiveSite; encounter: Encounter; onClose: () => void; onDone: (e: Encounter) => void }): React.JSX.Element {
  const medplum = useMedplum();
  const [rows, setRows] = useState<HuyDkkbDong[]>();
  const [giu, setGiu] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    void (async () => {
      try {
        setRows(await loadBangKeHuyDkkb(medplum, props.site, props.encounter));
        if (props.site.cskcbCode) {
          const g = await listGiuThe(props.site.cskcbCode, { trangThai: 'dang-giu', encounter: `Encounter/${props.encounter.id}` }).catch(() => ({ rows: [] }));
          setGiu(g.rows.map((r) => LOAI_GIAY[r.loai]));
        }
      } catch (e) {
        setErr((e as Error).message);
      }
    })();
  }, [medplum, props.site, props.encounter]);
  const chan = (rows || []).filter((r) => r.chan);
  const tong = (rows || []).reduce((s, r) => s + r.tien, 0);
  const huy = async (): Promise<void> => {
    setBusy(true);
    try {
      const u = await cancelEncounterReg(medplum, props.site, props.encounter, reason, { dangGiuThe: giu });
      showNotification({ color: 'teal', message: `Đã hủy ĐKKB (${rows?.length || 0} dòng bảng kê)` });
      props.onDone(u);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal opened onClose={props.onClose} title="Hủy hồ sơ đăng ký khám bệnh — chi tiết dịch vụ" size="xl">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {!rows && !err && <Text size="xs">Đang tải bảng kê…</Text>}
        {rows && (
          <WsGrid
            height={260}
            rows={rows as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r.ref)}
            emptyText="Lượt khám chưa có dịch vụ / thuốc / phí"
            columns={[
              { field: 'loai', caption: 'Loại', width: 70, render: (r) => LOAI[r.loai as HuyDkkbDong['loai']] },
              { field: 'ten', caption: 'Tên dịch vụ / thuốc', width: 260 },
              { field: 'sl', caption: 'SL', width: 45, align: 'right' },
              { field: 'tien', caption: 'Thành tiền', width: 90, align: 'right', render: (r) => money(Number(r.tien)) },
              { field: 'trangThai', caption: 'Trạng thái', width: 80 },
              { field: 'daThu', caption: 'Đã thu', width: 50, align: 'center' },
              { field: 'chan', caption: 'Không hủy được vì', width: 200, render: (r) => <span style={{ color: '#c92a2a' }}>{String(r.chan || '')}</span> },
            ]}
          />
        )}
        {rows && <Text size="xs" ta="right">Tổng: <b>{money(tong)}</b> đ — {rows.length} dòng</Text>}
        {giu.length > 0 && <Alert color="orange" p={6}><Text size="xs">Đang giữ {giu.join(', ')} — trả thẻ trước khi hủy.</Text></Alert>}
        {chan.length > 0 && <Alert color="red" p={6}><Text size="xs">Có {chan.length} dòng không hủy được — xử lý (hoàn tiền / hoàn thuốc) trước.</Text></Alert>}
        {err && <Alert color="red" p={6}><Text size="xs">{err}</Text></Alert>}
        <Textarea size="xs" label="Lý do hủy" value={reason} onChange={(e) => setReason(e.currentTarget.value)} autosize minRows={2} />
        <Group justify="flex-end" gap={4}>
          <button type="button" style={BTN} onClick={props.onClose}>Đóng</button>
          <button type="button" style={{ ...BTN, color: '#c92a2a' }} disabled={busy || !rows || chan.length > 0 || giu.length > 0 || !reason.trim()} onClick={() => void huy()}>
            Hủy hồ sơ ĐKKB
          </button>
        </Group>
      </div>
    </Modal>
  );
}
