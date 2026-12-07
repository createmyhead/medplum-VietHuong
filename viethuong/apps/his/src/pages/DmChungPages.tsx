/**
 * Danh mục / khai báo dùng chung HIS mới — màn như form khai báo WinSoft (đợt 5).
 *  /dmc          danh sách các loại khai báo theo nhóm (số bản ghi của cơ sở)
 *  /dmc/:loai    lưới bên trái + ô nhập bên phải: Thêm, Lưu, Xóa, Khóa/Mở, Lịch sử, Lấy từ WinSoft (chỉ đọc), Excel
 * Chỉ ghi CSDL core (mỗi cơ sở một bộ).
 */
import { Alert, Box, Checkbox, Group, Modal, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  cellOf,
  dmDem,
  dmKhoa,
  dmLichSu,
  dmList,
  dmLoai,
  dmNhap,
  dmSave,
  dmXoa,
  docWinsoft,
  validateRow,
  type DmField,
  type DmLoai,
  type DmLog,
  type DmRow,
  type NhapKetQua,
} from '../lib/dm-chung';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px', width: '100%' };
const err = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};
const ACTION: Record<string, string> = { them: 'Thêm', sua: 'Sửa', xoa: 'Xóa', an: 'Khóa', hien: 'Mở khóa', nhap: 'Nhập WinSoft' };

// ======================= Danh sách loại =======================
export function DmChungHubPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [loai, setLoai] = useState<DmLoai[]>([]);
  const [dem, setDem] = useState<Record<string, number>>({});
  const [q, setQ] = useState('');
  useEffect(() => {
    if (!code) return;
    dmLoai(code).then(setLoai).catch(err);
    dmDem(code)
      .then((r) => setDem(Object.fromEntries(r.rows.map((x) => [x.loai, x.n]))))
      .catch(err);
  }, [code]);
  const groups = useMemo(() => {
    const k = q.trim().toLowerCase();
    const m = new Map<string, DmLoai[]>();
    loai
      .filter((d) => !k || d.title.toLowerCase().includes(k) || d.forms.some((f) => f.toLowerCase().includes(k)))
      .forEach((d) => m.set(d.group, [...(m.get(d.group) || []), d]));
    return [...m.entries()];
  }, [loai, q]);
  return (
    <WsGroup title={`Khai báo / danh mục dùng chung HIS mới (${loai.length} loại)`} right={<input style={{ ...INP, width: 220 }} placeholder="Tìm tên / form WinSoft…" value={q} onChange={(e) => setQ(e.target.value)} />}>
      <Box style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 8 }}>
        {groups.map(([g, list]) => (
          <WsGroup key={g} title={g}>
            {list.map((d) => (
              <div key={d.loai} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '2px 0', borderBottom: '1px dotted #dbe6f5' }}>
                <Link to={`/dmc/${d.loai}`}>{d.title}</Link>
                <span style={{ color: '#667' }} title={d.forms.join(', ')}>
                  {dem[d.loai] || 0}
                </span>
              </div>
            ))}
          </WsGroup>
        ))}
      </Box>
    </WsGroup>
  );
}

