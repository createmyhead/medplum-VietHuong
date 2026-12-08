import { Alert, Box, Progress, Table, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { DbSourceBadge } from '../components/DbSourceBadge';
import { WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { emrSyncJob, emrSyncStart, type EmrSyncJob } from '../lib/legacy-api';

/**
 * HSBA › Đồng bộ HSBA (WinSoft frmHSBA_Synchronize / frmRpt_DSDotDieuTri "DS BN điều trị && Đồng bộ HSBA").
 * Chép hồ sơ khám từ CSDL WinSoft của cơ sở (chỉ đọc) sang kho FHIR của HIS mới — nền cho hồ sơ bệnh án điện tử.
 * Chạy lại cùng khoảng ngày không nhân bản (ghi theo mã WinSoft).
 */
const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const LABEL: Record<string, string> = {
  Patient: 'Người bệnh',
  Encounter: 'Lượt khám',
  Coverage: 'Thẻ BHYT',
  Condition: 'Chẩn đoán (hồ sơ khám)',
  Observation: 'Sinh hiệu + chỉ số xét nghiệm',
  ServiceRequest: 'Chỉ định dịch vụ / CLS',
  DiagnosticReport: 'Phiếu kết quả XN / CĐHA',
  MedicationRequest: 'Dòng toa thuốc',
};
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 12px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };

export function HsbaDongBoPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const today = new Date();
  const [from, setFrom] = useState(iso(new Date(today.getTime() - 6 * 86400000)));
  const [to, setTo] = useState(iso(today));
  const [dryRun, setDryRun] = useState(true);
  const [job, setJob] = useState<EmrSyncJob>();
  const [err, setErr] = useState<string>();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  const poll = (id: string): void => {
    window.clearInterval(timer.current);
    timer.current = window.setInterval(async () => {
      try {
        const r = await emrSyncJob(id);
        if (r.job) {
          setJob(r.job);
          if (r.job.status !== 'running') {
            window.clearInterval(timer.current);
            showNotification({
              color: r.job.status === 'done' ? 'teal' : 'orange',
              message: r.job.dryRun ? 'Chạy thử xong (chưa ghi)' : r.job.status === 'done' ? 'Đồng bộ HSBA xong' : 'Đồng bộ xong, có lỗi — xem log',
            });
          }
        }
      } catch (e) {
        window.clearInterval(timer.current);
        setErr((e as Error).message);
      }
    }, 1500);
  };

  const start = async (): Promise<void> => {
    if (!site?.cskcbCode) return;
    if (!dryRun && !window.confirm(`Đồng bộ HSBA cơ sở ${site.cskcbCode} từ ${from} đến ${to} vào HIS mới?\nChạy lại cùng khoảng ngày không tạo trùng.`)) return;
    setErr(undefined);
    try {
      const r = await emrSyncStart(site.cskcbCode, from, to, dryRun);
      if (!r.ok || !r.jobId) throw new Error(r.error || 'Không bắt đầu được');
      setJob(undefined);
      poll(r.jobId);
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const running = job?.status === 'running';
  const pct = job?.total ? Math.round((job.done / job.total) * 100) : running ? 5 : 0;

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 1100 }}>
      <WsGroup title="Đồng bộ hồ sơ khám WinSoft → HIS mới (hồ sơ bệnh án điện tử)" bodyStyle={{ padding: 8 }} right={<DbSourceBadge cskcbCode={site?.cskcbCode} />}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', fontSize: 12 }}>
          <span>
            Ngày tiếp nhận từ <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /> đến{' '}
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </span>
          <label>
            <input type="checkbox" checked={dryRun} onChange={(e) => setDryRun(e.target.checked)} /> Chạy thử (chỉ đọc + đếm, chưa ghi)
          </label>
          <button type="button" style={BTN} onClick={() => void start()} disabled={running || !site?.cskcbCode}>
            {running ? 'Đang đồng bộ...' : dryRun ? 'Chạy thử' : 'Đồng bộ'}
          </button>
        </div>
        <Text size="xs" c="dimmed" mt={6}>
          Đọc CSDL WinSoft của cơ sở theo nguồn đang chọn (nhãn bên phải) — chỉ đọc. Chép: người bệnh, thẻ BHYT, lượt khám, chẩn đoán ICD-10
          (kèm triệu chứng, điều trị, lời dặn), sinh hiệu, chỉ định, kết quả xét nghiệm / CĐHA, toa thuốc — vào DB HSBA điện tử chọn ở{' '}
          <Link to="/cau-hinh/ket-noi-db">Thiết lập kết nối DB</Link> (có lịch đồng bộ tự động).
        </Text>
      </WsGroup>
      {err ? <Alert color="red">{err}</Alert> : null}
      {job ? (
        <WsGroup
          title={`${job.dryRun ? 'CHẠY THỬ · ' : ''}Cơ sở ${job.cskcb} · ${job.from} → ${job.to} · ${
            job.status === 'running' ? 'đang chạy' : job.status === 'done' ? 'xong' : job.status === 'failed' ? 'LỖI' : 'xong, có lỗi'
          }`}
          bodyStyle={{ padding: 8 }}
        >
          <Progress value={job.status === 'running' ? pct : 100} color={job.status === 'failed' ? 'red' : job.errors.length ? 'orange' : 'teal'} animated={running} />
          <Text size="xs" mt={4}>
            {job.done}/{job.total} lượt khám{job.target ? ` · ghi vào: ${job.target}` : ''}
          </Text>
          <Table withTableBorder withColumnBorders fz="xs" mt={6} maw={420}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Loại dữ liệu</Table.Th>
                <Table.Th ta="right">{job.dryRun ? 'Sẽ ghi' : 'Đã ghi'}</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {Object.entries(job.counts).map(([k, v]) => (
                <Table.Tr key={k}>
                  <Table.Td>{LABEL[k] || k}</Table.Td>
                  <Table.Td ta="right">{v.toLocaleString('vi-VN')}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          {job.errors.length ? (
            <Alert color="orange" mt={6} p="xs" title={`${job.errors.length} lỗi`}>
              {job.errors.slice(0, 10).map((e) => (
                <div key={e} style={{ fontSize: 12 }}>
                  {e}
                </div>
              ))}
            </Alert>
          ) : null}
          <pre style={{ background: '#111', color: '#ddd', fontSize: 11, padding: 8, maxHeight: 240, overflow: 'auto', marginTop: 6 }}>{job.logs.join('\n')}</pre>
        </WsGroup>
      ) : null}
    </Box>
  );
}
