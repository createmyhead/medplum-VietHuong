/**
 * BHYT giám định — màn như WinSoft (BHYT › Giám Định BHYT), đợt 4b. Chỉ hồ sơ lượt khám HIS mới.
 *  /giam-dinh/upload-file  frmBHYT_UploadHSGDBHYT — chọn file XML (gói GIAMDINHHS hoặc XML1..XML15), Kiểm Tra File,
 *                          Gửi HS giám định, lưới "Kết quả upload File" + trạng thái gửi theo MA_LK (mở lại hồ sơ)
 *  /giam-dinh/check-in     frmBHYT_QD130_DanhSach_CheckIn — Danh sách, Đã Gửi, Ký số HS, Xuất XML, Sync Bảng Check-In, Xuất Excel
 *  /giam-dinh/nhap-xml     frmHis_ImportFileXML — đọc file XML, xem theo bảng, Lưu, đối chiếu với HIS mới
 *  SerialBhytModal         frmHis_ViewHistorySerialBHYT — bệnh nhân TRÙNG MÃ THẺ BHYT (tiếp đón)
 */
import { Alert, Box, Button, Group, Modal, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MedplumClient } from '@medplum/core';
import type { Coverage, Encounter, Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import {
  buildGiamDinhHs,
  giamDinhFileName,
  hoSoFromInput,
  QD130_SPEC,
  validateQd130HoSo,
  vn12,
  type Qd130HoSo,
  type Qd130Issue,
  type Qd130Kind,
  type Qd130Row,
} from '@viethuong/xml130';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { BHYT_CARD_SYSTEM } from '../lib/bhyt';
import { CLAIM_XML_SYSTEM, listBhytEncountersBetween, loadBangKe, maLkFromEncounter, toXmlInput } from '../lib/bhyt-claim';
import {
  buildCheckinXml,
  CHECKIN_FIELDS,
  checkinFileName,
  checkinFromHoSo,
  checkinKetQua,
  checkinList,
  checkinSave,
  GD_ACTION_LABEL,
  GD_STATUS_LABEL,
  gdGhiNhan,
  gdKiemTra,
  gdLog,
  gdMoLai,
  gdTrangThai,
  nhapXmlDoiChieu,
  nhapXmlGet,
  nhapXmlList,
  nhapXmlSave,
  nhapXmlXoa,
  parseImportedXml,
  type CheckinRow,
  type DoiChieuRow,
  type GdHoSoRef,
  type GdLog,
  type GdTrangThai,
  type ImportedFile,
  type ImportRow,
} from '../lib/bhyt-gd';
import { bhytCong, bhytKySo, bhytKySoStatus, type BhytKySoStatus } from '../lib/legacy-api';
import { CCCD_SYSTEM } from '../lib/site';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = (s?: string | null): string => (s ? new Date(s).toLocaleString('vi-VN') : '');
const errMsg = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};

