/** Đợt 6 — báo cáo dược trên dữ liệu HIS mới: /duoc/bao-cao/:kind (core /bc/*). */
import { Text } from '@mantine/core';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { BcReportView } from '../components/BcReportView';
import { useActiveSite } from '../hooks/useActiveSite';
import { BC_DUOC, bcDuoc, enrichToa } from '../lib/bao-cao-duoc';
import { listKho } from '../lib/danh-muc';

const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');

export function BaoCaoDuocPage(): React.JSX.Element {
  const { kind = 'ton-kha-dung' } = useParams();
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [khos, setKhos] = useState<{ code: string; name: string }[]>([]);
  useEffect(() => {
    if (code) listKho(code).then((k) => setKhos(k.map((x) => ({ code: x.code, name: x.name })))).catch(() => setKhos([]));
  }, [code]);
  return (
    <BcReportView
      kinds={BC_DUOC}
      kind={kind}
      basePath="/duoc/bao-cao"
      menuTitle="BÁO CÁO DƯỢC (HIS MỚI)"
      siteName={site?.organizationRef.display || ''}
      khos={khos}
      load={async (k, params) => {
        const r = await bcDuoc(code, k, params);
        if (k.kind === 'toa-khong-cap-phat' || k.kind === 'xuat-toa-bn') r.rows = await enrichToa(medplum, r.rows);
        return r;
      }}
      summary={(k, r) => {
        const t = (r.tong || {}) as Record<string, number | null>;
        if (k.kind === 'lai-suat')
          return (
            <Text size="xs" mb={4}>
              Tổng bán <b>{money(t.ban)}</b> · tổng mua <b>{money(t.mua)}</b> · lãi <b style={{ color: Number(t.lai) < 0 ? '#c00' : '#060' }}>{money(t.lai)}</b>
              {t.ty_le != null ? ` (${t.ty_le}%)` : ''}
              {' · '}
              {((r.theo_thang as { thang: string; lai: number }[]) || []).map((m) => `${m.thang.split('-').reverse().join('/')}: ${money(m.lai)}`).join(' · ')}
            </Text>
          );
        if (k.kind === 'ton-kha-dung')
          return <Text size="xs" mb={4}>Tổng tồn treo <b>{money(t.treo)}</b>{t.am ? <> · <b style={{ color: '#c00' }}>{t.am} thuốc khả dụng âm</b></> : null}</Text>;
        if (k.kind === 'ton-toi-thieu') return <Text size="xs" mb={4}><b style={{ color: '#c00' }}>{String(r.so_duoi ?? 0)}</b> thuốc dưới hạn mức tối thiểu</Text>;
        if (k.kind === 'han-dung') return <Text size="xs" mb={4}><b style={{ color: '#c00' }}>{String(r.het_han ?? 0)}</b> lô đã hết hạn · giá trị <b>{money(r.tong)}</b></Text>;
        if (k.kind === 'toa-khong-cap-phat') return <Text size="xs" mb={4}>{String(r.so_toa ?? 0)} toa · tổng tiền <b>{money(r.tong)}</b></Text>;
        return null;
      }}
    />
  );
}
