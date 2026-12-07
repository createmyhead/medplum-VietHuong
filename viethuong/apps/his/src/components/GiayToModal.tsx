/**
 * Giấy tờ / biên bản của lượt khám (lib/giay-to): giấy ra viện, biên bản hội chẩn, tử vong, chứng nhận thương tích,
 * phiếu thử phản ứng thuốc, phiếu chăm sóc, lượng giá PHCN — lập, sửa, hủy, in (A4).
 */
import { Alert, Group, Modal, Select, Text, Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { Coverage, Encounter, Patient, Practitioner, Reference } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useState } from 'react';
import { BHYT_CARD_SYSTEM } from '../lib/bhyt';
import { GIAY_TO, GIAY_TO_BY, huyGiayTo, listGiayTo, renderGiayToHtml, saveGiayTo, type GiayTo, type GtDef } from '../lib/giay-to';
import type { ActiveSite } from '../lib/site';
import { WsGrid } from './winsoft-ui';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const localDt = (d = new Date()): string => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

/** In 1 giấy tờ: đọc hành chính người bệnh + thẻ BHYT để điền tiêu đề. */
export async function printGiayTo(medplum: ReturnType<typeof useMedplum>, site: ActiveSite, g: GiayTo): Promise<void> {
  const def = GIAY_TO_BY.get(g.loai);
  if (!def) return;
  let p: Patient | undefined;
  let cov: Coverage | undefined;
  if (g.patient?.startsWith('Patient/')) {
    [p, cov] = await Promise.all([
      medplum.readReference<Patient>({ reference: g.patient }).catch(() => undefined),
      (medplum.searchOne('Coverage', { beneficiary: g.patient, status: 'active' }) as Promise<Coverage | undefined>).catch(() => undefined),
    ]);
  }
  openPrintHtml(
    renderGiayToHtml(def, g, {
      siteName: site.organizationRef.display || '',
      hoTen: p?.name?.[0] ? formatHumanName(p.name[0]) : g.patientName || '',
      namSinh: p?.birthDate?.slice(0, 4),
      gioiTinh: p?.gender === 'male' ? 'Nam' : p?.gender === 'female' ? 'Nữ' : '',
      diaChi: p?.address?.[0]?.text || p?.address?.[0]?.line?.join(', '),
      maBn: g.patient?.split('/')[1]?.slice(0, 8).toUpperCase(),
      maThe: cov?.subscriberId || cov?.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value,
    })
  );
}