export function downloadText(name: string, text: string, type = 'application/xml'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function csv(fields: string[], rows: Record<string, unknown>[]): string {
  const cell = (v: unknown): string => {
    const s = v == null ? '' : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [fields.join(','), ...rows.map((r) => fields.map((f) => cell(r[f])).join(','))].join('\r\n');
}
const readFile = (f: File): Promise<string> => f.text();

/** Lượt khám HIS mới của cơ sở theo MA_LK (định danh XML 130, hoặc id Encounter khi chưa cấp MA_LK). */
export async function encountersByMaLk(medplum: MedplumClient, orgId: string, maLks: string[]): Promise<Map<string, Encounter>> {
  const out = new Map<string, Encounter>();
  for (let i = 0; i < maLks.length; i += 40) {
    const chunk = maLks.slice(i, i + 40);
    const found = await medplum.searchResources('Encounter', {
      identifier: chunk.map((k) => `${CLAIM_XML_SYSTEM}|${k}`).join(','),
      _compartment: `Organization/${orgId}`,
      _count: 200,
    });
    for (const e of found) out.set(maLkFromEncounter(e), e);
    const ids = chunk.filter((k) => !out.has(k) && /^[A-Za-z0-9-]{8,64}$/.test(k));
    if (ids.length) {
      const byId = await medplum.searchResources('Encounter', { _id: ids.join(','), _compartment: `Organization/${orgId}`, _count: 200 });
      for (const e of byId) if (e.id && !e.identifier?.some((x) => x.system === CLAIM_XML_SYSTEM)) out.set(e.id, e);
    }
  }
  return out;
}

const tong = (hs: Qd130HoSo): { tTongchi: number; tBhtt: number } => {
  const x1 = hs.tables.XML1?.[0] || {};
  return { tTongchi: Number(x1.T_TONGCHI_BV) || 0, tBhtt: Number(x1.T_BHTT) || 0 };
};

// ======================= Upload Hồ Sơ Giám Định BHYT =======================
type ResultLine = { CONTENT: string; time: string; ok?: boolean };

export function UploadHsGdPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [files, setFiles] = useState<{ name: string; file: ImportedFile }[]>([]);
  const [checked, setChecked] = useState<{ hoSo: Qd130HoSo; ref: GdHoSoRef }[] | null>(null);
  const [lines, setLines] = useState<ResultLine[]>([]);
  const [busy, setBusy] = useState<string>();
  const [kySo, setKySo] = useState<BhytKySoStatus>();
  const [tab, setTab] = useState<'ket-qua' | 'nhat-ky' | 'trang-thai'>('ket-qua');
  const now = new Date();
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 1)));
  const [to, setTo] = useState(iso(now));
  const [logs, setLogs] = useState<GdLog[]>([]);
  const [states, setStates] = useState<GdTrangThai[]>([]);
  const say = (CONTENT: string, ok?: boolean): void => setLines((l) => [...l, { CONTENT, ok, time: new Date().toLocaleTimeString('vi-VN') }]);

  useEffect(() => {
    if (code) bhytKySoStatus(code).then(setKySo).catch(() => undefined);
  }, [code]);

  const loadLog = useCallback(async () => {
    if (!code) return;
    try {
      const [l, s] = await Promise.all([gdLog(code, from, to), gdTrangThai(code)]);
      setLogs(l.rows);
      setStates(s.rows);
    } catch (e) {
      errMsg(e);
    }
  }, [code, from, to]);
  useEffect(() => {
    if (tab !== 'ket-qua') void loadLog();
  }, [tab, loadLog]);

  const merged = useMemo(() => {
    const m = new Map<string, Qd130HoSo>();
    for (const f of files)
      for (const h of f.file.hoSo) {
        const cur = m.get(h.maLk) || { maLk: h.maLk, tables: {} };
        for (const [k, rows] of Object.entries(h.tables)) {
          if (!QD130_SPEC[k]) continue;
          cur.tables[k as Qd130Kind] = [...(cur.tables[k as Qd130Kind] || []), ...rows];
        }
        m.set(h.maLk, cur);
      }
    return [...m.values()];
  }, [files]);

  const pick = async (list: FileList | null): Promise<void> => {
    if (!list?.length) return;
    const out: { name: string; file: ImportedFile }[] = [];
    for (const f of Array.from(list)) {
      try {
        const file = parseImportedXml(await readFile(f), f.name);
        if (file.loai === 'CHECKIN') throw new Error('đây là file check-in — gửi ở màn Đồng bộ Bảng check-In');
        out.push({ name: f.name, file });
      } catch (e) {
        say(`${f.name}: ${(e as Error).message}`, false);
      }
    }
    setFiles((cur) => [...cur.filter((c) => !out.some((o) => o.name === c.name)), ...out]);
    setChecked(null);
  };

  /** Kiểm Tra File: đúng cơ sở, MA_LK thuộc lượt khám HIS mới của cơ sở, đúng cấu trúc QĐ 130, chưa gửi GĐ. */
  const checkFile = async (): Promise<void> => {
    if (!site?.organizationId || !merged.length) return;
    setBusy('Đang kiểm tra file...');
    setLines([]);
    try {
      const other = files.filter((f) => f.file.maCskcb && f.file.maCskcb !== code);
      for (const f of other) say(`${f.name}: file của cơ sở ${f.file.maCskcb}, không gửi từ cơ sở ${code}`, false);
      const encs = await encountersByMaLk(medplum, site.organizationId, merged.map((h) => h.maLk));
      const ok: { hoSo: Qd130HoSo; ref: GdHoSoRef }[] = [];
      for (const hs of merged) {
        const enc = encs.get(hs.maLk);
        if (!enc?.id) {
          say(`${hs.maLk}: không phải lượt khám trên HIS mới của cơ sở — hồ sơ WinSoft gửi bằng WinSoft`, false);
          continue;
        }
        if (!hs.tables.XML1?.length) {
          say(`${hs.maLk}: thiếu XML1 (bảng tổng hợp)`, false);
          continue;
        }
        const errs = validateQd130HoSo(hs).filter((i: Qd130Issue) => i.level === 'error');
        if (errs.length) {
          say(`${hs.maLk}: ${errs.length} lỗi — ${errs.slice(0, 3).map((i) => `${i.table}${i.field ? `.${i.field}` : ''} ${i.message}`).join('; ')}`, false);
          continue;
        }
        ok.push({ hoSo: hs, ref: { maLk: hs.maLk, encounterRef: `Encounter/${enc.id}`, ...tong(hs) } });
      }
      if (ok.length) {
        const kt = await gdKiemTra(code, ok.map((o) => o.ref));
        for (const k of kt.da_gui) say(`${k}: hồ sơ đã gửi giám định — mở lại trước khi gửi lại`, false);
        for (const k of kt.khac_luot) say(`${k}: MA_LK đã dùng cho lượt khám khác`, false);
        const bad = new Set([...kt.da_gui, ...kt.khac_luot]);
        const final = ok.filter((o) => !bad.has(o.hoSo.maLk));
        setChecked(other.length ? [] : final);
        say(`Hợp lệ ${other.length ? 0 : final.length}/${merged.length} hồ sơ`, !!final.length && !other.length);
      } else setChecked([]);
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(undefined);
    }
  };

  const send = async (): Promise<void> => {
    if (!checked?.length) return;
    const ngayLap = vn12(new Date().toISOString()).slice(0, 8);
    const name = giamDinhFileName(code, ngayLap, checked.length === 1 ? checked[0].hoSo.maLk : undefined);
    const xml = buildGiamDinhHs({ maCskcb: code, ngayLap, hoSo: checked.map((c) => c.hoSo) });
    const real = !!kySo?.cong.enabled && window.confirm(`GỬI THẬT ${checked.length} hồ sơ (${name}) lên cổng giám định BHXH?`);
    setBusy(real ? 'Đang gửi cổng BHXH...' : 'Đang ký số (chế độ thử)...');
    try {
      const r = await bhytCong(code, 'gui-ho-so', xml, real);
      const content = r.dryRun ? `Chế độ thử: ${r.message || 'chưa gửi'}` : `Mã kết quả ${String(r.maKetQua ?? '')} · ${r.thongDiep || r.error || ''}`;
      await gdGhiNhan(code, r.dryRun ? 'gui-thu' : 'gui-cong', checked.map((c) => c.ref), { fileName: name, ok: r.ok, maGiaoDich: r.maGiaoDich, content });
      say(`${name}: ${content}${r.maGiaoDich ? ` · mã GD ${r.maGiaoDich}` : ''}`, r.ok);
      if (!r.dryRun && r.ok) setChecked(null);
    } catch (e) {
      say(`Gửi lỗi: ${(e as Error).message}`, false);
    } finally {
      setBusy(undefined);
    }
  };

  const reopen = async (s: GdTrangThai): Promise<void> => {
    const reason = window.prompt(`Lý do mở lại hồ sơ ${s.ma_lk}:`);
    if (!reason) return;
    try {
      await gdMoLai(code, s.ma_lk, reason);
      await loadLog();
    } catch (e) {
      errMsg(e);
    }
  };

  const total = merged.length;
  return (
    <Box style={{ maxWidth: 1038 }}>
      <WsGroup title="Thông Tin File UpLoad (cấu trúc file theo QĐ 130 / QĐ 4750)">
        <Text ta="center" fw={700} c="#15428b" mb={6}>
          Đường Dẫn Upload File XML
        </Text>
        <Group gap={6} mb={4}>
          <label style={{ fontSize: 12, width: 130, textAlign: 'right' }}>File XML :</label>
          <input type="file" accept=".xml" multiple onChange={(e) => void pick(e.target.files)} />
          <button type="button" style={BTN} onClick={() => (setFiles([]), setChecked(null), setLines([]))}>
            Xóa chọn
          </button>
        </Group>
        <Box style={{ fontSize: 12, marginLeft: 136, minHeight: 60 }}>
          {files.length ? (
            files.map((f) => (
              <div key={f.name}>
                {f.name} — {f.file.loai === 'GIAMDINHHS' ? `gói GIAMDINHHS ${f.file.hoSo.length} hồ sơ` : `${f.file.tableNames.join(', ')} · ${f.file.hoSo.length} MA_LK`}
                {f.file.maCskcb ? ` · CSKCB ${f.file.maCskcb}` : ''}
              </div>
            ))
          ) : (
            <Text size="xs" c="dimmed">
              Chọn gói GIAMDINHHS (từ "Xuất XML") hoặc các file XML1…XML15. Chỉ gửi hồ sơ lượt khám trên HIS mới.
            </Text>
          )}
        </Box>
        <Group justify="center" gap={2} mt={8}>
          <button type="button" style={{ ...BTN, width: 122, height: 28 }} disabled={!total || !!busy} onClick={() => void checkFile()}>
            Kiểm Tra File
          </button>
          <button type="button" style={{ ...BTN, width: 147, height: 28, fontWeight: 600 }} disabled={!checked?.length || !!busy} onClick={() => void send()}>
            Gửi HS giám định{kySo?.cong.enabled ? '' : ' (thử)'}
          </button>
          <Text size="sm" fw={700} ml={120}>
            Tổng hồ sơ : {total}
          </Text>
        </Group>
        <Text size="xs" c={kySo?.cong.enabled ? 'red.8' : 'dimmed'} ta="center" mt={4}>
          {busy || (kySo?.cong.enabled ? `Cổng BHXH: ĐANG BẬT GỬI THẬT · TK ${kySo.cong.account || ''}` : 'Cổng BHXH: chế độ thử (ký số + xem trước, không gửi)')}
        </Text>
      </WsGroup>
      <WsGroup
        title="Kết quả upload File"
        style={{ marginTop: 4 }}
        right={
          <Group gap={4}>
            {(['ket-qua', 'nhat-ky', 'trang-thai'] as const).map((k) => (
              <button key={k} type="button" style={{ ...BTN, height: 20, fontWeight: tab === k ? 700 : 400 }} onClick={() => setTab(k)}>
                {k === 'ket-qua' ? 'Lần này' : k === 'nhat-ky' ? 'Nhật ký gửi' : 'Trạng thái hồ sơ'}
              </button>
            ))}
            {tab !== 'ket-qua' ? (
              <>
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ height: 20, fontSize: 12 }} />
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ height: 20, fontSize: 12 }} />
                <button type="button" style={{ ...BTN, height: 20 }} onClick={() => void loadLog()}>
                  Xem
                </button>
              </>
            ) : null}
          </Group>
        }
      >
        {tab === 'ket-qua' ? (
          <WsGrid
            height={360}
            rows={lines}
            rowKey={(_r, i) => String(i)}
            columns={[
              { field: 'time', caption: 'Giờ', width: 70 },
              { field: 'CONTENT', caption: 'Nội dung', width: 920, render: (r) => <span style={{ color: r.ok === false ? '#c00' : r.ok ? '#060' : undefined }}>{r.CONTENT}</span> },
            ]}
            emptyText="Chọn file → Kiểm Tra File → Gửi HS giám định"
          />
        ) : tab === 'nhat-ky' ? (
          <WsGrid
            height={360}
            rows={logs}
            rowKey={(r) => String(r.id)}
            columns={[
              { field: 'created_at', caption: 'Thời gian', width: 130, render: (r) => dt(r.created_at) },
              { field: 'action', caption: 'Thao tác', width: 160, render: (r) => GD_ACTION_LABEL[r.action] || r.action },
              { field: 'so_hs', caption: 'Số HS', width: 50, align: 'right' },
              { field: 'ok', caption: 'Kết quả', width: 60, render: (r) => (r.ok ? 'OK' : <b style={{ color: '#c00' }}>Lỗi</b>) },
              { field: 'file_name', caption: 'File', width: 220 },
              { field: 'ma_giao_dich', caption: 'Mã GD', width: 90 },
              { field: 'CONTENT', caption: 'Nội dung', width: 260, render: (r) => r.content || r.ma_lk.join(', ') },
              { field: 'created_by', caption: 'Người thực hiện', width: 120 },
            ]}
          />
        ) : (
          <WsGrid
            height={360}
            rows={states}
            rowKey={(r) => r.ma_lk}
            columns={[
              { field: 'ma_lk', caption: 'MA_LK', width: 170 },
              { field: 'status', caption: 'Trạng thái', width: 80, render: (r) => GD_STATUS_LABEL[r.status] },
              { field: 'so_lan_gui', caption: 'Lần gửi', width: 55, align: 'right' },
              { field: 't_tongchi', caption: 'Tổng chi', width: 90, align: 'right', render: (r) => money(r.t_tongchi) },
              { field: 't_bhtt', caption: 'BHTT', width: 90, align: 'right', render: (r) => money(r.t_bhtt) },
              { field: 'file_name', caption: 'File', width: 200 },
              { field: 'ma_giao_dich', caption: 'Mã GD', width: 90 },
              { field: 'sent_at', caption: 'Ngày gửi', width: 130, render: (r) => dt(r.sent_at) },
              { field: 'reopen_reason', caption: 'Lý do mở lại', width: 120 },
              {
                field: 'x',
                caption: '',
                width: 60,
                render: (r) =>
                  r.status === 'da_gui' ? (
                    <button type="button" style={{ ...BTN, height: 18 }} onClick={() => void reopen(r)}>
                      Mở lại
                    </button>
                  ) : null,
              },
            ]}
          />
        )}
      </WsGroup>
    </Box>
  );
}

