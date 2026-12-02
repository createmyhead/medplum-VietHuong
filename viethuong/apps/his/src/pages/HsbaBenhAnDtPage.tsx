import { Alert, Badge, Box, Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  htmlOfDoc,
  loadEmrData,
  loadSignedEmr,
  renderBenhAnHtml,
  saveSignedEmr,
  sha256Hex,
  signedEncounterIds,
  vnDateTime,
  type EmrData,
  type SignedEmr,
} from '../lib/emr-document';
import { emrSign, emrSigner, emrVerify, type EmrCertInfo } from '../lib/legacy-api';

/**
 * HSBA › Bệnh án điện tử (TT 13/2025/TT-BYT): xem bệnh án ngoại trú dựng từ dữ liệu lượt khám,
 * bác sĩ ký số bằng chứng thư cá nhân, kiểm tra chữ ký / tính toàn vẹn.
 */
type Row = { id: string; hoTen: string; ngay: string; nguon: string; ky: string };
const COLS: WsColumn<Row>[] = [
  { field: 'ngay', caption: 'Ngày khám', width: 112 },
  { field: 'hoTen', caption: 'Họ tên', width: 180 },
  { field: 'nguon', caption: 'Nguồn', width: 62 },
  { field: 'ky', caption: 'Bệnh án', width: 78 },
];
const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };

type Verify = { ok: boolean; error?: string; signer?: string; signedAt?: string; cert?: EmrCertInfo; changedSince?: boolean };

