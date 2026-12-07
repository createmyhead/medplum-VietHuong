/**
 * Hộp thoại khám bệnh như WinSoft (đợt 4c) — dữ liệu Medplum của cơ sở:
 *  IcdPickerModal    frmKB_ViewChiTiet_ICD10_ICD10KT — chọn ICD10 chính + ICD10 kèm theo (danh mục Diagnosis WinSoft, chỉ đọc)
 *  ToaCuModal        frmHis_XemToaThuocCu_YHCT — toa thuốc cũ (tây y / đông y), Copy toa vào lượt khám hiện tại
 *  CongNoBnModal     frmHis_ViewDeptOfPatient — chi tiết nợ dịch vụ - thuốc, "Tổng tiền chưa thanh toán"
 *  ContentModal      frmKB_ViewContent — nhập / xem nội dung (lý do hủy…), Đồng ý / Thoát
 *  PhieuDieuTriModal phiếu điều trị + frmKB_PhieuDieuTri_DSDaNhap (cảnh báo trùng ngày giờ, chọn phiếu đã nhập)
 */
import { Alert, Box, Button, Group, Modal, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MedplumClient } from '@medplum/core';
import type { AllergyIntolerance, ChargeItem, ClinicalImpression, Condition, Encounter, MedicationRequest, Patient, Practitioner, Reference } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useMemo, useState } from 'react';
import { chargeAmountVnd } from '../lib/bhyt-share';
import { addAllergy, DI_UNG_LOAI, diUngLoaiOf, icdSelectData, inactivateAllergy, isAllergyActive, listAllAllergies, type DiUngLoai } from '../lib/clinical';
import { dmList } from '../lib/dm-chung';
import { duocDmWinsoft } from '../lib/legacy-api';
import { LOAI_BENH, loadTienSu, saveBanThan, saveGiaDinh, xoaBanThan, xoaGiaDinh, type TsBanThan, type TsGiaDinh } from '../lib/tien-su';
import type { ActiveSite } from '../lib/site';
import { siteMeta } from '../lib/site-meta';
import { WsGrid } from './winsoft-ui';

const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
export const ICD10_SYSTEM = 'http://hl7.org/fhir/sid/icd-10';
export const DX_ROLE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/chan-doan-vai-tro';

// ---------------- ICD10 ----------------
export type IcdItem = { code: string; name: string; chapter?: string; explain?: string; notMain?: boolean };
let icdCache: Promise<IcdItem[]> | undefined;
/** Danh mục ICD10 (WinSoft Diagnosis, chỉ SELECT qua gateway); không kết nối được → danh sách thường gặp. */
export function loadIcd10(cskcb: string): Promise<IcdItem[]> {
  icdCache ||= duocDmWinsoft(cskcb, 'icd10')
    .then((r) => {
      if (!r.ok || !r.rows?.length) throw new Error(r.error || 'empty');
      return r.rows.map((x) => ({ code: String(x.code), name: String(x.name || ''), chapter: x.chapter as string | undefined, explain: x.explain as string | undefined, notMain: Number(x.not_main) === 1 }));
    })
    .catch(() => {
      icdCache = undefined;
      return icdSelectData().map((i) => ({ code: i.value, name: i.label.split(' — ').slice(1).join(' — ') }));
    });
  return icdCache;
}

/** Ghi chẩn đoán (Condition) — vai trò chính / kèm theo. */
export async function addDiagnoses(
  medplum: MedplumClient,
  site: ActiveSite,
  encounter: Encounter,
  items: { code: string; name: string; role: 'chinh' | 'kem-theo' }[]
): Promise<Condition[]> {
  if (!encounter.subject) throw new Error('Encounter thiếu bệnh nhân');
  const out: Condition[] = [];
  for (const i of items) {
    out.push(
      await medplum.createResource<Condition>({
        resourceType: 'Condition',
        clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: 'active' }] },
        category: [{ coding: [{ system: DX_ROLE_SYSTEM, code: i.role, display: i.role === 'chinh' ? 'Bệnh chính' : 'Bệnh kèm theo' }] }],
        code: { coding: [{ system: ICD10_SYSTEM, code: i.code.toUpperCase(), display: i.name || undefined }], text: i.name || i.code.toUpperCase() },
        subject: encounter.subject,
        encounter: { reference: `Encounter/${encounter.id}` },
        meta: siteMeta(site),
      })
    );
  }
  return out;
}

