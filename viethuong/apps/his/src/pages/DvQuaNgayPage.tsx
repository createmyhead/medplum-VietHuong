/**
 * frmHis_DeleteDVKTKhongThucHien — xóa DVKT qua ngày chưa thực hiện.
 * Danh sách mã DVKT áp dụng: khai báo dùng chung /dmc/dv-xoa-qua-ngay. Màn này tìm chỉ định các ngày trước
 * còn mở, chưa thu tiền → chọn và hủy (ServiceRequest revoked, ChargeItem chưa thu → entered-in-error).
 */
import { Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { timDvQuaNgay, vnToday, xoaDvQuaNgay, type DvQuaNgay } from '../lib/dv-qua-ngay';

const BTN: React.CSSProperties = { height: 22, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');

export function DvQuaNgayPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(() => vnToday(new Date(Date.now() - 30 * 86400000)));
  const [rows, setRows] = useState<DvQuaNgay[]>();
  const [soMa, setSoMa] = useState(0);
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!site) return;
    setBusy(true);
    try {
      const r = await timDvQuaNgay(medplum, site, from);
      setRows(r.rows);
      setSoMa(r.soMa);
      setChon(new Set(r.rows.map((x) => x.srId)));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [from, medplum, site]);

  const xoa = async (): Promise<void> => {
    if (!site || !chon.size || !window.confirm(`Hủy ${chon.size} chỉ định qua ngày chưa thực hiện?`)) return;
    setBusy(true);
    try {
      const r = await xoaDvQuaNgay(medplum, site, [...chon]);
      showNotification({ color: 'teal', message: `Đã hủy ${r.xoa} chỉ định${r.boQua.length ? ` — bỏ qua: ${r.boQua.join('; ')}` : ''}` });
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <WsGroup
      title="Danh sách dịch vụ xóa qua ngày chưa thực hiện"
      right={
        <Group gap={4}>
          <span style={{ fontSize: 12 }}>Chỉ định từ ngày</span>
          <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
          <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>Lấy số liệu</button>
          <button type="button" style={{ ...BTN, color: '#c92a2a' }} disabled={busy || !chon.size} onClick={() => void xoa()}>Xóa đã chọn ({chon.size})</button>
          <Link to="/dmc/dv-xoa-qua-ngay" style={{ fontSize: 12 }}>Khai báo DVKT áp dụng</Link>
        </Group>
      }
    >
      {rows && soMa === 0 && <Text size="xs" c="orange">Chưa khai báo DVKT nào — vào "Khai báo DVKT áp dụng".</Text>}
      <WsGrid
        height="calc(100dvh - 160px)"
        rows={(rows || []) as unknown as Record<string, unknown>[]}
        rowKey={(r) => String(r.srId)}
        emptyText={rows ? 'Không có chỉ định quá ngày chưa thực hiện' : 'Bấm Lấy số liệu'}
        columns={[
          {
            field: 'chon',
            caption: '',
            width: 26,
            render: (r) => (
              <input
                type="checkbox"
                checked={chon.has(String(r.srId))}
                onChange={(e) => {
                  const s = new Set(chon);
                  if (e.target.checked) s.add(String(r.srId));
                  else s.delete(String(r.srId));
                  setChon(s);
                }}
              />
            ),
          },
          { field: 'ngay', caption: 'Ngày chỉ định', width: 90 },
          { field: 'hoTen', caption: 'Họ tên', width: 180 },
          { field: 'ma', caption: 'Mã DV', width: 90 },
          { field: 'ten', caption: 'Tên dịch vụ', width: 280 },
          { field: 'tien', caption: 'Thành tiền', width: 90, align: 'right', render: (r) => money(Number(r.tien)) },
        ]}
      />
    </WsGroup>
  );
}