// ======================= Đồng bộ Bảng check-In =======================
type CiView = CheckinRow & Record<string, unknown>;

export function CheckInPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const today = iso(new Date());
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [daGui, setDaGui] = useState(false);
  const [kySoHs, setKySoHs] = useState(false);
  const [rows, setRows] = useState<CiView[]>([]);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [prepared, setPrepared] = useState<Map<string, { name: string; xml: string }>>(new Map());
  const [busy, setBusy] = useState<string>();
  const [kySo, setKySo] = useState<BhytKySoStatus>();
  useEffect(() => {
    if (code) bhytKySoStatus(code).then(setKySo).catch(() => undefined);
  }, [code]);

  const load = async (): Promise<void> => {
    if (!site?.organizationId) return;
    setBusy('Đang lập danh sách check-in...');
    setPrepared(new Map());
    setSel(new Set());
    try {
      // p_130_checkin: lượt khám BHYT trên HIS mới trong ngày → TRANG_THAI_KCB, lưu core (dòng đã gửi giữ nguyên)
      const encs = (await listBhytEncountersBetween(medplum, site, from, to)).filter((e) => e.id && e.status !== 'cancelled' && e.status !== 'entered-in-error');
      const toSave: { maLk: string; encounterRef: string; data: Qd130Row }[] = [];
      for (const enc of encs) {
        try {
          const bundle = await loadBangKe(medplum, enc.id as string, site);
          const hs = hoSoFromInput(toXmlInput(bundle, site), {});
          toSave.push({ maLk: hs.maLk, encounterRef: `Encounter/${enc.id}`, data: checkinFromHoSo(hs) });
        } catch (e) {
          showNotification({ color: 'orange', message: `${maLkFromEncounter(enc)}: ${(e as Error).message}` });
        }
      }
      for (let i = 0; i < toSave.length; i += 200) await checkinSave(code, toSave.slice(i, i + 200));
      const r = await checkinList(code, from, to, daGui ? '1' : '0');
      setRows(r.rows.map((x) => ({ ...x, ...x.data }) as CiView));
      if (!r.rows.length) showNotification({ color: 'yellow', message: 'Không có hồ sơ check-in' });
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(undefined);
    }
  };

  const exportXml = async (): Promise<void> => {
    const chosen = rows.filter((r) => sel.has(r.ma_lk));
    if (!chosen.length) {
      showNotification({ color: 'orange', message: 'Chọn bệnh nhân cần liên thông CheckIn.' });
      return;
    }
    setBusy(kySoHs ? 'Đang xuất & ký số...' : 'Đang xuất XML...');
    const out = new Map<string, { name: string; xml: string }>();
    try {
      for (const r of chosen) {
        const name = checkinFileName(r.ma_lk, String(r.data.MA_BN || ''));
        let xml = buildCheckinXml([r.data]);
        if (kySoHs) {
          const s = await bhytKySo(code, xml);
          if (!s.ok || !s.xml) throw new Error(`malk _ ${r.ma_lk}: ${s.error || 'ký số thất bại'}`);
          xml = s.xml;
        }
        out.set(r.ma_lk, { name, xml: buildCheckinXml([r.data]) });
        downloadText(name, xml);
      }
      await checkinKetQua(code, 'checkin-xuat', chosen.map((r) => ({ maLk: r.ma_lk, ok: true, result: kySoHs ? 'Xuất XML & ký số' : 'Xuất XML' })));
      setPrepared(out);
      showNotification({ color: 'teal', message: `Đã xuất ${out.size} file check-in` });
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(undefined);
    }
  };

  const sync = async (): Promise<void> => {
    if (!prepared.size) return;
    const real = !!kySo?.cong.enabled && window.confirm(`Gửi THẬT ${prepared.size} hồ sơ check-in lên cổng giám định BHXH?`);
    setBusy(real ? 'Đang đồng bộ check-in...' : 'Đang ký số (chế độ thử)...');
    const items: { maLk: string; ok: boolean; maGiaoDich?: string; result?: string }[] = [];
    try {
      for (const [maLk, f] of prepared) {
        try {
          const r = await bhytCong(code, 'check-in', f.xml, real);
          items.push({ maLk, ok: r.ok, maGiaoDich: r.maGiaoDich, result: r.dryRun ? r.message || 'Chế độ thử' : `${String(r.maKetQua ?? '')} ${r.thongDiep || r.error || ''}` });
          if (!r.ok && !r.dryRun) break; // WinSoft dừng ở hồ sơ lỗi đầu tiên
        } catch (e) {
          items.push({ maLk, ok: false, result: (e as Error).message });
          break;
        }
      }
      const res = await checkinKetQua(code, real ? 'checkin' : 'checkin-thu', items);
      showNotification({ color: res.failed || items.some((i) => !i.ok) ? 'orange' : 'teal', message: real ? `Đã gửi ${res.sent}, lỗi ${res.failed}` : `Chế độ thử: đã ký số ${items.length} hồ sơ, chưa gửi` });
      setPrepared(new Map());
      await load();
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(undefined);
    }
  };

  const cols: WsColumn<CiView>[] = [
    {
      field: 'chon',
      caption: '',
      width: 28,
      render: (r) => (
        <input
          type="checkbox"
          checked={sel.has(r.ma_lk)}
          onChange={(e) => {
            const s = new Set(sel);
            if (e.target.checked) s.add(r.ma_lk);
            else s.delete(r.ma_lk);
            setSel(s);
          }}
        />
      ),
    },
    { field: 'status', caption: 'Trạng thái', width: 70, render: (r) => <span style={{ color: r.status === 'loi' ? '#c00' : r.status === 'da_gui' ? '#060' : undefined }} title={r.result || ''}>{GD_STATUS_LABEL[r.status]}</span> },
    ...CHECKIN_FIELDS.map((f) => ({ field: f, caption: f, width: f.length > 12 ? 130 : f === 'HO_TEN' || f.startsWith('TEN_') ? 160 : 95 })),
  ];

  return (
    <WsGroup
      title="BH | Đồng bộ Bảng check-In"
      right={
        <Group gap={4}>
          <Text size="xs">Ngày:</Text>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ height: 22, fontSize: 12 }} />
          <Text size="xs">~</Text>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ height: 22, fontSize: 12 }} />
          <label style={{ fontSize: 12 }}>
            <input type="checkbox" checked={daGui} onChange={(e) => setDaGui(e.target.checked)} /> Đã Gửi
          </label>
          <button type="button" style={BTN} disabled={!!busy} onClick={() => void load()}>
            Danh sách
          </button>
          <label style={{ fontSize: 12, marginLeft: 12 }}>
            <input type="checkbox" checked={kySoHs} onChange={(e) => setKySoHs(e.target.checked)} disabled={!kySo?.signer.configured} /> Ký số HS
          </label>
          <button type="button" style={{ ...BTN, width: 129 }} disabled={!sel.size || !!busy} onClick={() => void exportXml()}>
            {kySoHs ? 'Xuất XML && Ký số' : 'Xuất XML'}
          </button>
          <button type="button" style={{ ...BTN, width: 142, fontWeight: 600 }} disabled={!prepared.size || !!busy} onClick={() => void sync()}>
            Sync Bảng Check-In{kySo?.cong.enabled ? '' : ' (thử)'}
          </button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={() => downloadText(`checkin_${from}_${to}.csv`, csv(['MA_LK', 'status', ...CHECKIN_FIELDS.slice(1)], rows), 'text/csv')}>
            Xuất Excel
          </button>
        </Group>
      }
    >
      <Group gap={8} mb={4}>
        <label style={{ fontSize: 12 }}>
          <input type="checkbox" checked={!!rows.length && sel.size === rows.length} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.ma_lk)) : new Set())} /> Chọn tất cả
        </label>
        <Text size="xs" c="dimmed">
          {busy || `${rows.length} hồ sơ · chọn ${sel.size} · đã xuất ${prepared.size} file · chỉ lượt khám BHYT trên HIS mới`}
        </Text>
      </Group>
      <WsGrid height="calc(100dvh - 190px)" rows={rows} rowKey={(r) => r.ma_lk} columns={cols} emptyText="Chọn ngày rồi bấm Danh sách" />
    </WsGroup>
  );
}

