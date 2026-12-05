import { Alert, Box, Button, Code, Group, Modal, Stack, Text, Tooltip } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Claim, Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import {
  buildGiamDinhHs,
  giamDinhFileName,
  hoSoFromInput,
  QD130_KCB_KINDS,
  QD130_SPEC,
  QD130_TITLES,
  validateQd130HoSo,
  vn12,
  type Qd130HoSo,
  type Qd130Issue,
  type Qd130Kind,
  type Qd130Row,
} from '@viethuong/xml130';
import React, { useEffect, useMemo, useState } from 'react';
import { bhytCong, bhytKySo, bhytKySoStatus, type BhytCongResult, type BhytKySoStatus } from '../lib/legacy-api';
import { useSearchParams } from 'react-router';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  buildAndStoreXml130,
  claimsByMaLk,
  claimStatusOf,
  listBhytEncountersBetween,
  loadBangKe,
  maLkFromEncounter,
  markSubmittedManual,
  toXmlInput,
  type BangKeBundle,
} from '../lib/bhyt-claim';
import { gdGhiNhan, gdKiemTra, gdTrangThai, type GdHoSoRef, type GdTrangThai } from '../lib/bhyt-gd';

/**
 * WinSoft frmGDBH_UploadALL_QD130 — BH | Kết xuất dữ liệu gửi GĐ_BHXH (1317×602).
 * Hồ sơ BHYT của lượt khám trên HIS MỚI (hồ sơ WinSoft vẫn gửi bằng WinSoft).
 *  - Lọc: từ ngày–đến ngày hoặc theo tháng/năm quyết toán, Mã LK, trạng thái
 *  - 15 tab XML1–XML15: đúng trường QĐ 130 như WinSoft
 *  - Kiểm tra XML · Xuất XML (gói GIAMDINHHS, chưa ký số) · Xuất Excel
 *  - Sau khi tải file lên cổng BHXH thủ công: "Đánh dấu đã gửi GĐ"
 *  - Gửi HS GĐ qua API cổng (chế độ thử khi chưa bật) — trạng thái gửi theo MA_LK lưu core (/bhyt/gd), hồ sơ đã gửi không gửi lại
 *  - Xuất File HS (frmBHYT_UploadHSGDBHYT_130_HSSK_VNeID): mỗi hồ sơ 1 file GIAMDINHHS, tùy chọn ký số HS
 */

type Loaded = { encounter: Encounter; bundle: BangKeBundle; hoSo: Qd130HoSo; claim?: Claim; gd?: GdTrangThai };
const refOf = (i: Loaded): GdHoSoRef => {
  const x1 = i.hoSo.tables.XML1?.[0] || {};
  return { maLk: i.hoSo.maLk, encounterRef: `Encounter/${i.encounter.id}`, tTongchi: Number(x1.T_TONGCHI_BV) || 0, tBhtt: Number(x1.T_BHTT) || 0 };
};
type Filter = 'luu-bv01' | 'chua-gd' | 'da-gd';