export function IcdPickerModal(props: {
  opened: boolean;
  cskcb: string;
  onClose: () => void;
  onAccept: (v: { main?: IcdItem; kt: IcdItem[] }) => void;
}): React.JSX.Element {
  const [all, setAll] = useState<IcdItem[]>([]);
  const [q, setQ] = useState('');
  const [main, setMain] = useState<IcdItem>();
  const [kt, setKt] = useState<IcdItem[]>([]);
  const [target, setTarget] = useState<'main' | 'kt'>('main');
  useEffect(() => {
    if (props.opened && props.cskcb) void loadIcd10(props.cskcb).then(setAll);
  }, [props.opened, props.cskcb]);
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = t ? all.filter((i) => i.code.toLowerCase().startsWith(t) || i.name.toLowerCase().includes(t)) : all;
    return list.slice(0, 300) as (IcdItem & Record<string, unknown>)[];
  }, [all, q]);
  const pick = (i: IcdItem): void => {
    if (target === 'main') {
      if (i.notMain) {
        showNotification({ color: 'orange', message: `${i.code} không dùng làm bệnh chính (QĐ BHYT) — chọn làm bệnh kèm theo` });
        return;
      }
      setMain(i);
      setKt((k) => k.filter((x) => x.code !== i.code));
      setTarget('kt');
    } else if (i.code !== main?.code && !kt.some((x) => x.code === i.code)) {
      if (kt.length >= 12) {
        showNotification({ color: 'orange', message: 'Tối đa 12 mã bệnh kèm theo (MA_BENH_KT)' });
        return;
      }
      setKt((k) => [...k, i]);
    }
  };
  const reset = (): void => {
    setMain(undefined);
    setKt([]);
    setTarget('main');
    setQ('');
  };
  return (
    <Modal opened={props.opened} onClose={() => (reset(), props.onClose())} size={1063} title="Chẩn đoán ICD10">
      <Group align="flex-start" wrap="nowrap">
        <Stack gap={4} style={{ flex: 1 }}>
          <TextInput size="xs" placeholder="Gõ mã hoặc tên bệnh…" value={q} onChange={(e) => setQ(e.currentTarget.value)} autoFocus />
          <WsGrid
            height={400}
            rows={rows}
            rowKey={(r) => r.code}
            onRowDoubleClick={pick}
            columns={[
              { field: 'code', caption: 'Mã ICD10', width: 80 },
              { field: 'name', caption: 'Tên bệnh', width: 420 },
              { field: 'chapter', caption: 'Chương', width: 60 },
              { field: 'explain', caption: 'Ghi chú', width: 140 },
            ]}
            emptyText="Đang tải danh mục ICD10…"
          />
          <Text size="xs" c="dimmed">
            Bấm đúp để chọn vào ô {target === 'main' ? 'ICD10 (bệnh chính)' : 'ICD10 KT (kèm theo)'} · {all.length} mã
          </Text>
        </Stack>
        <Stack w={330} gap={6}>
          <Box onClick={() => setTarget('main')} style={{ border: `2px solid ${target === 'main' ? '#1c7ed6' : '#ccc'}`, padding: 6, cursor: 'pointer' }}>
            <Text size="sm" fw={700}>
              ICD10:
            </Text>
            <Text size="sm">{main ? `${main.code} — ${main.name}` : '(chưa chọn)'}</Text>
          </Box>
          <Box onClick={() => setTarget('kt')} style={{ border: `2px solid ${target === 'kt' ? '#1c7ed6' : '#ccc'}`, padding: 6, cursor: 'pointer', minHeight: 200 }}>
            <Text size="sm" fw={700}>
              ICD10 KT:
            </Text>
            {kt.map((k) => (
              <Group key={k.code} gap={4} justify="space-between" wrap="nowrap">
                <Text size="xs">
                  {k.code} — {k.name}
                </Text>
                <Button size="compact-xs" variant="subtle" color="red" onClick={() => setKt((x) => x.filter((y) => y.code !== k.code))}>
                  ✕
                </Button>
              </Group>
            ))}
          </Box>
          <Group justify="flex-end">
            <Button
              size="xs"
              disabled={!main && !kt.length}
              onClick={() => {
                props.onAccept({ main, kt });
                reset();
              }}
            >
              Đồng Ý
            </Button>
            <Button size="xs" variant="default" onClick={() => (reset(), props.onClose())}>
              Thoát
            </Button>
          </Group>
        </Stack>
      </Group>
    </Modal>
  );
}

// ---------------- Toa thuốc cũ ----------------
const TOA_LOAI_SYSTEM_HINT = /dong-y|đông y|yhct/i;
const isDongY = (m: MedicationRequest): boolean =>
  !!m.category?.some((c) => c.coding?.some((x) => TOA_LOAI_SYSTEM_HINT.test(`${x.code} ${x.display}`)) || TOA_LOAI_SYSTEM_HINT.test(c.text || ''));