// ======================= Nhập file XML =======================
export function NhapXmlPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [fileName, setFileName] = useState('');
  const [file, setFile] = useState<ImportedFile>();
  const [tab, setTab] = useState('');
  const [list, setList] = useState<ImportRow[]>([]);
  const [dc, setDc] = useState<{ name: string; rows: DoiChieuRow[]; khop: number; lech: number; khong_co: number }>();
  const [savedId, setSavedId] = useState<string>();

  const loadList = useCallback(async () => {
    if (!code) return;
    try {
      setList((await nhapXmlList(code)).rows);
    } catch (e) {
      errMsg(e);
    }
  }, [code]);
  useEffect(() => {
    void loadList();
  }, [loadList]);

  const open = async (f?: File): Promise<void> => {
    if (!f) return;
    try {
      const parsed = parseImportedXml(await readFile(f), f.name);
      setFile(parsed);
      setFileName(f.name);
      setTab(parsed.tableNames[0]);
      setSavedId(undefined);
      if (parsed.maCskcb && parsed.maCskcb !== code) showNotification({ color: 'orange', message: `File của cơ sở ${parsed.maCskcb} — chỉ xem, không lưu được vào cơ sở ${code}` });
    } catch (e) {
      errMsg(e);
    }
  };

  const save = async (): Promise<void> => {
    if (!file) return;
    try {
      const r = await nhapXmlSave(code, fileName, file);
      setSavedId(r.id);
      showNotification({ color: 'teal', message: `Đã lưu ${r.so_hs} hồ sơ · tổng chi ${money(r.t_tongchi)} đ` });
      await loadList();
    } catch (e) {
      errMsg(e);
    }
  };

  const viewSaved = async (r: ImportRow): Promise<void> => {
    try {
      const g = await nhapXmlGet(code, r.id);
      const tables = new Set<string>();
      g.hoSo.forEach((h) => Object.keys(h.tables || {}).forEach((k) => tables.add(k)));
      setFile({
        loai: r.loai as ImportedFile['loai'],
        maCskcb: r.ma_cskcb || undefined,
        ngayLap: r.ngay_lap || undefined,
        tableNames: [...tables].sort((a, b) => (parseInt(a.slice(3), 10) || 99) - (parseInt(b.slice(3), 10) || 99)),
        hoSo: g.hoSo.map((h) => ({ maLk: h.ma_lk, hoTen: h.ho_ten, maThe: h.ma_the, tTongchi: h.t_tongchi, tBhtt: h.t_bhtt, tBntt: h.t_bntt, tables: h.tables || {} })),
      });
      setFileName(r.file_name);
      setTab([...tables][0] || '');
      setSavedId(r.id);
    } catch (e) {
      errMsg(e);
    }
  };
  const doiChieu = async (r: ImportRow): Promise<void> => {
    try {
      setDc({ name: r.file_name, ...(await nhapXmlDoiChieu(code, r.id)) });
    } catch (e) {
      errMsg(e);
    }
  };
  const remove = async (r: ImportRow): Promise<void> => {
    if (!window.confirm(`Xóa file đã nhập ${r.file_name}?`)) return;
    try {
      await nhapXmlXoa(code, r.id);
      await loadList();
    } catch (e) {
      errMsg(e);
    }
  };

  const rows = useMemo(() => (file && tab ? file.hoSo.flatMap((h) => h.tables[tab] || []) : []), [file, tab]);
  const fields = useMemo(() => {
    const spec = QD130_SPEC[tab]?.fields.map((f) => f[0]);
    if (spec) return spec;
    if (tab === 'CHECKIN') return [...CHECKIN_FIELDS];
    const s = new Set<string>();
    rows.slice(0, 50).forEach((r) => Object.keys(r).forEach((k) => s.add(k)));
    return [...s];
  }, [tab, rows]);
  const sum = file ? file.hoSo.reduce((a, h) => ({ c: a.c + h.tTongchi, b: a.b + h.tBhtt }), { c: 0, b: 0 }) : { c: 0, b: 0 };

  return (
    <Box style={{ display: 'flex', gap: 6 }}>
      <WsGroup
        title="Dữ liệu file XML"
        style={{ flex: 1, minWidth: 0 }}
        right={
          <Group gap={4}>
            <label style={{ ...BTN, display: 'inline-flex', alignItems: 'center', height: 23 }}>
              Import XML
              <input type="file" accept=".xml" style={{ display: 'none' }} onChange={(e) => void open(e.target.files?.[0])} />
            </label>
            <button type="button" style={{ ...BTN, height: 23 }} disabled={!file || !!savedId || (!!file.maCskcb && file.maCskcb !== code)} onClick={() => void save()}>
              Lưu
            </button>
          </Group>
        }
      >
        <Text size="xs" mb={4}>
          Đường dẫn : <b>{fileName || '...'}</b>
          {file ? ` · ${file.loai} · CSKCB ${file.maCskcb || '—'} · ${file.hoSo.length} hồ sơ · tổng chi ${money(sum.c)} · BHTT ${money(sum.b)}${savedId ? ' · đã lưu' : ''}` : ''}
        </Text>
        <Box style={{ display: 'flex', flexWrap: 'wrap', background: '#dbe6f5', borderBottom: '1px solid #9db4d6' }}>
          {(file?.tableNames || []).map((k) => (
            <div
              key={k}
              onClick={() => setTab(k)}
              style={{ padding: '3px 8px', fontSize: 11, cursor: 'pointer', fontWeight: tab === k ? 700 : 400, background: tab === k ? '#fff' : undefined, borderRight: '1px solid #9db4d6' }}
            >
              {k} ({file?.hoSo.reduce((a, h) => a + (h.tables[k]?.length || 0), 0)})
            </div>
          ))}
        </Box>
        <WsGrid
          height="calc(100dvh - 200px)"
          rows={rows}
          rowKey={(_r, i) => String(i)}
          columns={fields.map((f) => ({ field: f, caption: f, width: f.length > 14 ? 140 : 100 }))}
          emptyText="Bấm Import XML để chọn file (gói GIAMDINHHS, XML1…XML15 hoặc file check-in)"
        />
      </WsGroup>
      <WsGroup title={`File đã nhập (${list.length})`} style={{ width: 420, flex: 'none' }}>
        <WsGrid
          height="calc(100dvh - 160px)"
          rows={list}
          rowKey={(r) => r.id}
          columns={[
            { field: 'created_at', caption: 'Ngày nhập', width: 80, render: (r) => new Date(r.created_at).toLocaleDateString('vi-VN') },
            { field: 'file_name', caption: 'File', width: 150 },
            { field: 'so_hs', caption: 'HS', width: 35, align: 'right' },
            {
              field: 'x',
              caption: '',
              width: 140,
              render: (r) => (
                <Group gap={2} wrap="nowrap">
                  <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => void viewSaved(r)}>
                    Xem
                  </button>
                  <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => void doiChieu(r)}>
                    Đối chiếu
                  </button>
                  <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => void remove(r)}>
                    Xóa
                  </button>
                </Group>
              ),
            },
          ]}
        />
      </WsGroup>
      <Modal opened={!!dc} onClose={() => setDc(undefined)} title={`Đối chiếu ${dc?.name || ''} với HIS mới`} size={1000}>
        {dc ? (
          <>
            <Alert p={6} mb={6} color={dc.lech || dc.khong_co ? 'orange' : 'teal'}>
              Khớp {dc.khop} · Lệch {dc.lech} · Không có trên HIS mới {dc.khong_co} (hồ sơ WinSoft hoặc chưa xuất từ HIS mới)
            </Alert>
            <WsGrid
              height={460}
              rows={dc.rows}
              rowKey={(r) => String(r.stt)}
              columns={[
                { field: 'ma_lk', caption: 'MA_LK', width: 160 },
                { field: 'ho_ten', caption: 'Họ tên', width: 150 },
                { field: 'xml_tongchi', caption: 'Tổng chi (file)', width: 100, align: 'right', render: (r) => money(r.xml_tongchi) },
                { field: 'his_tongchi', caption: 'Tổng chi (HIS)', width: 100, align: 'right', render: (r) => (r.his_tongchi == null ? '' : money(r.his_tongchi)) },
                { field: 'xml_bhtt', caption: 'BHTT (file)', width: 90, align: 'right', render: (r) => money(r.xml_bhtt) },
                { field: 'his_bhtt', caption: 'BHTT (HIS)', width: 90, align: 'right', render: (r) => (r.his_bhtt == null ? '' : money(r.his_bhtt)) },
                { field: 'his_status', caption: 'Trạng thái HIS', width: 90, render: (r) => (r.his_status ? GD_STATUS_LABEL[r.his_status] : '') },
                { field: 'ket_qua', caption: 'Kết quả', width: 150, render: (r) => <b style={{ color: r.ket_qua === 'Khớp' ? '#060' : '#c00' }}>{r.ket_qua}</b> },
              ]}
            />
          </>
        ) : null}
      </Modal>
    </Box>
  );
}