const pad = (n: number): string => String(n).padStart(2, '0');
const todayIso = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function downloadText(name: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function toCsv(kind: Qd130Kind, rows: Qd130Row[]): string {
  const fields = QD130_SPEC[kind].fields.map((f) => f[0]);
  const cell = (v: unknown): string => {
    const s = v == null ? '' : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [fields.join(','), ...rows.map((r) => fields.map((f) => cell(r[f])).join(','))].join('\r\n');
}

const BTN: React.CSSProperties = {
  height: 32,
  fontSize: 12,
  cursor: 'pointer',
  background: 'linear-gradient(#fdfdfd,#e2e8f0)',
  border: '1px solid #a5acb5',
};

export function GiamDinhXuatXmlPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const now = new Date();
  const [from, setFrom] = useState(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`);
  const [to, setTo] = useState(todayIso());
  const [byQt, setByQt] = useState(false);
  const [thangQt, setThangQt] = useState(now.getMonth() + 1);
  const [namQt, setNamQt] = useState(now.getFullYear());
  const [sp] = useSearchParams();
  const [maLk, setMaLk] = useState(sp.get('malk') || '');
  const [filter, setFilter] = useState<Filter>(sp.get('malk') ? 'chua-gd' : 'luu-bv01');
  const [items, setItems] = useState<Loaded[]>([]);
  const [tab, setTab] = useState<Qd130Kind>('XML1');
  const [busy, setBusy] = useState<string>();
  const [issues, setIssues] = useState<Qd130Issue[] | null>(null);
  const [lastFile, setLastFile] = useState<string>();
  const [kySo, setKySo] = useState<BhytKySoStatus>();
  const [congRes, setCongRes] = useState<BhytCongResult & { file?: string; count?: number }>();
  const [kySoHs, setKySoHs] = useState(false);
  useEffect(() => {
    if (!site?.cskcbCode) return;
    bhytKySoStatus(site.cskcbCode)
      .then(setKySo)
      .catch((e: Error) => setKySo({ ok: false, error: e.message, signer: { configured: false, error: e.message }, cong: { enabled: false, account: null, base: '' } }));
  }, [site?.cskcbCode]);

  const load = async (): Promise<void> => {
    if (!site) return;
    setBusy('Đang tải hồ sơ...');
    setIssues(null);
    setLastFile(undefined);
    try {
      // Theo tháng QT: lấy cả tháng đó (ngày ra trong tháng)
      const f = byQt ? `${namQt}-${pad(thangQt)}-01` : from;
      const t = byQt ? `${namQt}-${pad(thangQt)}-${pad(new Date(namQt, thangQt, 0).getDate())}` : to;
      const [encs, claims] = await Promise.all([listBhytEncountersBetween(medplum, site, f, t), claimsByMaLk(medplum, site)]);
      const gdMap = new Map<string, GdTrangThai>();
      const lks = encs.filter((e) => e.status === 'finished').map(maLkFromEncounter);
      for (let i = 0; i < lks.length; i += 200) {
        for (const g of (await gdTrangThai(site.cskcbCode || '', lks.slice(i, i + 200))).rows) gdMap.set(g.ma_lk, g);
      }
      const out: Loaded[] = [];
      for (const enc of encs) {
        if (!enc.id || enc.status !== 'finished') continue;
        const lk = maLkFromEncounter(enc);
        if (maLk.trim() && !lk.includes(maLk.trim())) continue;
        const claim = claims.get(lk);
        const gd = gdMap.get(lk);
        const st = gd?.status === 'da_gui' ? 'submitted' : gd?.status === 'mo_lai' ? 'ready' : claimStatusOf(claim);
        if (filter === 'da-gd' && st !== 'submitted') continue;
        if (filter === 'chua-gd' && (st !== 'ready' || (!claim && !gd))) continue;
        if (filter === 'luu-bv01' && st === 'submitted') continue;
        const bundle = await loadBangKe(medplum, enc.id, site);
        const input = toXmlInput(bundle, site);
        const hoSo = hoSoFromInput(input, byQt ? { namQt, thangQt } : {});
        out.push({ encounter: enc, bundle, hoSo, claim, gd });
      }
      setItems(out);
      if (!out.length) showNotification({ color: 'yellow', message: 'Không có hồ sơ BHYT nào khớp điều kiện' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const rows = useMemo(() => items.flatMap((i) => i.hoSo.tables[tab] || []), [items, tab]);
  const columns: WsColumn<Qd130Row>[] = useMemo(
    () =>
      QD130_SPEC[tab].fields.map(([name, type]) => ({
        field: name,
        caption: name,
        width: name.length > 14 ? 150 : 110,
        align: type === 'string' ? 'left' : 'right',
      })),
    [tab]
  );

  const check = (): Qd130Issue[] => {
    const all = items.flatMap((i) => validateQd130HoSo(i.hoSo));
    setIssues(all);
    const err = all.filter((i) => i.level === 'error').length;
    showNotification({
      color: err ? 'red' : 'teal',
      message: err ? `${err} lỗi — sửa trước khi gửi giám định` : `Hợp lệ (${all.length} cảnh báo)`,
    });
    return all;
  };

  /** Gói GIAMDINHHS các hồ sơ hợp lệ (bỏ hồ sơ lỗi). */
  const buildPackage = (): { name: string; xml: string; count: number; skipped: number; items: Loaded[] } | undefined => {
    if (!site?.cskcbCode || !items.length) return undefined;
    const all = check();
    const errLk = new Set(all.filter((i) => i.level === 'error').map((i) => i.maLk));
    const ok = items.filter((i) => !errLk.has(i.hoSo.maLk));
    if (!ok.length) return undefined;
    const ngayLap = vn12(new Date().toISOString()).slice(0, 8);
    const name = giamDinhFileName(site.cskcbCode, ngayLap, ok.length === 1 ? ok[0].hoSo.maLk : undefined);
    return { name, xml: buildGiamDinhHs({ maCskcb: site.cskcbCode, ngayLap, hoSo: ok.map((i) => i.hoSo) }), count: ok.length, skipped: errLk.size, items: ok };
  };

  const exportXml = (): void => {
    const p = buildPackage();
    if (!p) return;
    downloadText(p.name, p.xml, 'application/xml');
    setLastFile(p.name);
    if (site?.cskcbCode) gdGhiNhan(site.cskcbCode, 'xuat', p.items.map(refOf), { fileName: p.name }).catch(() => undefined);
    showNotification({
      color: p.skipped ? 'orange' : 'teal',
      message: `Đã xuất ${p.count} hồ sơ vào ${p.name}${p.skipped ? ` · bỏ qua ${p.skipped} hồ sơ lỗi` : ''}. File chưa ký số.`,
    });
  };

  /** Ký số bằng chứng thư của cơ sở rồi tải file (tải lên cổng thủ công nếu chưa bật gửi API). */
  const exportSigned = async (): Promise<void> => {
    const p = buildPackage();
    if (!p || !site?.cskcbCode) return;
    setBusy('Đang ký số...');
    try {
      const r = await bhytKySo(site.cskcbCode, p.xml);
      if (!r.ok || !r.xml) throw new Error(r.error || 'Ký số thất bại');
      downloadText(p.name, r.xml, 'application/xml');
      setLastFile(p.name);
      await gdGhiNhan(site.cskcbCode, 'ky-so', p.items.map(refOf), { fileName: p.name, content: r.cert?.subject?.split('\n')[0] });
      showNotification({ color: 'teal', message: `Đã ký số ${p.count} hồ sơ (${r.cert?.subject?.split('\n')[0] || 'chứng thư cơ sở'}) → ${p.name}` });
    } catch (e) {
      showNotification({ color: 'red', title: 'Ký số', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  /** Gửi HS GĐ qua API cổng: luôn ký số; gửi thật chỉ khi cổng đã bật + người dùng xác nhận. */
  const sendCong = async (): Promise<void> => {
    const p = buildPackage();
    if (!p || !site?.cskcbCode) return;
    try {
      const kt = await gdKiemTra(site.cskcbCode, p.items.map(refOf));
      if (!kt.ok) {
        showNotification({
          color: 'red',
          title: 'Không gửi lại hồ sơ',
          message: [kt.da_gui.length ? `Đã gửi GĐ: ${kt.da_gui.join(', ')} (mở lại ở màn Upload HS GĐ)` : '', kt.khac_luot.length ? `MA_LK của lượt khám khác: ${kt.khac_luot.join(', ')}` : ''].filter(Boolean).join(' · '),
        });
        return;
      }
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
      return;
    }
    const real =
      !!kySo?.cong.enabled &&
      window.confirm(`GỬI THẬT ${p.count} hồ sơ (${p.name}) lên cổng giám định BHXH?\nHồ sơ sẽ được ký số bằng chứng thư của cơ sở trước khi gửi.`);
    setBusy(real ? 'Đang gửi cổng BHXH...' : 'Đang ký số (chế độ thử)...');
    try {
      const r = await bhytCong(site.cskcbCode, 'gui-ho-so', p.xml, real);
      setCongRes({ ...r, file: p.name, count: p.count });
      const content = r.dryRun ? r.message : `Mã kết quả ${String(r.maKetQua ?? '')} · ${r.thongDiep || r.error || ''}`;
      await gdGhiNhan(site.cskcbCode, r.dryRun ? 'gui-thu' : 'gui-cong', p.items.map(refOf), { fileName: p.name, ok: r.ok, maGiaoDich: r.maGiaoDich, content });
      if (!r.dryRun && r.ok) {
        // Cổng đã tiếp nhận: Claim Medplum → Đã GĐ (như WinSoft cập nhật SendFile theo MA_LK)
        for (const it of p.items) {
          const { claim } = await buildAndStoreXml130(medplum, it.bundle, site);
          await markSubmittedManual(medplum, claim, site, `${p.name}${r.maGiaoDich ? ` · mã GD ${r.maGiaoDich}` : ''}`);
        }
        await load();
      }
    } catch (e) {
      showNotification({ color: 'red', title: 'Cổng BHXH', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  /** frmBHYT_UploadHSGDBHYT_130_HSSK_VNeID — mỗi hồ sơ hợp lệ 1 file KCB{CSKCB}_{MA_LK}_{ngày}.xml (tùy chọn ký số). */
  const exportHssk = async (): Promise<void> => {
    if (!site?.cskcbCode || !items.length) return;
    const all = check();
    const errLk = new Set(all.filter((i) => i.level === 'error').map((i) => i.maLk));
    const ok = items.filter((i) => !errLk.has(i.hoSo.maLk));
    if (!ok.length) return;
    setBusy(kySoHs ? 'Đang ký số từng hồ sơ...' : 'Đang xuất file từng hồ sơ...');
    const ngayLap = vn12(new Date().toISOString()).slice(0, 8);
    let n = 0;
    try {
      for (const it of ok) {
        const name = giamDinhFileName(site.cskcbCode, ngayLap, it.hoSo.maLk);
        let xml = buildGiamDinhHs({ maCskcb: site.cskcbCode, ngayLap, hoSo: [it.hoSo] });
        if (kySoHs) {
          const r = await bhytKySo(site.cskcbCode, xml);
          if (!r.ok || !r.xml) throw new Error(`${it.hoSo.maLk}: ${r.error || 'ký số thất bại'}`);
          xml = r.xml;
        }
        downloadText(name, xml, 'application/xml');
        n++;
      }
      await gdGhiNhan(site.cskcbCode, 'xuat-hssk', ok.map(refOf), { content: `${n} file${kySoHs ? ' đã ký số' : ''}` });
      showNotification({ color: 'teal', message: `Đã xuất ${n} file hồ sơ${kySoHs ? ' (đã ký số)' : ''}${errLk.size ? ` · bỏ qua ${errLk.size} hồ sơ lỗi` : ''}` });
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const markSent = async (): Promise<void> => {
    if (!site || !lastFile) return;
    if (!window.confirm(`Đánh dấu ĐÃ GỬI GIÁM ĐỊNH cho các hồ sơ trong ${lastFile}?\nChỉ làm sau khi đã tải file lên cổng BHXH thành công.`)) return;
    setBusy('Đang cập nhật trạng thái...');
    const errLk = new Set((issues || []).filter((i) => i.level === 'error').map((i) => i.maLk));
    let n = 0;
    try {
      await gdGhiNhan(site.cskcbCode || '', 'danh-dau', items.filter((it) => !errLk.has(it.hoSo.maLk)).map(refOf), { fileName: lastFile, content: 'Tải lên cổng BHXH thủ công' });
      for (const it of items) {
        if (errLk.has(it.hoSo.maLk)) continue;
        const { claim } = await buildAndStoreXml130(medplum, it.bundle, site);
        await markSubmittedManual(medplum, claim, site, lastFile);
        n++;
      }
      showNotification({ color: 'teal', message: `Đã đánh dấu ${n} hồ sơ: Đã GĐ` });
      await load();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const tabIssues = (issues || []).filter((i) => i.table === tab);

  return (
    <Box style={{ minWidth: 1317 }}>
      <WsGroup
        title="Thông Tin Kết Xuất File XML QĐ_3176"
        right={
          <button type="button" style={{ ...BTN, height: 22 }} disabled={!rows.length} onClick={() => downloadText(`4750_${tab.toLowerCase()}.csv`, toCsv(tab, rows), 'text/csv')}>
            Xuất Excel
          </button>
        }
        bodyStyle={{ padding: 0, display: 'flex', height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 64px)', minHeight: 560 }}
      >
        <Box style={{ width: 300, flex: 'none', borderRight: '1px solid #9db4d6', padding: 8, fontSize: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Text size="xs" c="dimmed">
            Cơ sở {site?.cskcbCode} · hồ sơ BHYT trên HIS mới (hồ sơ WinSoft vẫn gửi bằng WinSoft)
          </Text>
          <label>
            Từ ngày <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} disabled={byQt} style={{ width: 130 }} />
          </label>
          <label>
            Đến ngày <input type="date" value={to} onChange={(e) => setTo(e.target.value)} disabled={byQt} style={{ width: 130 }} />
          </label>
          <label>
            <input type="checkbox" checked={byQt} onChange={(e) => setByQt(e.target.checked)} /> Theo tháng quyết toán
          </label>
          <div>
            Tháng QT:{' '}
            <select value={thangQt} onChange={(e) => setThangQt(Number(e.target.value))} disabled={!byQt}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>{' '}
            Năm QT:{' '}
            <input type="number" value={namQt} onChange={(e) => setNamQt(Number(e.target.value))} disabled={!byQt} style={{ width: 70 }} />
          </div>
          <label>
            Mã LK: <input value={maLk} onChange={(e) => setMaLk(e.target.value)} style={{ width: 190 }} />
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 4 }}>
            <label>
              <input type="radio" checked={filter === 'luu-bv01'} onChange={() => setFilter('luu-bv01')} /> Lưu BV01
            </label>
            <label>
              <input type="radio" checked={filter === 'chua-gd'} onChange={() => setFilter('chua-gd')} /> Lưu BV, chưa gửi GĐ
            </label>
            <label>
              <input type="radio" checked={filter === 'da-gd'} onChange={() => setFilter('da-gd')} /> Đã GĐ
            </label>
          </div>
          <button type="button" style={BTN} onClick={() => void load()} disabled={!!busy}>
            {busy || 'Xem dữ liệu'}
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, marginTop: 6 }}>
            <button type="button" style={BTN} onClick={() => check()} disabled={!items.length}>
              Kiểm tra XML
            </button>
            <button type="button" style={BTN} onClick={exportXml} disabled={!items.length}>
              Xuất XML
            </button>
            <Tooltip label="Xuất File Chi Tiết Từng Hồ Sơ theo QĐ4750 → QĐ3176 (mỗi hồ sơ 1 file; tick Ký số HS để ký)">
              <button type="button" style={BTN} onClick={() => void exportHssk()} disabled={!items.length || !!busy}>
                Xuất File HS
              </button>
            </Tooltip>
            <Tooltip
              label={
                kySo?.cong.enabled
                  ? 'Ký số rồi gửi qua API cổng giám định (có hỏi xác nhận)'
                  : 'Chế độ thử: ký số + xem trước yêu cầu gửi, KHÔNG gửi (bật BHXH_CONG_ENABLED=1 để gửi thật)'
              }
            >
              <button type="button" style={BTN} onClick={() => void sendCong()} disabled={!items.length || !!busy}>
                Gửi HS GĐ{kySo?.cong.enabled ? '' : ' (thử)'}
              </button>
            </Tooltip>
            <button
              type="button"
              style={{ ...BTN, gridColumn: 'span 2' }}
              onClick={() => void exportSigned()}
              disabled={!items.length || !!busy || !kySo?.signer.configured}
              title={kySo?.signer.configured ? '' : kySo?.signer.error}
            >
              Xuất XML &amp; Ký số
            </button>
          </div>
          <label style={{ fontSize: 12 }} title={kySo?.signer.configured ? '' : kySo?.signer.error}>
            <input type="checkbox" checked={kySoHs} disabled={!kySo?.signer.configured} onChange={(e) => setKySoHs(e.target.checked)} /> Ký số HS (Xuất File HS)
          </label>
          {lastFile ? (
            <button type="button" style={{ ...BTN, background: '#e6f4ea' }} onClick={() => void markSent()} disabled={!!busy}>
              Đánh dấu đã gửi GĐ ({lastFile})
            </button>
          ) : null}
          <Text size="xs" c={kySo?.signer.configured ? (kySo.signer.expired ? 'red' : 'teal.8') : 'orange.8'}>
            {kySo?.signer.configured
              ? `Chứng thư: ${(kySo.signer.subject || '').split('\n').find((x) => x.startsWith('CN=')) || kySo.signer.subject} · hạn ${kySo.signer.validTo}${kySo.signer.expired ? ' (HẾT HẠN)' : ''}`
              : `Ký số: ${kySo?.signer.error || 'đang kiểm tra...'}`}
          </Text>
          <Text size="xs" c={kySo?.cong.enabled ? 'red.8' : 'dimmed'}>
            Cổng BHXH: {kySo?.cong.enabled ? `ĐANG BẬT GỬI THẬT · TK ${kySo.cong.account || '(chưa cấu hình)'}` : 'chế độ thử (không gửi)'}
          </Text>
          <Text size="sm" fw={700} mt="auto">
            Tổng HS: {items.length}
          </Text>
          {issues ? (
            <Text size="xs" c={issues.some((i) => i.level === 'error') ? 'red' : 'teal'}>
              Kiểm tra: {issues.filter((i) => i.level === 'error').length} lỗi · {issues.filter((i) => i.level === 'warn').length} cảnh báo
            </Text>
          ) : null}
        </Box>

        <Box style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Box style={{ display: 'flex', flexWrap: 'wrap', background: '#dbe6f5', borderBottom: '1px solid #9db4d6' }}>
            {([...QD130_KCB_KINDS.slice(0, 5), 'XML11', 'XML13', 'XML6', 'XML7', 'XML8', 'XML9', 'XML10', 'XML12', 'XML14', 'XML15'] as Qd130Kind[]).map((k) => {
              const n = items.reduce((a, i) => a + (i.hoSo.tables[k]?.length || 0), 0);
              const err = (issues || []).some((i) => i.table === k && i.level === 'error');
              return (
                <div
                  key={k}
                  onClick={() => setTab(k)}
                  style={{
                    padding: '3px 8px',
                    fontSize: 11,
                    cursor: 'pointer',
                    fontWeight: tab === k ? 700 : 400,
                    color: err ? '#c00' : tab === k ? 'navy' : undefined,
                    background: tab === k ? '#fff' : undefined,
                    borderRight: '1px solid #9db4d6',
                  }}
                  title={QD130_TITLES[k]}
                >
                  {QD130_TITLES[k]} {n ? `(${n})` : ''}
                </div>
              );
            })}
          </Box>
          {tabIssues.length ? (
            <Alert color="red" p={6} m={4} style={{ maxHeight: 120, overflow: 'auto' }}>
              {tabIssues.slice(0, 50).map((i, k) => (
                <div key={k} style={{ fontSize: 12 }}>
                  [{i.level === 'error' ? 'LỖI' : 'cảnh báo'}] {i.maLk}
                  {i.row ? ` dòng ${i.row}` : ''}
                  {i.field ? ` · ${i.field}` : ''}: {i.message}
                </div>
              ))}
            </Alert>
          ) : null}
          <Box style={{ flex: 1, minHeight: 0, padding: 2 }}>
            <WsGrid
              columns={columns}
              rows={rows}
              height="100%"
              rowKey={(r, i) => `${r.MA_LK}-${r.STT ?? ''}-${i}`}
              emptyText={busy ? 'Đang tải...' : 'Chọn điều kiện rồi bấm Xem dữ liệu'}
            />
          </Box>
        </Box>
      </WsGroup>
      <Modal opened={!!congRes} onClose={() => setCongRes(undefined)} title={congRes?.label || 'Gửi hồ sơ giám định'} size="lg">
        {congRes ? (
          <Stack gap="xs">
            {congRes.dryRun ? (
              <Alert color="yellow" p="xs" title="Chế độ thử — CHƯA gửi lên cổng">
                {congRes.message}
              </Alert>
            ) : (
              <Alert color={congRes.ok ? 'teal' : 'red'} p="xs" title={congRes.ok ? 'Cổng đã tiếp nhận' : 'Cổng trả lỗi'}>
                Mã kết quả: <b>{String(congRes.maKetQua ?? '')}</b> · Mã giao dịch: <b>{congRes.maGiaoDich || '—'}</b> · Thời gian:{' '}
                {congRes.thoiGianTiepNhan || '—'}
                <br />
                {congRes.thongDiep}
              </Alert>
            )}
            <Text size="sm">
              {congRes.count} hồ sơ · {congRes.file} · đã ký số {congRes.signedXml ? '✓' : '—'}
            </Text>
            {congRes.request ? (
              <Code block>
                {`POST ${congRes.request.url}\nHeader: ${congRes.request.headers.join(', ')}\n` +
                  Object.entries(congRes.request.fields)
                    .map(([k, v]) => `${k} = ${v}`)
                    .join('\n')}
              </Code>
            ) : null}
            <Group justify="flex-end">
              {congRes.signedXml && congRes.file ? (
                <Button variant="default" onClick={() => downloadText(congRes.file as string, congRes.signedXml as string, 'application/xml')}>
                  Tải file đã ký
                </Button>
              ) : null}
              <Button onClick={() => setCongRes(undefined)}>Đóng</Button>
            </Group>
          </Stack>
        ) : null}
      </Modal>
    </Box>
  );
}