export function HsbaBenhAnDtPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(iso(new Date()));
  const [to, setTo] = useState(iso(new Date()));
  const [encs, setEncs] = useState<Encounter[]>([]);
  const [signedSet, setSignedSet] = useState<Set<string>>(new Set());
  const [selId, setSelId] = useState<string>();
  const [data, setData] = useState<EmrData>();
  const [html, setHtml] = useState('');
  const [signed, setSigned] = useState<SignedEmr>();
  const [verify, setVerify] = useState<Verify>();
  const [busy, setBusy] = useState<string>();
  const [signer, setSigner] = useState<Awaited<ReturnType<typeof emrSigner>>>();
  const siteInfo = { name: site?.organizationRef.display || '', code: site?.cskcbCode };

  useEffect(() => {
    emrSigner()
      .then(setSigner)
      .catch((e: Error) => setSigner({ ok: false, configured: false, error: e.message }));
  }, []);

  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    setBusy('Đang tải...');
    try {
      const params = new URLSearchParams();
      params.append('date', `ge${from}T00:00:00+07:00`);
      params.append('date', `le${to}T23:59:59+07:00`);
      params.append('_compartment', `Organization/${site.organizationId}`);
      params.append('_sort', '-date');
      params.append('_count', '300');
      const list = await medplum.searchResources('Encounter', params);
      setEncs(list);
      setSignedSet(await signedEncounterIds(medplum, list.map((e) => e.id as string)));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  }, [medplum, site?.organizationId, from, to]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site?.organizationId]);

  const checkSignature = async (s: SignedEmr, currentHtml?: string): Promise<void> => {
    if (!s.jws) {
      setVerify({ ok: false, error: 'Không thấy chữ ký kèm bệnh án' });
      return;
    }
    const docHtml = htmlOfDoc(s.doc);
    const r = await emrVerify(s.jws, await sha256Hex(docHtml));
    setVerify({
      ok: r.ok,
      error: r.error,
      signer: r.payload?.signer,
      signedAt: r.payload?.signedAt,
      cert: r.cert,
      // Dữ liệu lượt khám đã sửa sau khi ký (bệnh án dựng lại khác bản đã ký) → cần ký lại
      changedSince: currentHtml != null && (await sha256Hex(currentHtml)) !== (await sha256Hex(docHtml)),
    });
  };

  const open = async (id: string): Promise<void> => {
    if (!site) return;
    setSelId(id);
    setVerify(undefined);
    setBusy('Đang dựng bệnh án...');
    try {
      const d = await loadEmrData(medplum, id);
      const h = renderBenhAnHtml(d, siteInfo);
      setData(d);
      setHtml(h);
      const s = await loadSignedEmr(medplum, id);
      setSigned(s);
      if (s) await checkSignature(s, h);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const sign = async (): Promise<void> => {
    if (!site?.cskcbCode || !data || !html) return;
    if (!window.confirm(`Ký số bệnh án ngoại trú của ${data.encounter.subject?.display || ''} bằng chứng thư của bạn?\nSau khi ký, nội dung được khóa; sửa dữ liệu phải ký lại bản mới.`)) return;
    setBusy('Đang ký số...');
    try {
      const r = await emrSign(site.cskcbCode, await sha256Hex(html), `Encounter/${data.encounter.id}`, 'Bệnh án ngoại trú');
      if (!r.ok || !r.jws || !r.signedAt) throw new Error(r.error || 'Ký số thất bại');
      const s = await saveSignedEmr(medplum, site, data, html, {
        jws: r.jws,
        signedAt: r.signedAt,
        signer: signer?.email || '',
        certSubject: r.cert?.subject?.split('\n').find((x) => x.startsWith('CN='))?.slice(3),
      });
      setSigned(s);
      setSignedSet((x) => new Set([...x, data.encounter.id as string]));
      await checkSignature(s, html);
      showNotification({ color: 'teal', message: 'Đã ký số bệnh án' });
    } catch (e) {
      showNotification({ color: 'red', title: 'Ký số', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const rows: Row[] = encs.map((e) => ({
    id: e.id as string,
    hoTen: e.subject?.display || '',
    ngay: vnDateTime(e.period?.start),
    nguon: e.meta?.tag?.some((t) => t.code === 'winsoft') ? 'WinSoft' : 'HIS',
    ky: signedSet.has(e.id as string) ? '✔ Đã ký' : 'Chưa ký',
  }));
  const shown = signed && !verify?.changedSince ? htmlOfDoc(signed.doc) : html;
  const cn = (subject?: string): string => subject?.split('\n').find((x) => x.startsWith('CN='))?.slice(3) || subject || '';

  return (
    <Box style={{ display: 'flex', gap: 4, minWidth: 1150, height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 40px)', minHeight: 560 }}>
      <WsGroup title="Lượt khám" style={{ width: 460, flex: 'none' }} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 4 }}>
        <div style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          Từ <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /> đến <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <button type="button" style={BTN} onClick={() => void load()}>
            Xem
          </button>
        </div>
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid columns={COLS} rows={rows} height="100%" rowKey={(r) => r.id} selectedKey={selId} onRowClick={(r) => void open(r.id)} emptyText={busy || 'Không có lượt khám (đồng bộ HSBA nếu dữ liệu ở WinSoft)'} />
        </Box>
        <Text size="xs" c={signer?.configured ? (signer.expired ? 'red' : 'teal.8') : 'orange.8'}>
          {signer?.configured
            ? `Chứng thư của bạn: ${cn(signer.subject)} · hạn ${signer.validTo}${signer.expired ? ' (HẾT HẠN)' : ''}`
            : `Ký số: ${signer?.error || 'đang kiểm tra...'}`}
        </Text>
      </WsGroup>
      <WsGroup
        title="Bệnh án ngoại trú"
        style={{ flex: 1, minWidth: 0 }}
        bodyStyle={{ display: 'flex', flexDirection: 'column', padding: 4, gap: 4 }}
        right={
          signed ? (
            <Badge size="sm" color={verify?.ok ? (verify.changedSince ? 'orange' : 'teal') : 'red'} variant="light">
              {verify?.ok ? (verify.changedSince ? 'Đã ký · dữ liệu đã thay đổi' : 'Đã ký số · toàn vẹn') : 'Chữ ký lỗi'}
            </Badge>
          ) : data ? (
            <Badge size="sm" color="gray" variant="light">
              Chưa ký
            </Badge>
          ) : null
        }
      >
        {data ? (
          <>
            <Group gap={6}>
              <button type="button" style={BTN} onClick={() => void sign()} disabled={!!busy || !signer?.configured || signer.expired}>
                {signed ? 'Ký lại (bản mới)' : 'Ký số'}
              </button>
              <button type="button" style={BTN} onClick={() => openPrintHtml(shown.replace('</body>', '<script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body>'))}>
                In
              </button>
              {signed ? (
                <button type="button" style={BTN} onClick={() => void checkSignature(signed, html)}>
                  Kiểm tra chữ ký
                </button>
              ) : null}
              {busy ? (
                <Text size="xs" c="dimmed">
                  {busy}
                </Text>
              ) : null}
            </Group>
            {verify ? (
              <Alert p={6} color={verify.ok ? (verify.changedSince ? 'orange' : 'teal') : 'red'}>
                <Text size="xs">
                  {verify.ok
                    ? `Ký số bởi ${verify.signer} (${cn(verify.cert?.subject)}) lúc ${vnDateTime(verify.signedAt)} · chứng thư do ${cn(verify.cert?.issuer)} cấp, hạn ${verify.cert?.validTo} · nội dung đúng như lúc ký.`
                    : `Chữ ký không hợp lệ: ${verify.error}`}
                  {verify.changedSince
                    ? ' Dữ liệu lượt khám đã thay đổi sau khi ký — đang hiện BẢN ĐÃ KÝ; bấm "Ký lại" để ký bản theo dữ liệu mới.'
                    : ''}
                </Text>
              </Alert>
            ) : null}
            <iframe title="Bệnh án" srcDoc={shown} style={{ flex: 1, minHeight: 0, border: '1px solid #c5d3e8', background: '#fff' }} />
          </>
        ) : (
          <Text c="dimmed" p="md">
            {busy || 'Chọn một lượt khám bên trái.'}
          </Text>
        )}
      </WsGroup>
    </Box>
  );
}