// ======================= Bệnh nhân trùng mã thẻ BHYT =======================
type SerialRow = { id: string; PatientCode: string; PatientName: string; PatientBirthDay: string; PatientGenderName: string; Serial: string; KCBBDName: string; KCBBDCodeFull: string; patient: Patient };

/** Bệnh nhân của cơ sở có thẻ BHYT này (Coverage theo số thẻ). */
export async function patientsBySerial(medplum: MedplumClient, orgId: string | undefined, maThe: string): Promise<SerialRow[]> {
  const card = maThe.trim().toUpperCase();
  if (card.length < 10) return [];
  const bundle = await medplum.search('Coverage', {
    identifier: `${BHYT_CARD_SYSTEM}|${card}`,
    _include: 'Coverage:beneficiary',
    ...(orgId ? { _compartment: `Organization/${orgId}` } : {}),
    _count: '50',
  });
  const pts = new Map<string, Patient>();
  const cov = new Map<string, Coverage>();
  for (const e of bundle.entry || []) {
    const r = e.resource as Patient | Coverage | undefined;
    if (r?.resourceType === 'Patient' && r.id) pts.set(r.id, r);
    if (r?.resourceType === 'Coverage') {
      const pid = r.beneficiary?.reference?.split('/')[1];
      if (pid) cov.set(pid, r);
    }
  }
  const gender: Record<string, string> = { male: 'Nam', female: 'Nữ', other: 'Khác', unknown: '' };
  return [...pts.values()].map((p) => {
    const c = cov.get(p.id as string);
    const kcbbd = c?.class?.[0];
    return {
      id: p.id as string,
      PatientCode: p.identifier?.find((i) => i.system !== CCCD_SYSTEM)?.value || (p.id as string).slice(0, 8),
      PatientName: p.name?.[0]?.text || [p.name?.[0]?.family, ...(p.name?.[0]?.given || [])].filter(Boolean).join(' '),
      PatientBirthDay: p.birthDate ? p.birthDate.split('-').reverse().join('/') : '',
      PatientGenderName: gender[p.gender || 'unknown'],
      Serial: c?.subscriberId || card,
      KCBBDName: kcbbd?.name && kcbbd.name !== 'Mã ĐKBĐ' ? kcbbd.name : '',
      KCBBDCodeFull: kcbbd?.value || '',
      patient: p,
    };
  });
}

