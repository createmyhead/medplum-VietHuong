/**
 * frmVP_TinhTien — THANH TOÁN TIỀN: thực thu, nhận tiền mặt, hoàn trả (tiền thối lại cho khách).
 * Mở trước khi ghi phiếu thu tiền mặt ở /thu-ngan; Đồng ý = ghi phiếu thu.
 */
import { Modal, Text } from '@mantine/core';
import React, { useEffect, useRef, useState } from 'react';
import { parseTien, tienHoanTra } from '../lib/tinh-tien';

const BTN: React.CSSProperties = { height: 27, minWidth: 80, fontSize: 13, cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');


export function TinhTienModal(props: { opened: boolean; thucThu: number; onClose: () => void; onAgree: () => void }): React.JSX.Element {
  const [nhan, setNhan] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (props.opened) {
      setNhan(String(Math.round(props.thucThu)));
      setTimeout(() => ref.current?.select(), 50);
    }
  }, [props.opened, props.thucThu]);
  const hoan = tienHoanTra(props.thucThu, parseTien(nhan));
  const ok = hoan >= 0;
  const row = (label: string, value: React.ReactNode): React.JSX.Element => (
    <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr 36px', alignItems: 'center', gap: 6, marginBottom: 6 }}>
      <span style={{ textAlign: 'right', fontSize: 14 }}>{label}</span>
      {value}
      <span style={{ fontSize: 12 }}>VNĐ</span>
    </div>
  );
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="THANH TOÁN TIỀN" size={420} centered>
      {row('Thực thu :', <b style={{ fontSize: 18, color: '#15428b', textAlign: 'right' }}>{money(props.thucThu)}</b>)}
      {row(
        'Nhận tiền mặt :',
        <input
          ref={ref}
          value={nhan}
          onChange={(e) => setNhan(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && ok) props.onAgree();
          }}
          style={{ height: 28, fontSize: 16, textAlign: 'right', border: '1px solid #a5acb5', padding: '0 6px' }}
        />
      )}
      {row('Hoàn trả :', <b style={{ fontSize: 18, color: ok ? '#2b8a3e' : '#c92a2a', textAlign: 'right' }}>{money(hoan)}</b>)}
      {!ok && <Text size="xs" c="red" ta="right">Khách đưa thiếu {money(-hoan)} VNĐ</Text>}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, marginTop: 8 }}>
        <button type="button" style={BTN} disabled={!ok} onClick={props.onAgree}>Đồng ý</button>
        <button type="button" style={BTN} onClick={props.onClose}>Thoát</button>
      </div>
    </Modal>
  );
}
