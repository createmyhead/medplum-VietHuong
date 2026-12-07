/**
 * Đợt 7 — tiếp đón (WinSoft):
 *   /tiep-don/thong-tuyen  frmHis_KiemTraThongTuyenBHYT — tra cứu thông tuyến thẻ BHYT trên cổng BHXH (qua gateway, mặc định chế độ thử),
 *                          đánh giá hạn thẻ / nơi ĐKBĐ, lịch sử KCB, lưu nhật ký tra cứu vào core
 *   /tiep-don/giu-the      frmHis_TraTheBHYT_CMND — nhận giữ / trả thẻ BHYT, CCCD theo lượt khám trong ngày
 */
import { Alert, Checkbox, Group, Modal, Select, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { Coverage, Encounter, Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { BHYT_CARD_SYSTEM } from '../lib/bhyt';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { CCCD_SYSTEM } from '../lib/site';
import {
  danhGiaThongTuyen,
  LOAI_GIAY,
  listGiuThe,
  listTraCuu,
  luuTraCuu,
  nhanThe,
  traCuuThongTuyen,
  traThe,
  type LichSuKcb,
  type TheGiu,
  type TraCuuKq,
  type TraCuuLog,
} from '../lib/tiep-don';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
const LBL: React.CSSProperties = { fontSize: 12, width: 110, display: 'inline-block' };
const errMsg = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const CB_KEY = 'viethuong.traCuuCanBo';

function useCode(): string {
  const { site } = useActiveSite();
  return site?.cskcbCode || '';
}

// ======================= Kiểm tra thông tuyến BHYT =======================
export function ThongTuyenPage(): React.JSX.Element {
  const code = useCode();
  const saved = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(CB_KEY) || '{}') as { hoTenCb?: string; cccdCb?: string };
    } catch {
      return {};
    }
  }, []);
  const [f, setF] = useState({ maThe: '', hoTen: '', ngaySinh: '', hoTenCb: saved.hoTenCb || '', cccdCb: saved.cccdCb || '' });
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [kq, setKq] = useState<TraCuuKq>();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [log, setLog] = useState<TraCuuLog[]>([]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: k === 'maThe' ? e.target.value.toUpperCase() : e.target.value });

  const loadLog = useCallback(async () => {
    if (!code) return;
    try {
      setLog((await listTraCuu(code, { from, to })).rows);
    } catch (e) {
      errMsg(e);
    }
  }, [code, from, to]);
  useEffect(() => {
    void loadLog();
  }, [loadLog]);

  const traCuu = async (): Promise<void> => {
    if (!code) return;
    setBusy(true);
    setKq(undefined);
    try {
      localStorage.setItem(CB_KEY, JSON.stringify({ hoTenCb: f.hoTenCb, cccdCb: f.cccdCb }));
      const r = await traCuuThongTuyen(code, f, confirm);
      if (r.error) throw new Error(r.error);
      setKq(r);
      await luuTraCuu(code, { maThe: f.maThe, hoTen: f.hoTen, ngaySinh: f.ngaySinh, maKetQua: r.maKetQua, thongDiep: r.thongDiep || r.message, dryRun: !!r.dryRun, ketQua: r.ketQua });
      await loadLog();
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(false);
    }
  };

  const dg = kq ? danhGiaThongTuyen(kq, code) : undefined;
  const ls: LichSuKcb[] = (kq?.ketQua?.dsLichSuKCB2018 || kq?.ketQua?.dsLichSuKCB || []) as LichSuKcb[];
  const info = kq?.ketQua || {};
  const show = (k: string): string => (info[k] == null ? '' : String(info[k]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Group align="stretch" gap={6} wrap="nowrap">
        <WsGroup title="Thông tin tra cứu" style={{ width: 380 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label><span style={LBL}>Mã thẻ BHYT</span><input style={{ ...INP, width: 200 }} value={f.maThe} onChange={set('maThe')} placeholder="DN4797512345678" /></label>
            <label><span style={LBL}>Họ tên</span><input style={{ ...INP, width: 200 }} value={f.hoTen} onChange={set('hoTen')} /></label>
            <label><span style={LBL}>Ngày sinh</span><input style={{ ...INP, width: 200 }} value={f.ngaySinh} onChange={set('ngaySinh')} placeholder="dd/MM/yyyy hoặc yyyy" /></label>
            <label><span style={LBL}>Cán bộ tra cứu</span><input style={{ ...INP, width: 200 }} value={f.hoTenCb} onChange={set('hoTenCb')} /></label>
            <label><span style={LBL}>CCCD cán bộ</span><input style={{ ...INP, width: 200 }} value={f.cccdCb} onChange={set('cccdCb')} maxLength={12} /></label>
            <Checkbox size="xs" label="Gọi cổng BHXH thật (cần BHXH_CONG_ENABLED=1 ở gateway)" checked={confirm} onChange={(e) => setConfirm(e.currentTarget.checked)} />
            <Group gap={4}>
              <button type="button" style={BTN} disabled={busy || !code} onClick={() => void traCuu()}>{busy ? 'Đang tra…' : 'Kiểm tra'}</button>
              <button type="button" style={BTN} onClick={() => { setF({ ...f, maThe: '', hoTen: '', ngaySinh: '' }); setKq(undefined); }}>Làm mới</button>
            </Group>
          </div>
        </WsGroup>
        <WsGroup title="Kết quả" style={{ flex: 1 }}>
          {!kq && <Text size="xs" c="dimmed">Nhập thông tin thẻ rồi bấm Kiểm tra.</Text>}
          {kq && dg && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Alert color={kq.dryRun ? 'yellow' : dg.ok ? 'green' : 'red'} p={6} title={kq.dryRun ? 'Chế độ thử' : dg.ok ? 'Thẻ hợp lệ — thông tuyến' : 'Thẻ có vấn đề'}>
                <Text size="xs">{kq.dryRun ? kq.message : `${kq.maKetQua || ''} ${kq.thongDiep || ''}`}</Text>
                {dg.ghiChu.map((g) => <Text key={g} size="xs">• {g}</Text>)}
              </Alert>
              {!kq.dryRun && (
                <table style={{ fontSize: 12 }}>
                  <tbody>
                    <tr><td style={LBL}>Họ tên</td><td>{show('hoTen')}</td><td style={LBL}>Giới tính</td><td>{show('gioiTinh')}</td></tr>
                    <tr><td style={LBL}>Mã thẻ mới</td><td>{show('maTheMoi')}</td><td style={LBL}>Mã KV</td><td>{show('maKV')}</td></tr>
                    <tr><td style={LBL}>Hạn thẻ</td><td>{show('gtTheTu')} – {show('gtTheDen')}</td><td style={LBL}>Nơi ĐKBĐ</td><td>{show('maDKBD')}</td></tr>
                    <tr><td style={LBL}>Đủ 5 năm LT</td><td>{show('ngayDu5Nam')}</td><td style={LBL}>Địa chỉ</td><td>{show('diaChi')}</td></tr>
                  </tbody>
                </table>
              )}
              {kq.dryRun && kq.request && <Text size="xs" c="dimmed">Sẽ gọi: {kq.request.url}</Text>}
            </div>
          )}
        </WsGroup>
      </Group>
      {ls.length > 0 && (
        <WsGroup title={`Lịch sử KCB (${ls.length})`}>
          <WsGrid
            height={180}
            rows={ls as Record<string, unknown>[]}
            rowKey={(r, i) => `${r.maHoSo || ''}-${i}`}
            columns={[
              { field: 'maCSKCB', caption: 'Mã CSKCB', width: 80 },
              { field: 'ngayVao', caption: 'Ngày vào', width: 110 },
              { field: 'ngayRa', caption: 'Ngày ra', width: 110 },
              { field: 'tenBenh', caption: 'Tên bệnh', width: 320 },
              { field: 'tinhTrang', caption: 'Tình trạng', width: 80 },
              { field: 'kqDieuTri', caption: 'KQ điều trị', width: 80 },
            ]}
          />
        </WsGroup>
      )}
      <WsGroup
        title="Nhật ký tra cứu"
        right={
          <Group gap={4}>
            <span style={{ fontSize: 12 }}>Từ</span><input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>đến</span><input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
          </Group>
        }
      >
        <WsGrid
          height={260}
          rows={log}
          rowKey={(r) => String(r.id)}
          emptyText="Chưa có lượt tra cứu"
          onRowDoubleClick={(r) => setF({ ...f, maThe: r.ma_the, hoTen: r.ho_ten || '', ngaySinh: r.ngay_sinh || '' })}
          columns={[
            { field: 'created_at', caption: 'Thời gian', width: 120 },
            { field: 'ma_the', caption: 'Mã thẻ', width: 130 },
            { field: 'ho_ten', caption: 'Họ tên', width: 180 },
            { field: 'ngay_sinh', caption: 'Ngày sinh', width: 80 },
            { field: 'ma_ket_qua', caption: 'Mã KQ', width: 55 },
            { field: 'thong_diep', caption: 'Thông điệp', width: 300 },
            { field: 'dry_run', caption: 'Thử', width: 40 },
            { field: 'created_by', caption: 'Người tra', width: 140 },
          ]}
        />
      </WsGroup>
    </div>
  );
}

// ======================= Giữ / trả thẻ BHYT - CCCD =======================
type LuotRow = { encounterRef: string; patientRef: string; hoTen: string; gio: string; trangThai: string; dangGiu: string };

export function GiuThePage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [ngay, setNgay] = useState(today());
  const [luot, setLuot] = useState<LuotRow[]>([]);
  const [giu, setGiu] = useState<TheGiu[]>([]);
  const [trangThai, setTrangThai] = useState<'dang-giu' | 'da-tra' | 'all'>('dang-giu');
  const [chon, setChon] = useState<Set<number>>(new Set());
  const [nhan, setNhan] = useState<LuotRow>();

  const load = useCallback(async () => {
    if (!code) return;
    try {
      const comp: Record<string, string> = site?.organizationId ? { _compartment: `Organization/${site.organizationId}` } : {};
      const [encs, g] = await Promise.all([
        fetchAll<Encounter>(medplum, 'Encounter', { ...comp, date: [`ge${ngay}`, `le${ngay}T23:59:59`], _sort: '-date' }, 2000),
        listGiuThe(code, { trangThai, from: ngay, to: ngay }),
      ]);
      const dang = await listGiuThe(code, { trangThai: 'dang-giu' });
      const pts = await byIds<Patient>(medplum, 'Patient', encs.map((e) => e.subject?.reference));
      const held = new Map<string, string[]>();
      for (const r of dang.rows) held.set(r.encounter_ref, [...(held.get(r.encounter_ref) || []), LOAI_GIAY[r.loai]]);
      setLuot(
        encs
          .filter((e) => e.status !== 'entered-in-error' && e.status !== 'cancelled')
          .map((e) => {
            const p = pts.get(e.subject?.reference || '');
            return {
              encounterRef: `Encounter/${e.id}`,
              patientRef: e.subject?.reference || '',
              hoTen: p?.name?.[0] ? formatHumanName(p.name[0]) : e.subject?.display || '',
              gio: e.period?.start || '',
              trangThai: e.status,
              dangGiu: (held.get(`Encounter/${e.id}`) || []).join(', '),
            };
          })
      );
      setGiu(g.rows);
      setChon(new Set());
    } catch (e) {
      errMsg(e);
    }
  }, [code, medplum, ngay, site?.organizationId, trangThai]);
  useEffect(() => {
    void load();
  }, [load]);

  const tra = async (ids: number[]): Promise<void> => {
    if (!ids.length) return;
    try {
      const r = await traThe(code, ids);
      showNotification({ color: 'green', message: `Đã trả ${r.tra} giấy tờ` });
      await load();
    } catch (e) {
      errMsg(e);
    }
  };

  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'stretch' }}>
      <WsGroup
        title="Lượt khám trong ngày"
        style={{ flex: 1 }}
        right={<input type="date" style={INP} value={ngay} onChange={(e) => setNgay(e.target.value)} />}
      >
        <WsGrid
          height="calc(100dvh - 150px)"
          rows={luot}
          rowKey={(r) => r.encounterRef}
          emptyText="Không có lượt khám"
          onRowDoubleClick={(r) => setNhan(r)}
          columns={[
            { field: 'gio', caption: 'Giờ đến', width: 110 },
            { field: 'hoTen', caption: 'Họ tên', width: 190 },
            { field: 'trangThai', caption: 'Trạng thái', width: 80 },
            { field: 'dangGiu', caption: 'Đang giữ', width: 140, render: (r) => <span style={{ color: '#c92a2a' }}>{r.dangGiu}</span> },
            { field: 'x', caption: '', width: 70, render: (r) => <button type="button" style={{ ...BTN, height: 18 }} onClick={() => setNhan(r)}>Nhận thẻ</button> },
          ]}
        />
      </WsGroup>
      <WsGroup
        title="Thẻ / giấy tờ đang giữ"
        style={{ flex: 1.2 }}
        right={
          <Group gap={4}>
            <select style={INP} value={trangThai} onChange={(e) => setTrangThai(e.target.value as typeof trangThai)}>
              <option value="dang-giu">Đang giữ (mọi ngày)</option>
              <option value="da-tra">Đã trả trong ngày</option>
              <option value="all">Tất cả trong ngày</option>
            </select>
            <button type="button" style={{ ...BTN, height: 22 }} disabled={!chon.size} onClick={() => void tra([...chon])}>Trả thẻ đã chọn ({chon.size})</button>
          </Group>
        }
      >
        <WsGrid
          height="calc(100dvh - 150px)"
          rows={giu}
          rowKey={(r) => String(r.id)}
          emptyText="Không có"
          onRowDoubleClick={(r) => !r.tra_at && void tra([r.id])}
          columns={[
            {
              field: 'chon',
              caption: '',
              width: 26,
              render: (r) =>
                r.tra_at ? null : (
                  <input
                    type="checkbox"
                    checked={chon.has(r.id)}
                    onChange={(e) => {
                      const s = new Set(chon);
                      if (e.target.checked) s.add(r.id);
                      else s.delete(r.id);
                      setChon(s);
                    }}
                  />
                ),
            },
            { field: 'patient_name', caption: 'Họ tên', width: 170 },
            { field: 'loai', caption: 'Loại', width: 80, render: (r) => LOAI_GIAY[r.loai] },
            { field: 'so_the', caption: 'Số thẻ / CCCD', width: 130 },
            { field: 'nhan_at', caption: 'Nhận lúc', width: 110 },
            { field: 'nhan_by', caption: 'Người nhận', width: 120 },
            { field: 'tra_at', caption: 'Trả lúc', width: 110 },
            { field: 'note', caption: 'Ghi chú', width: 160 },
          ]}
        />
      </WsGroup>
      {nhan && <NhanTheModal code={code} luot={nhan} onClose={() => setNhan(undefined)} onDone={() => { setNhan(undefined); void load(); }} />}
    </div>
  );
}