export function ToaCuModal(props: {
  opened: boolean;
  patient?: Reference;
  encounter?: Encounter;
  site?: ActiveSite;
  onClose: () => void;
  onCopied: (created: MedicationRequest[]) => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const [list, setList] = useState<{ enc: string; date: string; meds: MedicationRequest[] }[]>([]);
  const [sel, setSel] = useState<string>();
  const [dongY, setDongY] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!props.opened || !props.patient?.reference || !props.site?.organizationId) return;
    medplum
      .searchResources('MedicationRequest', { subject: props.patient.reference, _compartment: `Organization/${props.site.organizationId}`, _sort: '-authoredon', _count: 300 })
      .then((meds) => {
        const by = new Map<string, MedicationRequest[]>();
        for (const m of meds) {
          const e = m.encounter?.reference || '';
          if (!e || e === `Encounter/${props.encounter?.id}` || m.status === 'cancelled' || m.status === 'entered-in-error') continue;
          by.set(e, [...(by.get(e) || []), m]);
        }
        const out = [...by.entries()].map(([enc, ms]) => ({ enc, date: (ms[0].authoredOn || ms[0].meta?.lastUpdated || '').slice(0, 10), meds: ms }));
        setList(out);
        setSel(out[0]?.enc);
      })
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, [medplum, props.opened, props.patient?.reference, props.site?.organizationId, props.encounter?.id]);
  const shown = list.filter((t) => !dongY || t.meds.some(isDongY));
  const cur = shown.find((t) => t.enc === sel) || shown[0];
  const lines = (cur?.meds || []).filter((m) => !dongY || isDongY(m));
  const copy = async (): Promise<void> => {
    if (!cur || !props.encounter?.id || !props.site) return;
    if (props.encounter.status === 'finished') {
      showNotification({ color: 'red', message: 'Hồ sơ đã khóa — không copy toa' });
      return;
    }
    setBusy(true);
    try {
      const created: MedicationRequest[] = [];
      for (const m of lines) {
        created.push(
          await medplum.createResource<MedicationRequest>({
            resourceType: 'MedicationRequest',
            status: 'active',
            intent: 'order',
            category: m.category,
            medicationCodeableConcept: m.medicationCodeableConcept,
            medicationReference: m.medicationReference,
            subject: props.encounter.subject as Reference<Patient>,
            encounter: { reference: `Encounter/${props.encounter.id}` },
            authoredOn: new Date().toISOString(),
            dosageInstruction: m.dosageInstruction,
            dispenseRequest: m.dispenseRequest,
            note: [...(m.note || []), { text: `Copy toa cũ ${cur.date}` }],
            meta: siteMeta(props.site),
          })
        );
      }
      showNotification({ color: 'teal', message: `Đã copy ${created.length} thuốc từ toa ${cur.date} — kiểm tra lại cảnh báo & thu tiền` });
      props.onCopied(created);
      props.onClose();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} size={1012} title="Toa thuốc cũ">
      <Group align="flex-start" wrap="nowrap">
        <Stack gap={2} w={200}>
          <label style={{ fontSize: 12 }}>
            <input type="checkbox" checked={dongY} onChange={(e) => setDongY(e.target.checked)} /> Chỉ toa đông y (YHCT)
          </label>
          {shown.map((t) => (
            <Box key={t.enc} onClick={() => setSel(t.enc)} style={{ padding: 4, cursor: 'pointer', fontSize: 12, background: cur?.enc === t.enc ? '#dbe6f5' : undefined, borderBottom: '1px solid #eee' }}>
              {t.date.split('-').reverse().join('/')} · {t.meds.length} thuốc
            </Box>
          ))}
          {!shown.length ? <Text size="xs" c="dimmed">Không có toa cũ</Text> : null}
        </Stack>
        <Box style={{ flex: 1 }}>
          <WsGrid
            height={300}
            rows={lines as (MedicationRequest & Record<string, unknown>)[]}
            rowKey={(r) => r.id as string}
            columns={[
              { field: 'ten', caption: 'Tên thuốc', width: 300, render: (r) => r.medicationCodeableConcept?.text || r.medicationCodeableConcept?.coding?.[0]?.display || '' },
              { field: 'lieu', caption: 'Liều dùng', width: 280, render: (r) => r.dosageInstruction?.[0]?.text || '' },
              { field: 'sl', caption: 'SL', width: 60, align: 'right', render: (r) => String(r.dispenseRequest?.quantity?.value ?? '') },
              { field: 'loai', caption: 'Loại', width: 80, render: (r) => (isDongY(r) ? 'Đông y' : 'Tây y') },
            ]}
          />
          <Group justify="flex-end" mt={6}>
            <Button size="xs" loading={busy} disabled={!lines.length || !props.encounter?.id} onClick={() => void copy()}>
              Copy toa
            </Button>
            <Button size="xs" variant="default" onClick={props.onClose}>
              Thoát
            </Button>
          </Group>
        </Box>
      </Group>
    </Modal>
  );
}

// ---------------- Nợ dịch vụ - thuốc ----------------
export async function unpaidCharges(medplum: MedplumClient, site: ActiveSite, patientRef: string): Promise<ChargeItem[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('ChargeItem', { subject: patientRef, status: 'billable', _compartment: `Organization/${site.organizationId}`, _count: 500 });
}

