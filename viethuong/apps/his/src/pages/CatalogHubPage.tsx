/**
 * Danh mục dùng chung (WinSoft winHIS.Master: His_DanToc, QuocTich, NgheNghiep, TrieuChung, LoiDan, VietTat, địa bàn, CCHN,
 * ĐVT, đường dùng, HSX/NSX/NCC, Lab đơn vị đo, ống mẫu, TNTT, vùng răng…) — mỗi cơ sở một bộ (FHIR Basic).
 * Thêm/sửa/xóa, Import Excel (.xlsx/.csv như frmHis_ImportFileExcel), Nhập từ WinSoft (chỉ SELECT), Xuất CSV.
 * Mở thẳng một danh mục: /danh-muc?kind=trieu-chung
 */
import { Alert, Box, Group, Modal, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import {
  CATALOG_KIND_OPTIONS,
  WINSOFT_DUOC_DM,
  deleteCatalogRow,
  importCatalogRows,
  listCatalogRows,
  upsertCatalogRow,
  type CatalogKind,
  type CatalogRow,
} from '../lib/catalogs';
import { duocDmWinsoft } from '../lib/legacy-api';
import { fold, readSheetFile, type SheetRows } from '../lib/xlsx-read';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, width: '100%', boxSizing: 'border-box' };

/** Dò cột mã / tên trong 20 dòng đầu; không có tiêu đề thì cột 1 = mã, cột 2 = tên. */
export function codeNameFromSheet(rows: SheetRows): { code: string; name: string; row: number }[] {
  let hi = -1;
  let ci = 0;
  let ni = 1;
  for (let i = 0; i < Math.min(rows.length, 20); i++) {
    const h = rows[i].map(fold);
    const c = h.findIndex((x) => x === 'ma' || x === 'code' || /^ma (so|danh muc|dm)\b/.test(x));
    const n = h.findIndex((x, k) => k !== c && /^(ten|name|noi dung|dien giai|mo ta)\b/.test(x));
    if (c >= 0 && n >= 0) {
      hi = i;
      ci = c;
      ni = n;
      break;
    }
    if (n >= 0 && h.filter((x) => x).length === 1) {
      hi = i;
      ci = -1;
      ni = n;
      break;
    }
  }
  const out: { code: string; name: string; row: number }[] = [];
  for (let i = hi + 1; i < rows.length; i++) {
    const r = rows[i];
    const name = (r[ni] ?? '').trim();
    const code = ci < 0 ? String(out.length + 1) : (r[ci] ?? '').trim();
    if (code && name) out.push({ code, name, row: i + 1 });
  }
  return out;
}