// ======================= Ô nhập 1 trường =======================
function FieldInput(props: { f: DmField; value: unknown; onChange: (v: unknown) => void; refOpts?: DmRow[]; disabled?: boolean }): React.JSX.Element {
  const { f, value } = props;
  const v = value == null ? '' : String(value);
  if (f.t === 'bool') return <input type="checkbox" checked={!!value} disabled={props.disabled} onChange={(e) => props.onChange(e.target.checked)} />;
  if (f.t === 'long') return <textarea style={{ ...INP, height: 70 }} value={v} disabled={props.disabled} onChange={(e) => props.onChange(e.target.value)} />;
  if (f.t === 'select')
    return (
      <select style={INP} value={v} disabled={props.disabled} onChange={(e) => props.onChange(e.target.value || null)}>
        <option value="" />
        {f.opts?.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  if (f.t === 'ref')
    return (
      <select style={INP} value={v} disabled={props.disabled} onChange={(e) => props.onChange(e.target.value || null)}>
        <option value="" />
        {(props.refOpts || []).map((o) => (
          <option key={o.ma} value={o.ma}>
            {o.ma} — {o.ten}
          </option>
        ))}
        {v && !(props.refOpts || []).some((o) => o.ma === v) && <option value={v}>{v} (không có trong danh mục)</option>}
      </select>
    );
  return (
    <input
      style={INP}
      type={f.t === 'date' ? 'date' : f.t === 'int' || f.t === 'num' ? 'number' : f.t === 'time' ? 'time' : 'text'}
      step={f.t === 'num' ? 'any' : undefined}
      value={v}
      disabled={props.disabled}
      onChange={(e) => props.onChange(e.target.value)}
    />
  );
}

// ======================= Màn khai báo 1 loại =======================
export function DmChungPage(): React.JSX.Element {
  const { loai = '' } = useParams<{ loai: string }>();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [def, setDef] = useState<DmLoai>();
  const [all, setAll] = useState<DmLoai[]>([]);
  const [rows, setRows] = useState<DmRow[]>([]);
  const [refs, setRefs] = useState<Record<string, DmRow[]>>({});
  const [q, setQ] = useState('');
  const [showAn, setShowAn] = useState(false);
  const [sel, setSel] = useState<DmRow>();
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [isNew, setIsNew] = useState(true);
  const [logs, setLogs] = useState<DmLog[]>();
  const [ws, setWs] = useState<{ rows: Record<string, unknown>[]; ghiDe: boolean; kq?: NhapKetQua; busy?: boolean }>();

  useEffect(() => {
    if (!code) return;
    dmLoai(code)
      .then((l) => {
        setAll(l);
        setDef(l.find((x) => x.loai === loai));
      })
      .catch(err);
  }, [code, loai]);

  const load = useCallback(async () => {
    if (!code || !def) return;
    try {
      setRows((await dmList(code, def.loai, { q: q.trim() || undefined, an: showAn })).rows);
      const refLoai = [...new Set(def.fields.filter((f) => f.t === 'ref' && f.ref).map((f) => f.ref as string))];
      const out: Record<string, DmRow[]> = {};
      for (const r of refLoai) out[r] = (await dmList(code, r)).rows;
      setRefs(out);
    } catch (e) {
      err(e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, def, showAn]);
  useEffect(() => {
    void load();
    setSel(undefined);
    setForm({});
    setIsNew(true);
  }, [load]);

  if (!def) return <Text size="sm">{all.length ? `Không có loại khai báo "${loai}"` : 'Đang tải…'}</Text>;

  const pick = (r: DmRow): void => {
    setSel(r);
    setForm({ ...r });
    setIsNew(false);
  };
  const newRow = (): void => {
    setSel(undefined);
    setForm({ stt: rows.length ? Math.max(...rows.map((r) => Number(r.stt) || 0)) + 1 : 1 });
    setIsNew(true);
  };
  const save = async (): Promise<void> => {
    const e = validateRow(def, form);
    if (e.length) {
      showNotification({ color: 'red', title: 'Chưa lưu được', message: e.join('; ') });
      return;
    }
    try {
      const payload = Object.fromEntries(def.fields.map((f) => [f.k, form[f.k] ?? null]));
      const r = await dmSave(code, def.loai, payload, isNew ? undefined : sel?.ma);
      showNotification({ color: 'teal', message: `${r.action === 'them' ? 'Đã thêm' : 'Đã sửa'} mã ${r.ma}` });
      await load();
      setForm((f) => ({ ...f, ma: r.ma }));
      setIsNew(false);
      setSel({ ...(form as DmRow), ma: r.ma });
    } catch (x) {
      err(x);
    }
  };
  const remove = async (): Promise<void> => {
    if (!sel || !window.confirm(`Xóa mã ${sel.ma} — ${sel.ten}?`)) return;
    try {
      await dmXoa(code, def.loai, sel.ma);
      showNotification({ color: 'teal', message: 'Đã xóa' });
      newRow();
      await load();
    } catch (x) {
      err(x);
    }
  };
  const lock = async (): Promise<void> => {
    if (!sel) return;
    try {
      await dmKhoa(code, def.loai, sel.ma, !sel.an);
      await load();
      setSel({ ...sel, an: !sel.an });
    } catch (x) {
      err(x);
    }
  };
  const history = async (): Promise<void> => {
    try {
      setLogs((await dmLichSu(code, def.loai, sel?.ma)).rows);
    } catch (x) {
      err(x);
    }
  };
  const readWs = async (): Promise<void> => {
    setWs({ rows: [], ghiDe: false, busy: true });
    try {
      setWs({ rows: await docWinsoft(code, def), ghiDe: false });
    } catch (x) {
      setWs(undefined);
      err(x);
    }
  };
  const importWs = async (): Promise<void> => {
    if (!ws) return;
    setWs({ ...ws, busy: true });
    try {
      const kq = await dmNhap(code, def.loai, ws.rows, ws.ghiDe);
      setWs({ ...ws, kq, busy: false });
      await load();
    } catch (x) {
      setWs({ ...ws, busy: false });
      err(x);
    }
  };
  const gridCols: WsColumn<DmRow>[] = [
    ...def.fields
      .filter((f) => f.t !== 'long')
      .map((f) => ({
        field: f.k,
        caption: f.c,
        width: f.w || (f.t === 'bool' ? 55 : f.t === 'int' || f.t === 'num' ? 80 : 130),
        align: f.t === 'int' || f.t === 'num' ? ('right' as const) : f.t === 'bool' ? ('center' as const) : undefined,
        render: (r: DmRow) => {
          const v = r[f.k];
          if (f.t === 'ref' && v) return `${v}${refs[f.ref as string]?.find((o) => o.ma === v) ? ` — ${refs[f.ref as string]?.find((o) => o.ma === v)?.ten}` : ''}`;
          return cellOf(f, v);
        },
      })),
    ...(showAn ? [{ field: 'an', caption: 'Khóa', width: 45, align: 'center' as const, render: (r: DmRow) => (r.an ? '✓' : '') }] : []),
    { field: 'nguon', caption: 'Nguồn', width: 60, render: (r: DmRow) => (r.nguon === 'winsoft' ? 'WinSoft' : 'HIS') },
  ];
  const excel = (): void =>
    downloadCsv(`${def.loai}.csv`, toCsv(def.fields.map((f) => f.c), rows.map((r) => def.fields.map((f) => cellOf(f, r[f.k]).replace('✓', 'x')))));
  const wsCols = ws?.rows.length ? Object.keys(ws.rows[0]).slice(0, 12) : [];

  return (
    <Box style={{ display: 'flex', gap: 6 }}>
      <WsGroup
        title={`${def.title} (${rows.length})`}
        style={{ flex: 1, minWidth: 0 }}
        right={
          <Group gap={4}>
            <input style={{ ...INP, width: 180 }} placeholder="Tìm mã / tên…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void load()} />
            <label style={{ fontSize: 12 }}>
              <input type="checkbox" checked={showAn} onChange={(e) => setShowAn(e.target.checked)} /> Hiện mã đã khóa
            </label>
            <button type="button" style={BTN} onClick={() => void load()}>
              Tìm
            </button>
            <button type="button" style={BTN} disabled={!def.src} title={def.src ? `Đọc ${def.src.form} (chỉ đọc)` : 'Không có nguồn WinSoft'} onClick={() => void readWs()}>
              Lấy từ WinSoft
            </button>
            <button type="button" style={BTN} disabled={!rows.length} onClick={excel}>
              Excel
            </button>
          </Group>
        }
      >
        <Text size="xs" c="dimmed" mb={4}>
          Form WinSoft: {def.forms.join(', ')} · <Link to="/dmc">Tất cả khai báo</Link>
        </Text>
        <WsGrid height="calc(100dvh - 175px)" rows={rows} rowKey={(r) => r.ma} selectedKey={sel?.ma} onRowClick={pick} columns={gridCols} emptyText="Chưa có dữ liệu — bấm Thêm hoặc Lấy từ WinSoft" />
      </WsGroup>
      <WsGroup title={isNew ? 'Thêm mới' : `Sửa: ${sel?.ma || ''}`} style={{ width: 380, flex: 'none' }}>
        <Box style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {def.fields.map((f) => (
            <label key={f.k} style={{ fontSize: 12, display: 'grid', gridTemplateColumns: '130px 1fr', alignItems: f.t === 'long' ? 'start' : 'center', gap: 4 }}>
              <span>
                {f.c}
                {f.req && !(f.k === 'ma' && def.autoMa) ? <b style={{ color: '#c92a2a' }}> *</b> : null}
              </span>
              <FieldInput f={f} value={form[f.k]} refOpts={f.ref ? refs[f.ref] : undefined} disabled={f.k === 'ma' && def.autoMa && isNew} onChange={(v) => setForm((x) => ({ ...x, [f.k]: v }))} />
            </label>
          ))}
          {def.autoMa && isNew && (
            <Text size="xs" c="dimmed">
              Mã tự cấp khi lưu.
            </Text>
          )}
        </Box>
        <Group gap={4} mt={8}>
          <button type="button" style={BTN} onClick={newRow}>
            Thêm
          </button>
          <button type="button" style={BTN} onClick={() => void save()}>
            Lưu
          </button>
          <button type="button" style={BTN} disabled={!sel} onClick={() => void remove()}>
            Xóa
          </button>
          <button type="button" style={BTN} disabled={!sel} onClick={() => void lock()}>
            {sel?.an ? 'Mở khóa' : 'Khóa'}
          </button>
          <button type="button" style={BTN} onClick={() => void history()}>
            Lịch sử
          </button>
        </Group>
        {sel && (
          <Text size="xs" c="dimmed" mt={6}>
            Cập nhật: {sel.updated_by || ''} · {sel.updated_at ? new Date(sel.updated_at).toLocaleString('vi-VN') : ''}
          </Text>
        )}
      </WsGroup>

      <Modal opened={!!logs} onClose={() => setLogs(undefined)} title={`Lịch sử thay đổi${sel ? ` — ${sel.ma}` : ''}`} size={900}>
        <WsGrid
          height={420}
          rows={(logs || []) as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          columns={[
            { field: 'created_at', caption: 'Thời gian', width: 120 },
            { field: 'ma', caption: 'Mã', width: 80 },
            { field: 'action', caption: 'Thao tác', width: 90, render: (r) => ACTION[String(r.action)] || String(r.action) },
            { field: 'created_by', caption: 'Người thực hiện', width: 150 },
            { field: 'after', caption: 'Nội dung', width: 420, render: (r) => JSON.stringify(r.after ?? r.before ?? '').slice(0, 200) },
          ]}
        />
      </Modal>

      <Modal opened={!!ws} onClose={() => setWs(undefined)} title={`Lấy ${def.title} từ WinSoft (chỉ đọc)`} size="80%">
        {ws?.busy && !ws.rows.length ? (
          <Text size="sm">Đang đọc WinSoft…</Text>
        ) : (
          <>
            <Text size="xs" mb={4}>
              Đọc được {ws?.rows.length || 0} dòng từ {def.src?.form}. Dữ liệu chỉ được lưu vào CSDL HIS mới của cơ sở {code}.
            </Text>
            <WsGrid
              height={300}
              rows={(ws?.rows || []).slice(0, 500)}
              rowKey={(_r, i) => String(i)}
              columns={wsCols.map((c) => ({ field: c, caption: c, width: 110 }))}
            />
            <Group mt={8} justify="space-between">
              <Checkbox size="xs" label="Ghi đè mã đã có trên HIS mới" checked={!!ws?.ghiDe} onChange={(e) => ws && setWs({ ...ws, ghiDe: e.currentTarget.checked })} />
              <Group gap={4}>
                <button type="button" style={BTN} disabled={!ws?.rows.length || ws?.busy} onClick={() => void importWs()}>
                  Nhập vào HIS mới
                </button>
                <button type="button" style={BTN} onClick={() => setWs(undefined)}>
                  Đóng
                </button>
              </Group>
            </Group>
            {ws?.kq && (
              <Alert color={ws.kq.loi.length ? 'orange' : 'teal'} mt={8} p={6}>
                Thêm {ws.kq.them} · cập nhật {ws.kq.cap_nhat} · bỏ qua (đã có) {ws.kq.bo_qua} · lỗi {ws.kq.loi.length}
                {ws.kq.loi.slice(0, 10).map((l) => (
                  <div key={l.dong} style={{ fontSize: 11 }}>
                    Dòng {l.dong}: {l.loi}
                  </div>
                ))}
              </Alert>
            )}
          </>
        )}
      </Modal>
    </Box>
  );
}
