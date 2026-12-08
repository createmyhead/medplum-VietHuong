import { Alert, Box, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import {
  emrScheduleRunNow,
  emrScheduleSave,
  emrTargetGet,
  emrTargetSave,
  emrTargetTest,
  legacyPreview,
  legacySource,
  type EmrTargetConfig,
  type EmrTargetMode,
  type LegacySourceInfo,
} from '../lib/legacy-api';

/**
 * Hệ thống › Thiết lập kết nối DB (WinSoft His_Config / DQ_SQL).
 *   (1) DB WinSoft — DB nghiệp vụ của cơ sở (SQL Server schema WinSoft): xem nguồn đang dùng + kiểm tra;
 *       khai báo chi tiết / bản sao dev ở màn "DB WinSoft".
 *   (2) DB Hồ sơ bệnh án điện tử — kho FHIR nhận dữ liệu đồng bộ (TT 13/2025/TT-BYT).
 *   (3) Lịch đồng bộ WinSoft → HSBA ĐT của cơ sở + trạng thái lần chạy gần nhất.
 */
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 12px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const ROW: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', fontSize: 12 };
const LBL: React.CSSProperties = { width: 120, color: '#334155' };
const INPUT: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5', padding: '0 6px' };
const STATUS: Record<string, string> = { running: 'đang chạy', done: 'xong', 'done-with-errors': 'xong, có lỗi', failed: 'LỖI' };
const dt = (s?: string): string => (s ? new Date(s).toLocaleString('vi-VN') : '');

export function KetNoiDbPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const code = site?.cskcbCode;
  const canUse = role === 'quan-tri-he-thong' || role === 'quan-tri-coso';

  // (1) WinSoft
  const [src, setSrc] = useState<LegacySourceInfo>();
  const [ping, setPing] = useState<{ ok: boolean; text: string }>();
  // (2) + (3)
  const [cfg, setCfg] = useState<EmrTargetConfig>();
  const [err, setErr] = useState<string>();
  const [mode, setMode] = useState<EmrTargetMode>('local');
  const [baseUrl, setBaseUrl] = useState('');
  const [clientId, setClientId] = useState('');
  const [secret, setSecret] = useState('');
  const [tgtTest, setTgtTest] = useState<{ ok: boolean; text: string }>();
  const [enabled, setEnabled] = useState(false);
  const [every, setEvery] = useState(60);
  const [back, setBack] = useState(2);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (resetForm: boolean): Promise<void> => {
    if (!code) return;
    setErr(undefined);
    legacySource(code)
      .then(setSrc)
      .catch((e: Error) => setSrc({ ok: false, error: e.message }));
    try {
      const c = await emrTargetGet();
      setCfg(c);
      if (resetForm) {
        setMode(c.target.mode);
        setBaseUrl(c.target.baseUrl);
        setClientId(c.target.clientId);
        setSecret('');
        const s = c.schedule[code];
        if (s) {
          setEnabled(s.enabled);
          setEvery(s.everyMinutes);
          setBack(s.lookbackDays);
        }
      }
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code]);

  useEffect(() => {
    void load(true);
  }, [load]);

  // Đang đồng bộ → tự làm mới trạng thái
  const sched = code ? cfg?.schedule[code] : undefined;
  const running = !!sched?.running || sched?.lastRun?.status === 'running';
  useEffect(() => {
    if (!running) return undefined;
    const t = window.setInterval(() => void load(false), 3000);
    return () => window.clearInterval(t);
  }, [running, load]);

  const testWinsoft = async (): Promise<void> => {
    if (!code) return;
    setPing(undefined);
    try {
      const r = await legacyPreview({ cskcbCode: code, host: '', database: '', user: '' }, 'ping');
      const row = r.rows?.[0] as { server_name?: string; database_name?: string; product_version?: string } | undefined;
      setPing(
        r.ok
          ? { ok: true, text: `Kết nối được · ${row?.server_name || ''} · ${row?.database_name || ''} · SQL Server ${row?.product_version || ''} · ${r.ms} ms` }
          : { ok: false, text: r.error || 'Không kết nối được' }
      );
    } catch (e) {
      setPing({ ok: false, text: (e as Error).message });
    }
  };

  const targetInput = (): Parameters<typeof emrTargetSave>[0] =>
    mode === 'local' ? { mode } : { mode, baseUrl, clientId, clientSecret: secret || undefined };

  const testTarget = async (useForm: boolean): Promise<void> => {
    setTgtTest(undefined);
    try {
      const r = await emrTargetTest(useForm ? targetInput() : undefined);
      if (!r.ok) {
        setTgtTest({ ok: false, text: r.error || 'Không kết nối được' });
        return;
      }
      const miss = Object.entries(r.orgs || {})
        .filter(([, o]) => !o)
        .map(([c]) => c);
      setTgtTest({
        ok: !miss.length,
        text: `${r.label} · ${r.ms} ms${miss.length ? ` · CHƯA có cơ sở ${miss.join(', ')} trên DB này (chạy seed cơ sở trước khi đồng bộ)` : ' · đủ danh mục cơ sở'}`,
      });
    } catch (e) {
      setTgtTest({ ok: false, text: (e as Error).message });
    }
  };

  const saveTarget = async (): Promise<void> => {
    if (mode === 'remote' && !window.confirm(`Đổi DB HSBA điện tử sang ${baseUrl}?\nCác lần đồng bộ sau sẽ ghi vào server này.`)) return;
    setBusy(true);
    try {
      const r = await emrTargetSave(targetInput());
      if (!r.ok) throw new Error(r.error || 'Không lưu được');
      showNotification({ color: 'teal', message: 'Đã lưu kết nối DB HSBA điện tử' });
      await load(true);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const saveSchedule = async (): Promise<void> => {
    if (!code) return;
    setBusy(true);
    try {
      const r = await emrScheduleSave(code, { enabled, everyMinutes: every, lookbackDays: back });
      if (!r.ok) throw new Error(r.error || 'Không lưu được');
      showNotification({ color: 'teal', message: enabled ? `Đã bật đồng bộ tự động mỗi ${every} phút` : 'Đã tắt đồng bộ tự động' });
      await load(false);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const runNow = async (dryRun: boolean): Promise<void> => {
    if (!code) return;
    if (!dryRun && !window.confirm(`Đồng bộ ngay WinSoft → DB HSBA ĐT cho cơ sở ${code} (${back} ngày gần nhất)?\nChạy lại không tạo trùng.`)) return;
    try {
      const r = await emrScheduleRunNow(code, dryRun);
      if (!r.ok) throw new Error(r.error || 'Không chạy được');
      showNotification({ color: 'teal', message: `${dryRun ? 'Chạy thử' : 'Đồng bộ'} ${r.from} → ${r.to} đã bắt đầu` });
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
    await load(false);
  };

  if (!canUse) return <Alert color="orange">Chỉ quản trị cơ sở / quản trị hệ thống dùng màn này.</Alert>;
  if (!code) return <Alert color="orange">Chọn cơ sở trước.</Alert>;
  const t = cfg?.target;
  const last = sched?.lastRun;
  const canEdit = !!cfg?.canEditTarget;

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 1000 }}>
      {err ? <Alert color="red">{err}</Alert> : null}

      <WsGroup title={`(1) DB WinSoft — DB nghiệp vụ của cơ sở ${code}`} bodyStyle={{ padding: 8 }}>
        <div style={ROW}>
          <span style={LBL}>Đang dùng</span>
          {!src ? (
            <span>đang kiểm tra…</span>
          ) : src.ok ? (
            <span>
              <b>{src.kind === 'copy' ? 'Bản sao trên máy dev' : 'Server WinSoft của cơ sở'}</b> · {src.host} · {src.database}
              {src.kind === 'copy' && src.lastSync ? ` · sync ${dt(src.lastSync.at)}${src.lastSync.ok ? '' : ' (có lỗi)'}` : ''}
            </span>
          ) : (
            <span style={{ color: '#b91c1c' }}>{src.error}</span>
          )}
        </div>
        <div style={{ ...ROW, marginTop: 6 }}>
          <span style={LBL} />
          <button type="button" style={BTN} onClick={() => void testWinsoft()}>
            Kiểm tra kết nối
          </button>
          <Link to="/cau-hinh/winsoft-db" style={{ fontSize: 12 }}>
            Khai báo server / bản sao WinSoft →
          </Link>
        </div>
        {ping ? (
          <Text size="xs" mt={6} c={ping.ok ? 'teal' : 'red'}>
            {ping.text}
          </Text>
        ) : null}
        <Text size="xs" c="dimmed" mt={6}>
          Đồng bộ tự động (mục 3) chạy trên server nên chỉ dùng kết nối lưu phía server (bản sao dev hoặc .\cau-hinh-winsoft.cmd), không dùng kết nối chỉ lưu trên
          trình duyệt.
        </Text>
      </WsGroup>

      <WsGroup title="(2) DB Hồ sơ bệnh án điện tử (kho FHIR) — dùng chung các cơ sở" bodyStyle={{ padding: 8 }}>
        <div style={ROW}>
          <span style={LBL}>Loại</span>
          <label>
            <input type="radio" checked={mode === 'local'} disabled={!canEdit} onChange={() => setMode('local')} /> Medplum của hệ thống ({t?.localBaseUrl})
          </label>
          <label>
            <input type="radio" checked={mode === 'remote'} disabled={!canEdit} onChange={() => setMode('remote')} /> Server HSBA ĐT riêng
          </label>
        </div>
        {mode === 'remote' ? (
          <>
            <div style={{ ...ROW, marginTop: 6 }}>
              <span style={LBL}>Địa chỉ server</span>
              <input style={{ ...INPUT, width: 320 }} value={baseUrl} disabled={!canEdit} placeholder="https://hsba.viethuong.vn" onChange={(e) => setBaseUrl(e.target.value)} />
            </div>
            <div style={{ ...ROW, marginTop: 6 }}>
              <span style={LBL}>Client ID</span>
              <input style={{ ...INPUT, width: 320 }} value={clientId} disabled={!canEdit} onChange={(e) => setClientId(e.target.value)} />
            </div>
            <div style={{ ...ROW, marginTop: 6 }}>
              <span style={LBL}>Client Secret</span>
              <input
                type="password"
                autoComplete="new-password"
                style={{ ...INPUT, width: 320 }}
                value={secret}
                disabled={!canEdit}
                placeholder={t?.hasSecret ? '(đã lưu — để trống nếu không đổi)' : ''}
                onChange={(e) => setSecret(e.target.value)}
              />
            </div>
          </>
        ) : null}
        <div style={{ ...ROW, marginTop: 8 }}>
          <span style={LBL} />
          <button type="button" style={BTN} onClick={() => void testTarget(true)}>
            Kiểm tra
          </button>
          {canEdit ? (
            <button type="button" style={BTN} disabled={busy} onClick={() => void saveTarget()}>
              Lưu
            </button>
          ) : (
            <Text size="xs" c="dimmed">
              Chỉ quản trị dự án được đổi DB HSBA điện tử.
            </Text>
          )}
          {t?.updatedAt ? (
            <Text size="xs" c="dimmed">
              Sửa lần cuối {dt(t.updatedAt)} · {t.updatedBy}
            </Text>
          ) : null}
        </div>
        {tgtTest ? (
          <Text size="xs" mt={6} c={tgtTest.ok ? 'teal' : 'red'}>
            {tgtTest.text}
          </Text>
        ) : null}
        <Text size="xs" c="dimmed" mt={6}>
          Nhận dữ liệu đồng bộ từ WinSoft: người bệnh, thẻ BHYT, lượt khám, chẩn đoán, sinh hiệu, chỉ định, kết quả XN / CĐHA, toa thuốc — nền cho hồ sơ bệnh án điện tử
          (TT 13/2025/TT-BYT). Server riêng: tạo ClientApplication trên server đó và cấp quyền ghi; Client Secret được mã hóa, không hiện lại.
        </Text>
      </WsGroup>

      <WsGroup title={`(3) Đồng bộ WinSoft → HSBA điện tử · cơ sở ${code}`} bodyStyle={{ padding: 8 }}>
        <div style={ROW}>
          <label>
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Tự động đồng bộ
          </label>
          <span>
            mỗi <input type="number" min={15} max={1440} style={{ ...INPUT, width: 64 }} value={every} onChange={(e) => setEvery(Number(e.target.value))} /> phút
          </span>
          <span>
            quét lại <input type="number" min={1} max={31} style={{ ...INPUT, width: 52 }} value={back} onChange={(e) => setBack(Number(e.target.value))} /> ngày tiếp nhận gần
            nhất
          </span>
          <button type="button" style={BTN} disabled={busy} onClick={() => void saveSchedule()}>
            Lưu lịch
          </button>
          <button type="button" style={BTN} disabled={running} onClick={() => void runNow(true)}>
            Chạy thử
          </button>
          <button type="button" style={BTN} disabled={running} onClick={() => void runNow(false)}>
            Đồng bộ ngay
          </button>
          <Link to="/hsba/dong-bo" style={{ fontSize: 12 }}>
            Đồng bộ theo khoảng ngày →
          </Link>
        </div>
        <div style={{ ...ROW, marginTop: 8 }}>
          <span style={LBL}>Lần gần nhất</span>
          {last ? (
            <span style={{ color: last.status === 'failed' ? '#b91c1c' : last.status === 'done-with-errors' ? '#b45309' : undefined }}>
              {dt(last.at)} · {last.trigger === 'schedule' ? 'theo lịch' : 'chạy tay'}
              {last.dryRun ? ' (chạy thử)' : ''} · {last.from} → {last.to} · <b>{STATUS[last.status] || last.status}</b>
              {Object.keys(last.counts || {}).length
                ? ` · ${Object.entries(last.counts)
                    .map(([k, v]) => `${v} ${k}`)
                    .join(', ')}`
                : ''}
            </span>
          ) : (
            <span>chưa chạy</span>
          )}
        </div>
        {last?.errors?.length ? (
          <Alert color="orange" mt={6} p="xs">
            {last.errors.slice(0, 5).map((e) => (
              <div key={e} style={{ fontSize: 12 }}>
                {e}
              </div>
            ))}
          </Alert>
        ) : null}
      </WsGroup>
    </Box>
  );
}