export function CatalogHubPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const canEdit = role === 'quan-tri-coso' || role === 'quan-tri-he-thong';
  const [params, setParams] = useSearchParams();
  const kind = (params.get('kind') || 'dan-toc') as CatalogKind;
  const setKind = (k: string): void => setParams({ kind: k });

  const [rows, setRows] = useState<CatalogRow[]>([]);
  const [q, setQ] = useState('');
  const [code, setCode] = useState('');
  const [display, setDisplay] = useState('');
  const [editId, setEditId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{ rows: { code: string; name: string }[]; from: string } | null>(null);

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    setRows(await listCatalogRows(medplum, site, kind));
  }, [medplum, site, kind]);
  useEffect(() => {
    void reload().catch((err) => showNotification({ color: 'red', message: (err as Error).message }));
    setCode('');
    setDisplay('');
    setEditId(undefined);
  }, [reload]);

  const opt = CATALOG_KIND_OPTIONS.find((k) => k.value === kind);
  const editable = canEdit && kind !== 'icd10';
  const shown = useMemo(() => {
    const f = fold(q);
    return f ? rows.filter((r) => fold(`${r.code} ${r.display}`).includes(f)) : rows;
  }, [rows, q]);

  const run = async (fn: () => Promise<void>): Promise<void> => {
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const save = (): Promise<void> =>
    run(async () => {
      if (!site) return;
      await upsertCatalogRow(medplum, site, { kind, code, display, basicId: editId });
      showNotification({ color: 'teal', message: editId ? 'Cập nhật thành công!' : 'Thêm thành công!' });
      setCode('');
      setDisplay('');
      setEditId(undefined);
      await reload();
    });
  const del = (r: CatalogRow): Promise<void> =>
    run(async () => {
      if (!r.basicId || !window.confirm(`Bạn có muốn xóa "${r.display}" đang chọn hay không?`)) return;
      await deleteCatalogRow(medplum, r.basicId);
      showNotification({ color: 'teal', message: `Đã xóa : ${r.display}` });
      await reload();
    });
  const fromFile = (f: File): Promise<void> =>
    run(async () => {
      const list = codeNameFromSheet(await readSheetFile(f));
      if (!list.length) throw new Error('Không đọc được dòng nào (cần cột Mã và Tên)');
      setPreview({ rows: list, from: f.name });
    });
  const fromWinsoft = (): Promise<void> =>
    run(async () => {
      const loai = WINSOFT_DUOC_DM[kind];
      if (!site?.cskcbCode || !loai) return;
      const r = await duocDmWinsoft(site.cskcbCode, loai);
      if (!r.ok) throw new Error(r.error || 'Không đọc được WinSoft');
      setPreview({
        rows: (r.rows || []).map((x) => ({ code: String(x.code ?? '').trim(), name: String(x.name ?? '').trim() })).filter((x) => x.code && x.name),
        from: 'WinSoft (chỉ đọc)',
      });
    });
  const commit = (): Promise<void> =>
    run(async () => {
      if (!site || !preview) return;
      const s = await importCatalogRows(medplum, site, kind, preview.rows);
      showNotification({ color: 'teal', message: `Nhập ${preview.from}: thêm ${s.created}, cập nhật ${s.updated}, giữ nguyên ${s.same}` });
      setPreview(null);
      await reload();
    });
  const exportCsv = (): void => {
    const lines = shown.map((r) => `"${r.code.replace(/"/g, '""')}","${r.display.replace(/"/g, '""')}"`);
    const blob = new Blob(['﻿Mã,Tên\r\n' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dm-${kind}.csv`;
    a.click();
  };

  if (!site?.organizationId) return <Text>Cần đăng nhập theo cơ sở.</Text>;

  return (
    <Box style={{ display: 'flex', gap: 6, fontSize: 12 }}>
      <WsGroup title="Danh mục dùng chung" style={{ width: 290 }}>
        <Box style={{ maxHeight: 600, overflow: 'auto' }}>
          {CATALOG_KIND_OPTIONS.map((k) => (
            <div
              key={k.value}
              onClick={() => setKind(k.value)}
              style={{ padding: '3px 6px', cursor: 'pointer', background: k.value === kind ? '#dbe8f8' : undefined, borderBottom: '1px solid #eef2f7' }}
            >
              {k.label} <span style={{ color: '#888', fontSize: 11 }}>({k.winsoft})</span>
            </div>
          ))}
        </Box>
        <Group gap={8} mt={6}>
          <Link to="/danh-muc/khoa-phong" style={{ fontSize: 12 }}>DM Khoa phòng</Link>
          <Link to="/duoc/danh-muc/thuoc" style={{ fontSize: 12 }}>DM Thuốc - VTYT</Link>
          <Link to="/danh-muc/bhyt" style={{ fontSize: 12 }}>DM BHYT</Link>
        </Group>
      </WsGroup>
      <WsGroup
        title={`${opt?.label ?? kind} — ${shown.length} mục · ${site.organizationRef.display}`}
        style={{ flex: 1 }}
        right={<input placeholder="Tìm mã / tên…" value={q} onChange={(e) => setQ(e.target.value)} style={{ ...IN, width: 200 }} />}
      >
        {editable ? (
          <Group gap={6} mb={6} wrap="nowrap">
            <input placeholder="Mã" value={code} onChange={(e) => setCode(e.target.value)} disabled={!!editId} style={{ ...IN, width: 120 }} />
            <input placeholder="Tên diễn giải" value={display} onChange={(e) => setDisplay(e.target.value)} style={{ ...IN, flex: 1 }} />
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void save()}>{editId ? 'Cập nhật' : 'Thêm'}</button>
            {editId ? <button type="button" style={BTN} onClick={() => { setEditId(undefined); setCode(''); setDisplay(''); }}>Bỏ chọn</button> : null}
            <label style={{ ...BTN, display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
              Import Excel
              <input type="file" accept=".xlsx,.csv,.txt" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void fromFile(f); }} />
            </label>
            {WINSOFT_DUOC_DM[kind] ? <button type="button" style={{ ...BTN, whiteSpace: 'nowrap' }} disabled={busy} onClick={() => void fromWinsoft()}>Nhập từ WinSoft</button> : null}
            <button type="button" style={{ ...BTN, whiteSpace: 'nowrap' }} onClick={exportCsv}>Xuất CSV</button>
          </Group>
        ) : (
          <Alert color="gray" mb={6} p={6}>{kind === 'icd10' ? 'ICD-10 seed chỉ đọc.' : 'Chỉ quản trị cơ sở được sửa danh mục.'}</Alert>
        )}
        <WsGrid
          height={520}
          rows={shown as unknown as Record<string, unknown>[]}
          rowKey={(r) => `${String(r.source)}-${String(r.code)}`}
          selectedKey={editId ? `db-${code}` : undefined}
          onRowClick={(r) => {
            const x = r as unknown as CatalogRow;
            if (!editable || x.source !== 'db') return;
            setCode(x.code);
            setDisplay(x.display);
            setEditId(x.basicId);
          }}
          columns={[
            {
              field: 'code',
              caption: 'Mã',
              width: 110,
              render: (r) =>
                kind === 'vung-rang' ? (
                  <span>
                    <span style={{ display: 'inline-block', width: 10, height: 10, background: String(r.code), marginRight: 4 }} />
                    {String(r.code)}
                  </span>
                ) : (
                  String(r.code)
                ),
            },
            { field: 'display', caption: 'Tên diễn giải', width: 420 },
            { field: 'source', caption: 'Nguồn', width: 70, render: (r) => (r.source === 'db' ? 'Cơ sở' : 'Mặc định') },
            {
              field: 'x',
              caption: 'Xóa',
              width: 40,
              render: (r) =>
                editable && r.source === 'db' ? (
                  <button type="button" style={{ ...BTN, height: 20 }} onClick={(e) => { e.stopPropagation(); void del(r as unknown as CatalogRow); }}>✕</button>
                ) : null,
            },
          ]}
        />
      </WsGroup>
      <Modal opened={!!preview} onClose={() => setPreview(null)} title={`Dữ liệu nhập — ${preview?.from ?? ''}`} size="lg">
        {preview ? (
          <Box style={{ fontSize: 12 }}>
            <Text size="xs" mb={4}>{preview.rows.length} dòng sẽ nhập vào “{opt?.label}” (mã trùng → cập nhật tên).</Text>
            <WsGrid height={320} rows={preview.rows.slice(0, 500) as unknown as Record<string, unknown>[]} rowKey={(_r, i) => String(i)} columns={[{ field: 'code', caption: 'Mã', width: 110 }, { field: 'name', caption: 'Tên', width: 380 }]} />
            <Group justify="flex-end" mt={6}>
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void commit()}>{busy ? 'Đang nhập…' : 'Nhập vào danh mục'}</button>
            </Group>
          </Box>
        ) : null}
      </Modal>
    </Box>
  );
}