export function CongNoBnModal(props: { opened: boolean; site?: ActiveSite; patientRef?: string; patientName?: string; onClose: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const [rows, setRows] = useState<ChargeItem[]>([]);
  useEffect(() => {
    if (props.opened && props.site && props.patientRef)
      unpaidCharges(medplum, props.site, props.patientRef)
        .then(setRows)
        .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, [medplum, props.opened, props.site, props.patientRef]);
  const total = rows.reduce((a, c) => a + chargeAmountVnd(c), 0);
  return (
    <Modal opened={props.opened} onClose={props.onClose} size={749} title={`Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân ${props.patientName || ''}`}>
      <WsGrid
        height={200}
        rows={rows as (ChargeItem & Record<string, unknown>)[]}
        rowKey={(r) => r.id as string}
        columns={[
          { field: 'ngay', caption: 'Ngày', width: 80, render: (r) => (r.occurrenceDateTime || r.enteredDate || r.meta?.lastUpdated || '').slice(0, 10).split('-').reverse().join('/') },
          { field: 'ten', caption: 'Dịch vụ / thuốc', width: 330, render: (r) => r.code?.text || r.code?.coding?.[0]?.display || '' },
          { field: 'sl', caption: 'SL', width: 50, align: 'right', render: (r) => String(r.quantity?.value ?? 1) },
          { field: 'tien', caption: 'Thành tiền', width: 110, align: 'right', render: (r) => money(chargeAmountVnd(r)) },
          { field: 'luot', caption: 'Lượt khám', width: 110, render: (r) => (r.context?.reference || '').split('/')[1]?.slice(0, 8) || '' },
        ]}
        emptyText="Không còn nợ"
      />
      <Group justify="space-between" mt={6}>
        <Text fw={700} c={total ? 'red' : 'teal'}>
          Tổng tiền chưa thanh toán : {money(total)} đ
        </Text>
        <Button size="xs" variant="default" onClick={props.onClose}>
          Thoát
        </Button>
      </Group>
    </Modal>
  );
}

// ---------------- Nội dung / lý do ----------------
export function ContentModal(props: {
  opened: boolean;
  title?: string;
  label?: string;
  initial?: string;
  required?: boolean;
  readOnly?: boolean;
  onClose: () => void;
  onAgree?: (text: string) => void | Promise<void>;
}): React.JSX.Element {
  const [text, setText] = useState(props.initial || '');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (props.opened) setText(props.initial || '');
  }, [props.opened, props.initial]);
  return (
    <Modal opened={props.opened} onClose={props.onClose} size={619} title={props.title || 'Lý do hủy.'}>
      <Stack gap={6}>
        <Textarea label={props.label || 'Nội dung'} minRows={10} autosize maxRows={14} value={text} readOnly={props.readOnly} onChange={(e) => setText(e.currentTarget.value)} />
        {props.required && !text.trim() ? <Alert p={4} color="orange">Nhập nội dung trước khi đồng ý</Alert> : null}
        <Group justify="flex-end">
          {props.onAgree && !props.readOnly ? (
            <Button
              size="xs"
              loading={busy}
              disabled={props.required && !text.trim()}
              onClick={async () => {
                setBusy(true);
                try {
                  await props.onAgree?.(text.trim());
                  props.onClose();
                } finally {
                  setBusy(false);
                }
              }}
            >
              Đồng ý
            </Button>
          ) : null}
          <Button size="xs" variant="default" onClick={props.onClose}>
            Thoát
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

// ---------------- Phiếu điều trị ----------------
export const PHIEU_DT_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/phieu-dieu-tri';
type PdtRow = { id: string; ngay: string; gio: string; dien_bien: string; y_lenh: string; nguoi_nhap: string; cap_nhat: string; phong: string; ci: ClinicalImpression };
const pdtRow = (c: ClinicalImpression): PdtRow => {
  const t = c.effectiveDateTime ? new Date(c.effectiveDateTime) : undefined;
  return {
    id: c.id as string,
    ngay: t ? t.toLocaleDateString('vi-VN') : '',
    gio: t ? t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '',
    dien_bien: c.summary || '',
    y_lenh: c.note?.map((n) => n.text).join('\n') || '',
    nguoi_nhap: c.assessor?.display || '',
    cap_nhat: c.meta?.lastUpdated ? new Date(c.meta.lastUpdated).toLocaleString('vi-VN') : '',
    phong: c.extension?.find((e) => e.url === `${PHIEU_DT_SYSTEM}/phong`)?.valueString || '',
    ci: c,
  };
};
/**
 * Phiếu điều trị (diễn biến + y lệnh theo giờ) của lượt khám — ClinicalImpression.
 * frmKB_PhieuDieuTri_DSDaNhap: khi nhập trùng ngày giờ đã có, hiện danh sách phiếu đã nhập để chọn sửa hoặc vẫn thêm.
 */
export function PhieuDieuTriModal(props: { opened: boolean; onClose: () => void; site?: ActiveSite; encounter: Encounter; nguoiNhap?: Reference<Practitioner> }): React.JSX.Element {
  const medplum = useMedplum();
  const [rows, setRows] = useState<PdtRow[]>([]);
  const [when, setWhen] = useState('');
  const [dienBien, setDienBien] = useState('');
  const [yLenh, setYLenh] = useState('');
  const [editing, setEditing] = useState<ClinicalImpression>();
  const [dup, setDup] = useState<PdtRow[]>([]);
  const load = async (): Promise<void> => {
    if (!props.encounter.id) return;
    const list = await medplum.searchResources('ClinicalImpression', { encounter: `Encounter/${props.encounter.id}`, _sort: '-date', _count: 200 });
    setRows(list.filter((c) => c.code?.coding?.some((x) => x.system === PHIEU_DT_SYSTEM)).map(pdtRow));
  };
  useEffect(() => {
    if (!props.opened) return;
    const n = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
    setWhen(n.toISOString().slice(0, 16));
    setDienBien('');
    setYLenh('');
    setEditing(undefined);
    load().catch((e: Error) => showNotification({ color: 'red', message: e.message }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.opened, props.encounter.id]);
  const save = async (force = false): Promise<void> => {
    if (!props.site) return;
    if (!dienBien.trim() && !yLenh.trim()) {
      showNotification({ color: 'red', message: 'Nhập diễn biến hoặc y lệnh' });
      return;
    }
    const at = new Date(when);
    if (Number.isNaN(at.getTime())) {
      showNotification({ color: 'red', message: 'Ngày giờ không hợp lệ' });
      return;
    }
    if (!editing && !force) {
      const same = rows.filter((r) => r.ci.effectiveDateTime && Math.abs(new Date(r.ci.effectiveDateTime).getTime() - at.getTime()) < 60000);
      if (same.length) {
        setDup(same);
        return;
      }
    }
    const room = props.encounter.location?.[0]?.location?.display;
    const body: ClinicalImpression = {
      ...(editing || {}),
      resourceType: 'ClinicalImpression',
      status: 'completed',
      code: { coding: [{ system: PHIEU_DT_SYSTEM, code: 'phieu-dieu-tri', display: 'Phiếu điều trị' }], text: 'Phiếu điều trị' },
      subject: props.encounter.subject as Reference<Patient>,
      encounter: { reference: `Encounter/${props.encounter.id}` },
      effectiveDateTime: at.toISOString(),
      date: new Date().toISOString(),
      assessor: editing?.assessor || props.nguoiNhap,
      summary: dienBien.trim() || undefined,
      note: yLenh.trim() ? [{ text: yLenh.trim() }] : undefined,
      extension: room ? [{ url: `${PHIEU_DT_SYSTEM}/phong`, valueString: room }] : undefined,
      meta: editing?.meta || siteMeta(props.site),
    };
    try {
      if (editing) await medplum.updateResource(body);
      else await medplum.createResource(body);
      showNotification({ color: 'teal', message: editing ? 'Đã sửa phiếu điều trị' : 'Đã lưu phiếu điều trị' });
      setEditing(undefined);
      setDienBien('');
      setYLenh('');
      setDup([]);
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const edit = (r: PdtRow): void => {
    setEditing(r.ci);
    setDienBien(r.dien_bien);
    setYLenh(r.y_lenh);
    const t = new Date(r.ci.effectiveDateTime || Date.now());
    setWhen(new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
    setDup([]);
  };
  const pname = props.encounter.subject?.display || '';
  const cols = [
    { field: 'ngay', caption: 'Ngày', width: 80 },
    { field: 'gio', caption: 'Giờ', width: 50 },
    { field: 'dien_bien', caption: 'Diễn biến', width: 220 },
    { field: 'y_lenh', caption: 'Y lệnh', width: 220 },
    { field: 'nguoi_nhap', caption: 'User', width: 120 },
    { field: 'cap_nhat', caption: 'Ngày cập nhật', width: 120 },
    { field: 'phong', caption: 'Phòng', width: 110 },
  ];
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Phiếu điều trị — ${pname}`} size={1000}>
      <Group align="flex-end" gap={6} wrap="nowrap">
        <TextInput size="xs" type="datetime-local" label="Ngày giờ" value={when} onChange={(e) => setWhen(e.currentTarget.value)} />
        <Textarea size="xs" label="Diễn biến bệnh" style={{ flex: 1 }} minRows={3} value={dienBien} onChange={(e) => setDienBien(e.currentTarget.value)} />
        <Textarea size="xs" label="Y lệnh" style={{ flex: 1 }} minRows={3} value={yLenh} onChange={(e) => setYLenh(e.currentTarget.value)} />
        <Stack gap={4}>
          <Button size="xs" onClick={() => void save()}>
            {editing ? 'Lưu sửa' : 'Lưu'}
          </Button>
          {editing && (
            <Button size="xs" variant="default" onClick={() => (setEditing(undefined), setDienBien(''), setYLenh(''))}>
              Bỏ sửa
            </Button>
          )}
        </Stack>
      </Group>
      <Box mt={8}>
        <WsGrid height={300} rows={rows} rowKey={(r) => r.id} onRowDoubleClick={edit} selectedKey={editing?.id} emptyText="Chưa có phiếu điều trị" columns={cols} />
      </Box>
      <Modal opened={dup.length > 0} onClose={() => setDup([])} title="Danh sách phiếu điều trị đã nhập" size={900}>
        <Alert color="orange" p={6} mb={6}>
          Đã có {dup.length} phiếu điều trị cùng ngày giờ cho {pname}. Nhấp đúp để sửa phiếu cũ, hoặc vẫn thêm phiếu mới.
        </Alert>
        <WsGrid height={200} rows={dup} rowKey={(r) => r.id} onRowDoubleClick={edit} columns={cols} />
        <Group justify="flex-end" mt={8}>
          <Button size="xs" onClick={() => void save(true)}>
            Vẫn thêm phiếu mới
          </Button>
          <Button size="xs" variant="default" onClick={() => setDup([])}>
            Thoát
          </Button>
        </Group>
      </Modal>
    </Modal>
  );
}

// ---------------- frmKB_DiUng: dị ứng thuốc, hoạt chất, thức ăn… của bệnh nhân ----------------
const DU_BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const DU_IN: React.CSSProperties = { height: 24, fontSize: 12, boxSizing: 'border-box', border: '1px solid #a5acb5', padding: '0 4px' };
const MUC_DO: Record<string, string> = { high: 'Nặng', low: 'Nhẹ', 'unable-to-assess': 'Chưa đánh giá' };

export function DiUngModal(props: {
  opened: boolean;
  onClose: () => void;
  site?: ActiveSite;
  patient?: Reference;
  recorder?: Reference;
  /** Báo lại danh sách dị ứng đang hiệu lực sau khi thêm / ngưng */
  onChanged: (active: AllergyIntolerance[]) => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const [rows, setRows] = useState<AllergyIntolerance[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [f, setF] = useState<{ loai: DiUngLoai; chat: string; mucDo: 'high' | 'low' | 'unable-to-assess'; phanUng: string; ghiChu: string }>({ loai: 'thuoc', chat: '', mucDo: 'high', phanUng: '', ghiChu: '' });
  const [busy, setBusy] = useState(false);
  const ref = props.patient?.reference;
  const reload = async (): Promise<void> => {
    if (!ref) return;
    const all = await listAllAllergies(medplum, ref);
    setRows(all);
    props.onChanged(all.filter(isAllergyActive));
  };
  useEffect(() => {
    if (props.opened) void reload().catch((e) => showNotification({ color: 'red', message: (e as Error).message }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.opened, ref]);
  const add = async (): Promise<void> => {
    if (!props.site || !props.patient || !f.chat.trim()) {
      showNotification({ color: 'red', message: 'Nhập tên thuốc / hoạt chất / chất gây dị ứng' });
      return;
    }
    const dup = rows.find((a) => isAllergyActive(a) && (a.code?.text || '').trim().toLowerCase() === f.chat.trim().toLowerCase());
    if (dup) {
      showNotification({ color: 'orange', message: `Đã có dị ứng «${dup.code?.text}» đang hiệu lực` });
      return;
    }
    setBusy(true);
    try {
      await addAllergy(medplum, { site: props.site, patient: props.patient as Reference<Patient>, substance: f.chat.trim(), loai: f.loai, criticality: f.mucDo, reaction: f.phanUng, note: f.ghiChu.trim() || undefined, recorder: props.recorder });
      setF({ ...f, chat: '', phanUng: '', ghiChu: '' });
      await reload();
      showNotification({ color: 'teal', message: 'Đã ghi dị ứng' });
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const ngung = async (a: AllergyIntolerance): Promise<void> => {
    const reason = window.prompt(`Lý do ngưng ghi nhận dị ứng «${a.code?.text}»:`);
    if (!reason) return;
    try {
      await inactivateAllergy(medplum, a, reason);
      await reload();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const list = showAll ? rows : rows.filter(isAllergyActive);
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Dị ứng thuốc, hoạt chất, .... của bệnh nhân" size="xl">
      <Group gap={6} mb={6} wrap="wrap" align="flex-end">
        <label style={{ fontSize: 12 }}>
          Loại{' '}
          <select style={DU_IN} value={f.loai} onChange={(e) => setF({ ...f, loai: e.target.value as DiUngLoai })}>
            {(Object.keys(DI_UNG_LOAI) as DiUngLoai[]).map((k) => (
              <option key={k} value={k}>{DI_UNG_LOAI[k]}</option>
            ))}
          </select>
        </label>
        <input style={{ ...DU_IN, width: 200 }} placeholder={f.loai === 'hoat-chat' ? 'Tên hoạt chất (VD: Amoxicillin)' : f.loai === 'thuoc' ? 'Tên thuốc' : 'Chất gây dị ứng'} value={f.chat} onChange={(e) => setF({ ...f, chat: e.target.value })} />
        <label style={{ fontSize: 12 }}>
          Mức độ{' '}
          <select style={DU_IN} value={f.mucDo} onChange={(e) => setF({ ...f, mucDo: e.target.value as 'high' | 'low' | 'unable-to-assess' })}>
            {Object.entries(MUC_DO).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <input style={{ ...DU_IN, width: 170 }} placeholder="Biểu hiện (mẩn ngứa, phản vệ…)" value={f.phanUng} onChange={(e) => setF({ ...f, phanUng: e.target.value })} />
        <input style={{ ...DU_IN, width: 140 }} placeholder="Ghi chú" value={f.ghiChu} onChange={(e) => setF({ ...f, ghiChu: e.target.value })} />
        <button type="button" style={{ ...DU_BTN, fontWeight: 600 }} disabled={busy || !ref} onClick={() => void add()}>Thêm</button>
        <label style={{ fontSize: 12 }}>
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Hiện cả dị ứng đã ngưng
        </label>
      </Group>
      <WsGrid
        height={320}
        rows={list as unknown as Record<string, unknown>[]}
        rowKey={(r) => String(r.id)}
        emptyText="Chưa ghi nhận dị ứng"
        columns={[
          { field: 'loai', caption: 'Loại', width: 70, render: (r) => DI_UNG_LOAI[diUngLoaiOf(r as unknown as AllergyIntolerance)] },
          { field: 'chat', caption: 'Thuốc / hoạt chất / chất', width: 190, render: (r) => (r as unknown as AllergyIntolerance).code?.text || '' },
          { field: 'muc', caption: 'Mức độ', width: 80, render: (r) => MUC_DO[String(r.criticality || 'unable-to-assess')] },
          { field: 'phan_ung', caption: 'Biểu hiện', width: 150, render: (r) => (r as unknown as AllergyIntolerance).reaction?.[0]?.manifestation?.[0]?.text || '' },
          { field: 'ngay', caption: 'Ngày ghi', width: 85, render: (r) => (r.recordedDate ? new Date(String(r.recordedDate)).toLocaleDateString('vi-VN') : '') },
          { field: 'nguoi', caption: 'Người ghi', width: 110, render: (r) => (r as unknown as AllergyIntolerance).recorder?.display || '' },
          { field: 'tt', caption: 'Trạng thái', width: 80, render: (r) => (isAllergyActive(r as unknown as AllergyIntolerance) ? 'Hiệu lực' : 'Đã ngưng') },
          {
            field: '_act',
            caption: '',
            width: 60,
            render: (r) =>
              isAllergyActive(r as unknown as AllergyIntolerance) ? (
                <button type="button" style={{ ...DU_BTN, height: 18, padding: '0 6px' }} onClick={() => void ngung(r as unknown as AllergyIntolerance)}>Ngưng</button>
              ) : null,
          },
        ]}
      />
      <Text size="xs" c="dimmed" mt={4}>Khi kê toa, thuốc trùng tên hoặc trùng hoạt chất với dị ứng đang hiệu lực sẽ bị cảnh báo.</Text>
    </Modal>
  );
}

// ---------------- frmKB_RelationPatient: tiền sử bệnh bản thân và gia đình ----------------
export function TienSuModal(props: { opened: boolean; onClose: () => void; site?: ActiveSite; patient?: Reference }): React.JSX.Element {
  const medplum = useMedplum();
  const [tab, setTab] = useState<'bt' | 'gd'>('bt');
  const [bt, setBt] = useState<TsBanThan[]>([]);
  const [gd, setGd] = useState<TsGiaDinh[]>([]);
  const [quanHe, setQuanHe] = useState<{ ma: string; ten: string }[]>([]);
  const [fb, setFb] = useState<TsBanThan>({ tenBenh: '', namPhatHien: '', loai: '', ghiChu: '' });
  const [fg, setFg] = useState<TsGiaDinh>({ quanHeMa: '', quanHeTen: '', noiDung: '', tuoi: null, ngheNghiep: '', tienSuBenh: '' });
  const ref = props.patient?.reference;
  const reload = async (): Promise<void> => {
    if (!ref) return;
    const r = await loadTienSu(medplum, ref);
    setBt(r.banThan);
    setGd(r.giaDinh);
  };
  useEffect(() => {
    if (!props.opened) return;
    void reload().catch((e) => showNotification({ color: 'red', message: (e as Error).message }));
    if (props.site?.cskcbCode)
      dmList(props.site.cskcbCode, 'quan-he-gd')
        .then((r) => setQuanHe(r.rows.map((x) => ({ ma: x.ma, ten: x.ten }))))
        .catch(() => setQuanHe([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.opened, ref]);
  const QH = quanHe.length ? quanHe : [{ ma: 'CHA', ten: 'Cha' }, { ma: 'ME', ten: 'Mẹ' }, { ma: 'ACE', ten: 'Anh / chị / em ruột' }, { ma: 'CON', ten: 'Con' }, { ma: 'ONGBA', ten: 'Ông / bà' }];
  const run = async (fn: () => Promise<void>, ok: string): Promise<void> => {
    try {
      await fn();
      await reload();
      showNotification({ color: 'teal', message: ok });
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const pat = props.patient as Reference<Patient>;
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Tiền sử bệnh bản thân và gia đình" size="xl">
      <Group gap={0} mb={6}>
        {(['bt', 'gd'] as const).map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)} style={{ ...DU_BTN, background: tab === k ? '#dbe8f8' : DU_BTN.background, fontWeight: tab === k ? 700 : 400 }}>
            {k === 'bt' ? `Tiền sử bản thân (${bt.length})` : `Tiền sử gia đình (${gd.length})`}
          </button>
        ))}
      </Group>
      {tab === 'bt' ? (
        <>
          <Group gap={6} mb={6} wrap="wrap">
            <input style={{ ...DU_IN, width: 220 }} placeholder="Tên bệnh" value={fb.tenBenh} onChange={(e) => setFb({ ...fb, tenBenh: e.target.value })} />
            <input style={{ ...DU_IN, width: 90 }} placeholder="Năm phát hiện" value={fb.namPhatHien} onChange={(e) => setFb({ ...fb, namPhatHien: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
            <select style={DU_IN} value={fb.loai} onChange={(e) => setFb({ ...fb, loai: e.target.value })}>
              <option value="">— Loại —</option>
              {LOAI_BENH.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <input style={{ ...DU_IN, width: 160 }} placeholder="Ghi chú" value={fb.ghiChu} onChange={(e) => setFb({ ...fb, ghiChu: e.target.value })} />
            <button type="button" style={{ ...DU_BTN, fontWeight: 600 }} disabled={!ref || !props.site} onClick={() => props.site && void run(async () => { await saveBanThan(medplum, fb, pat, props.site as ActiveSite); setFb({ tenBenh: '', namPhatHien: '', loai: '', ghiChu: '' }); }, fb.id ? 'Đã sửa tiền sử' : 'Đã thêm tiền sử')}>
              {fb.id ? 'Lưu sửa' : 'Thêm'}
            </button>
            {fb.id ? <button type="button" style={DU_BTN} onClick={() => setFb({ tenBenh: '', namPhatHien: '', loai: '', ghiChu: '' })}>Bỏ sửa</button> : null}
          </Group>
          <WsGrid
            height={300}
            rows={bt as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r.id)}
            emptyText="Chưa có tiền sử bản thân"
            onRowDoubleClick={(r) => setFb(r as unknown as TsBanThan)}
            columns={[
              { field: 'tenBenh', caption: 'Tên bệnh', width: 220 },
              { field: 'namPhatHien', caption: 'Năm phát hiện', width: 90 },
              { field: 'loai', caption: 'Loại', width: 150 },
              { field: 'ghiChu', caption: 'Ghi chú', width: 180 },
              { field: '_x', caption: 'Xóa', width: 50, render: (r) => <button type="button" style={{ ...DU_BTN, height: 18, padding: '0 6px' }} onClick={() => window.confirm(`Xóa tiền sử «${String(r.tenBenh)}»?`) && void run(() => xoaBanThan(medplum, String(r.id)), 'Đã xóa')}>Xóa</button> },
            ]}
          />
        </>
      ) : (
        <>
          <Group gap={6} mb={6} wrap="wrap">
            <select style={DU_IN} value={fg.quanHeMa} onChange={(e) => setFg({ ...fg, quanHeMa: e.target.value, quanHeTen: QH.find((q) => q.ma === e.target.value)?.ten || '' })}>
              <option value="">— Quan hệ GĐ —</option>
              {QH.map((q) => (
                <option key={q.ma} value={q.ma}>{q.ten}</option>
              ))}
            </select>
            <input style={{ ...DU_IN, width: 150 }} placeholder="Nội dung (họ tên…)" value={fg.noiDung} onChange={(e) => setFg({ ...fg, noiDung: e.target.value })} />
            <input style={{ ...DU_IN, width: 55 }} placeholder="Tuổi" value={fg.tuoi ?? ''} onChange={(e) => setFg({ ...fg, tuoi: e.target.value === '' ? null : Number(e.target.value.replace(/\D/g, '')) })} />
            <input style={{ ...DU_IN, width: 120 }} placeholder="Nghề nghiệp" value={fg.ngheNghiep} onChange={(e) => setFg({ ...fg, ngheNghiep: e.target.value })} />
            <input style={{ ...DU_IN, width: 190 }} placeholder="Tiền sử bệnh" value={fg.tienSuBenh} onChange={(e) => setFg({ ...fg, tienSuBenh: e.target.value })} />
            <button type="button" style={{ ...DU_BTN, fontWeight: 600 }} disabled={!ref || !props.site} onClick={() => props.site && void run(async () => { await saveGiaDinh(medplum, fg, pat, props.site as ActiveSite); setFg({ quanHeMa: '', quanHeTen: '', noiDung: '', tuoi: null, ngheNghiep: '', tienSuBenh: '' }); }, fg.id ? 'Đã sửa' : 'Đã thêm tiền sử gia đình')}>
              {fg.id ? 'Lưu sửa' : 'Thêm'}
            </button>
          </Group>
          <WsGrid
            height={300}
            rows={gd as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r.id)}
            emptyText="Chưa có tiền sử gia đình"
            onRowDoubleClick={(r) => setFg(r as unknown as TsGiaDinh)}
            columns={[
              { field: 'quanHeTen', caption: 'Quan hệ GĐ', width: 110 },
              { field: 'noiDung', caption: 'Nội dung', width: 150 },
              { field: 'tuoi', caption: 'Tuổi', width: 50, align: 'right' },
              { field: 'ngheNghiep', caption: 'Nghề nghiệp', width: 120 },
              { field: 'tienSuBenh', caption: 'Tiền sử bệnh', width: 200 },
              { field: '_x', caption: 'Xóa', width: 50, render: (r) => <button type="button" style={{ ...DU_BTN, height: 18, padding: '0 6px' }} onClick={() => window.confirm('Xóa dòng tiền sử gia đình?') && void run(() => xoaGiaDinh(medplum, String(r.id)), 'Đã xóa')}>Xóa</button> },
            ]}
          />
          <Text size="xs" c="dimmed" mt={4}>Danh mục quan hệ gia đình khai báo tại Khai báo dùng chung → «Thông tin gia đình» (frmMenuRelationPatient).</Text>
        </>
      )}
    </Modal>
  );
}