/** frmHis_ViewHistorySerialBHYT — chọn đúng mã bệnh nhân khi số thẻ đã có trên nhiều hồ sơ. */
export function SerialBhytModal(props: { rows: SerialRow[]; onClose: () => void; onSelect: (p: Patient) => void }): React.JSX.Element {
  return (
    <Modal opened={props.rows.length > 0} onClose={props.onClose} size={959} title="Danh sách bệnh nhân TRÙNG MÃ THẺ BHYT - Vui lòng chọn một mã bệnh nhân đúng HSBA">
      <WsGrid
        height={300}
        rows={props.rows}
        rowKey={(r) => r.id}
        onRowDoubleClick={(r) => props.onSelect(r.patient)}
        columns={[
          { field: 'PatientCode', caption: 'Mã BN', width: 90 },
          { field: 'PatientName', caption: 'Họ và Tên', width: 180 },
          { field: 'PatientBirthDay', caption: 'Ngày sinh', width: 80 },
          { field: 'PatientGenderName', caption: 'Giới tính', width: 60 },
          { field: 'Serial', caption: 'Số thẻ BHYT', width: 130 },
          { field: 'KCBBDName', caption: 'Nơi đăng ký KCB BD', width: 180 },
          { field: 'KCBBDCodeFull', caption: 'Mã nơi ĐK KCB BĐ', width: 100 },
          {
            field: 'sel',
            caption: 'Chọn',
            width: 60,
            render: (r) => (
              <Button size="compact-xs" onClick={() => props.onSelect(r.patient)}>
                Chọn
              </Button>
            ),
          },
        ]}
      />
      <Group justify="flex-end" mt={6}>
        <Button variant="default" size="xs" onClick={props.onClose}>
          Thoát
        </Button>
      </Group>
    </Modal>
  );
}
