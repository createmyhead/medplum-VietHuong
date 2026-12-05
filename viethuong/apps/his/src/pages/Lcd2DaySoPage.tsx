/**
 * frmHis_ManHinhSTT_LCD2DaySo — màn hình chờ 2 dãy số: "STT KHÁM BỆNH" (Task STT đang gọi khám) và
 * "STT ĐỌC KẾT QUẢ" (Task STT được bác sĩ gọi đọc kết quả — businessStatus doc-ket-qua).
 * Thiết lập (tiêu đề, phòng, dòng chú thích, ảnh nền, cỡ chữ) lưu ở core pref 'lcd-2-day-so' theo cơ sở.
 * /lcd/2-day-so          màn hình TV (toàn màn hình)
 * /lcd/2-day-so?setup=1  thiết lập — nút Lưu / Thoát như WinSoft
 */
import { Center, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Task } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { getPref, savePref } from '../lib/danh-muc';
import { compareSttTasks, STT_CODE, STT_CODE_SYSTEM, STT_DOC_KQ } from '../lib/stt';

export type Lcd2Config = { title: string; khoaPhong: string; kbTitle: string; kqTitle: string; note: string; background: string; size: number; soDong: number };
export const LCD2_DEFAULT: Lcd2Config = {
  title: 'CHỜ KHÁM BỆNH',
  khoaPhong: 'Phòng Khám',
  kbTitle: 'STT KHÁM BỆNH',
  kqTitle: 'STT ĐỌC KẾT QUẢ',
  note: 'Đối với người bệnh ưu tiên, vui lòng liên hệ nhân viên để được hướng dẫn. Trân trọng cảm ơn!',
  background: '',
  size: 160,
  soDong: 4,
};
const STT_NUM = `${STT_CODE_SYSTEM}/number`;
const sttOf = (t: Task): string => t.identifier?.find((i) => i.system === STT_NUM)?.value || '—';
const isKq = (t: Task): boolean => !!t.businessStatus?.coding?.some((c) => c.code === STT_DOC_KQ);

export function Lcd2DaySoPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const setup = sp.get('setup') === '1';
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [cfg, setCfg] = useState<Lcd2Config>(LCD2_DEFAULT);
  const [kb, setKb] = useState<Task[]>([]);
  const [kq, setKq] = useState<Task[]>([]);

  useEffect(() => {
    if (!code) return;
    getPref<Partial<Lcd2Config>>(code, 'lcd-2-day-so')
      .then((r) => setCfg({ ...LCD2_DEFAULT, ...(r.value || {}) }))
      .catch(() => undefined);
  }, [code]);

  useEffect(() => {
    if (!site?.organizationId) return;
    let stop = false;
    const day = new Date().toISOString().slice(0, 10);
    const load = async (): Promise<void> => {
      try {
        const list = await medplum.searchResources('Task', {
          code: `${STT_CODE_SYSTEM}|${STT_CODE}`,
          status: 'in-progress',
          _compartment: `Organization/${site.organizationId}`,
          'authored-on': `ge${day}`,
          _count: 100,
          _sort: '-_lastUpdated',
        });
        if (stop) return;
        const byTime = (a: Task, b: Task): number => (b.lastModified || b.meta?.lastUpdated || '').localeCompare(a.lastModified || a.meta?.lastUpdated || '') || compareSttTasks(a, b);
        setKb(list.filter((t) => !isKq(t)).sort(byTime));
        setKq(list.filter(isKq).sort(byTime));
      } catch {
        /* bỏ qua lỗi poll */
      }
    };
    void load();
    const id = window.setInterval(() => void load(), 4000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [medplum, site?.organizationId]);

  const save = async (): Promise<void> => {
    try {
      await savePref(code, 'lcd-2-day-so', cfg);
      showNotification({ color: 'teal', message: 'Đã lưu thiết lập màn hình LCD' });
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };

  if (!site?.organizationId) {
    return (
      <Center h="100vh" bg="#0b1a2b">
        <Text c="white">Chọn cơ sở trước khi mở LCD</Text>
      </Center>
    );
  }

  const col = (title: string, list: Task[], color: string): React.JSX.Element => (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', border: '2px solid rgba(255,255,255,.35)', borderRadius: 8, margin: 8, padding: 12 }}>
      <div style={{ fontSize: 40, fontWeight: 700, color }}>{title}</div>
      <div style={{ fontSize: cfg.size, fontWeight: 800, lineHeight: 1.1, color: '#ffeb3b' }}>{list[0] ? sttOf(list[0]) : '___'}</div>
      <div style={{ fontSize: 28 }}>{list[0]?.for?.display || ''}</div>
      <div style={{ fontSize: 22, opacity: 0.8 }}>{list[0]?.location?.display || ''}</div>
      <div style={{ display: 'flex', gap: 14, marginTop: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
        {list.slice(1, 1 + cfg.soDong).map((t) => (
          <span key={t.id} style={{ fontSize: 42, fontWeight: 700, background: 'rgba(255,255,255,.12)', borderRadius: 6, padding: '2px 16px' }}>
            {sttOf(t)}
          </span>
        ))}
      </div>
    </div>
  );

  const inp = (k: keyof Lcd2Config, label: string, type = 'text'): React.JSX.Element => (
    <label style={{ fontSize: 12, display: 'flex', gap: 4, alignItems: 'center' }}>
      <span style={{ width: 120 }}>{label}</span>
      <input
        type={type}
        style={{ flex: 1, height: 22, fontSize: 12 }}
        value={String(cfg[k])}
        onChange={(e) => setCfg({ ...cfg, [k]: type === 'number' ? Number(e.target.value) || 0 : e.target.value })}
      />
    </label>
  );

  return (
    <div
      style={{
        height: '100vh',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        background: cfg.background ? `url("${cfg.background.replace(/"/g, '')}") center/cover` : 'linear-gradient(160deg, #0b1a2b 0%, #123252 50%, #0b1a2b 100%)',
      }}
    >
      <div style={{ textAlign: 'center', padding: 8 }}>
        <div style={{ fontSize: 22, opacity: 0.8 }}>{site.organizationRef.display}</div>
        <div style={{ fontSize: 44, fontWeight: 700 }}>{cfg.title}</div>
        <div style={{ fontSize: 26 }}>{cfg.khoaPhong}</div>
      </div>
      <div style={{ flex: 1, display: 'flex' }}>
        {col(cfg.kbTitle, kb, '#7fd4ff')}
        {col(cfg.kqTitle, kq, '#8ff0a4')}
      </div>
      <div style={{ textAlign: 'center', fontSize: 22, padding: 10, background: 'rgba(0,0,0,.35)' }}>{cfg.note}</div>
      {setup && (
        <div style={{ position: 'fixed', right: 10, top: 10, width: 420, background: '#fff', color: '#000', padding: 10, border: '1px solid #9db4d6', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <b style={{ fontSize: 12 }}>Thiết lập màn hình LCD 2 dãy số</b>
          {inp('title', 'Tiêu đề')}
          {inp('khoaPhong', 'Khoa / phòng')}
          {inp('kbTitle', 'Tiêu đề dãy 1')}
          {inp('kqTitle', 'Tiêu đề dãy 2')}
          {inp('note', 'Dòng chú thích')}
          {inp('background', 'Ảnh nền (URL)')}
          {inp('size', 'Cỡ chữ số gọi', 'number')}
          {inp('soDong', 'Số STT chờ hiện', 'number')}
          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => void save()}>
              Lưu
            </button>
            <button type="button" onClick={() => navigate('/lcd/2-day-so')}>
              Thoát
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