export function GiayToModal(props: { opened: boolean; onClose: () => void; site?: ActiveSite; encounter: Encounter; author?: Reference<Practitioner>; loai?: string }): React.JSX.Element {
  const medplum = useMedplum();
  const [list, setList] = useState<GiayTo[]>([]);
  const [cur, setCur] = useState<GiayTo>();
  const [err, setErr] = useState('');
  const encRef = `Encounter/${props.encounter.id}`;
  const load = useCallback(async () => {
    if (!props.site) return;
    try {
      setList(await listGiayTo(medplum, props.site, { encounter: encRef }));
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [encRef, medplum, props.site]);
  useEffect(() => {
    if (props.opened) {
      void load();
      setCur(undefined);
      setErr('');
    }
  }, [load, props.opened]);
  const moi = (loai: string): void => {
    const def = GIAY_TO_BY.get(loai) as GtDef;
    const data: Record<string, string> = {};
    for (const f of def.fields) if (f.t === 'datetime' && /thoi_gian$|ngay_ra/.test(f.k)) data[f.k] = localDt();
    if (loai === 'ra-vien' && props.encounter.period?.start) data.ngay_vao = localDt(new Date(props.encounter.period.start));
    if (loai === 'ra-vien' || loai === 'tu-vong' || loai === 'thuong-tich') data.chan_doan = props.encounter.reasonCode?.map((r) => r.text).filter(Boolean).join('; ') || '';
    if (loai.startsWith('ba-')) {
      const ld = props.encounter.reasonCode?.map((r) => r.text).filter(Boolean).join('; ') || '';
      data.ly_do = ld;
      data.chan_doan_ban_dau = ld;
    }
    setCur({ loai, data });
    setErr('');
  };
  useEffect(() => {
    if (props.opened && props.loai) moi(props.loai);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.opened, props.loai]);
  const def = cur ? GIAY_TO_BY.get(cur.loai) : undefined;
  const set = (k: string, v: string): void => setCur((c) => (c ? { ...c, data: { ...c.data, [k]: v } } : c));
  const save = async (): Promise<void> => {
    if (!props.site || !cur) return;
    try {
      const c = await saveGiayTo(medplum, cur, { site: props.site, encounter: props.encounter, author: props.author });
      showNotification({ color: 'teal', message: `Đã lưu ${def?.title.toLowerCase()}` });
      setCur({ ...cur, id: c.id, date: c.date, patient: c.subject?.reference, patientName: c.subject?.display });
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Giấy tờ - biên bản của lượt khám" size="xl">
      <Group align="flex-start" gap={8} wrap="nowrap">
        <div style={{ width: 300 }}>
          <Select size="xs" placeholder="Lập mới…" data={GIAY_TO.map((d) => ({ value: d.loai, label: d.title }))} value={null} onChange={(v) => v && moi(v)} mb={6} />
          <WsGrid
            height={340}
            rows={list as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r.id)}
            emptyText="Chưa có giấy tờ"
            onRowClick={(r) => setCur(r as unknown as GiayTo)}
            columns={[
              { field: 'loai', caption: 'Loại', width: 170, render: (r) => GIAY_TO_BY.get(String(r.loai))?.title || String(r.loai) },
              { field: 'date', caption: 'Ngày lập', width: 110 },
            ]}
          />
        </div>
        <div style={{ flex: 1 }}>
          {!def && <Text size="xs" c="dimmed">Chọn loại để lập mới, hoặc chọn giấy đã lập để xem / sửa / in.</Text>}
          {def && cur && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Text fw={700} size="sm" c="#15428b">{def.title}{cur.id ? '' : ' (mới)'}</Text>
              {def.fields.map((f) =>
                f.t === 'area' ? (
                  <Textarea key={f.k} size="xs" label={f.c} withAsterisk={f.req} autosize minRows={2} maxRows={6} value={cur.data[f.k] || ''} onChange={(e) => set(f.k, e.currentTarget.value)} />
                ) : f.t === 'select' ? (
                  <Select key={f.k} size="xs" label={f.c} withAsterisk={f.req} data={f.opts || []} value={cur.data[f.k] || null} onChange={(v) => set(f.k, v || '')} clearable />
                ) : (
                  <TextInput
                    key={f.k}
                    size="xs"
                    label={f.c}
                    withAsterisk={f.req}
                    type={f.t === 'datetime' ? 'datetime-local' : f.t === 'date' ? 'date' : f.t === 'number' ? 'number' : 'text'}
                    value={cur.data[f.k] || ''}
                    onChange={(e) => set(f.k, e.currentTarget.value)}
                  />
                )
              )}
              {err && <Alert color="red" p={6}><Text size="xs">{err}</Text></Alert>}
              <Group gap={4} justify="flex-end">
                {cur.id && (
                  <button
                    type="button"
                    style={{ ...BTN, color: '#c92a2a' }}
                    onClick={async () => {
                      if (!cur.id || !window.confirm('Hủy giấy tờ này?')) return;
                      await huyGiayTo(medplum, cur.id).catch((e: Error) => setErr(e.message));
                      setCur(undefined);
                      await load();
                    }}
                  >
                    Hủy
                  </button>
                )}
                {cur.id && props.site && (
                  <button type="button" style={BTN} onClick={() => void printGiayTo(medplum, props.site as ActiveSite, { ...cur, patient: cur.patient || props.encounter.subject?.reference, patientName: cur.patientName || props.encounter.subject?.display }).catch((e: Error) => setErr(e.message))}>
                    In
                  </button>
                )}
                <button type="button" style={BTN} onClick={() => void save()}>
                  Lưu
                </button>
              </Group>
            </div>
          )}
        </div>
      </Group>
    </Modal>
  );
}