function NhanTheModal(props: { code: string; luot: LuotRow; onClose: () => void; onDone: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const [loai, setLoai] = useState<TheGiu['loai']>('bhyt');
  const [soThe, setSoThe] = useState('');
  const [note, setNote] = useState('');
  const [goiY, setGoiY] = useState<{ bhyt?: string; cccd?: string }>({});
  useEffect(() => {
    const pid = props.luot.patientRef;
    if (!pid.startsWith('Patient/')) return;
    void (async () => {
      try {
        const [p, cov] = await Promise.all([
          medplum.readReference<Patient>({ reference: pid }),
          medplum.searchOne('Coverage', { beneficiary: pid, status: 'active' }) as Promise<Coverage | undefined>,
        ]);
        const g = {
          bhyt: cov?.subscriberId || cov?.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value,
          cccd: p.identifier?.find((i) => i.system === CCCD_SYSTEM)?.value,
        };
        setGoiY(g);
        setSoThe(g.bhyt || '');
      } catch {
        /* gợi ý không bắt buộc */
      }
    })();
  }, [medplum, props.luot.patientRef]);
  const save = async (): Promise<void> => {
    try {
      await nhanThe(props.code, { encounterRef: props.luot.encounterRef, patientRef: props.luot.patientRef, patientName: props.luot.hoTen, loai, soThe: soThe.trim(), note: note.trim() });
      showNotification({ color: 'green', message: `Đã nhận giữ ${LOAI_GIAY[loai]}` });
      props.onDone();
    } catch (e) {
      errMsg(e);
    }
  };
  return (
    <Modal opened onClose={props.onClose} title={`Nhận giữ thẻ — ${props.luot.hoTen}`} size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Select
          size="xs"
          label="Loại giấy tờ"
          data={Object.entries(LOAI_GIAY).map(([value, label]) => ({ value, label }))}
          value={loai}
          onChange={(v) => {
            const l = (v || 'bhyt') as TheGiu['loai'];
            setLoai(l);
            setSoThe(l === 'khac' ? '' : goiY[l] || '');
          }}
          allowDeselect={false}
        />
        <label style={{ fontSize: 12 }}>Số thẻ / CCCD<br /><input style={{ ...INP, width: '100%' }} value={soThe} onChange={(e) => setSoThe(e.target.value.toUpperCase())} /></label>
        <label style={{ fontSize: 12 }}>Ghi chú<br /><input style={{ ...INP, width: '100%' }} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <Group justify="flex-end" gap={4}>
          <button type="button" style={BTN} onClick={props.onClose}>Đóng</button>
          <button type="button" style={BTN} onClick={() => void save()}>Nhận giữ</button>
        </Group>
      </div>
    </Modal>
  );
}
