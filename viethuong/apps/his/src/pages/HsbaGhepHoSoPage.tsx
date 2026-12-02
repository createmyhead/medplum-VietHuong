import { Alert, Box, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { patientDupCandidates, patientMerge, type DupGroup, type DupPatient } from '../lib/legacy-api';

/**
 * HSBA › Ghép hồ sơ trùng: 1 người có 2+ hồ sơ (tạo ở HIS mới và đồng bộ từ WinSoft, hoặc nhập trùng).
 * Chọn hồ sơ chính → mọi lượt khám, thẻ BHYT, chẩn đoán, kết quả, toa, bệnh án... chuyển sang hồ sơ chính;
 * hồ sơ phụ ngừng hoạt động (không xóa). Chỉ tác động dữ liệu của dự án, không đụng CSDL WinSoft.
 */
type GRow = { key: string; ly: string; ten: string; so: number };
const GCOLS: WsColumn<GRow>[] = [
  { field: 'ly', caption: 'Lý do', width: 150 },
  { field: 'ten', caption: 'Họ tên', width: 170 },
  { field: 'so', caption: 'Số HS', width: 50, align: 'right' },
];
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const TD: React.CSSProperties = { border: '1px solid #c5d3e8', padding: '3px 6px', fontSize: 12, verticalAlign: 'top' };

/** Gợi ý hồ sơ chính: nhiều lượt khám nhất, ưu tiên hồ sơ HIS mới (đang dùng lâu dài). */
function suggestMaster(ps: DupPatient[]): string {
  return [...ps].sort((a, b) => (b.encounters ?? 0) - (a.encounters ?? 0) || (a.source === 'HIS' ? -1 : 1) - (b.source === 'HIS' ? -1 : 1))[0]?.id || '';
}

export function HsbaGhepHoSoPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const [groups, setGroups] = useState<DupGroup[]>();
  const [scanned, setScanned] = useState<number>();
  const [sel, setSel] = useState<string>();
  const [master, setMaster] = useState('');
  const [dups, setDups] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string>();

  const scan = async (): Promise<void> => {
    if (!site?.cskcbCode) return;
    setBusy('Đang dò hồ sơ trùng...');
    try {
      const r = await patientDupCandidates(site.cskcbCode);
      if (!r.ok) throw new Error(r.error);
      setGroups(r.groups || []);
      setScanned(r.scanned);
      setSel(undefined);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const group = groups?.find((g) => g.key === sel);
  const pick = (g: DupGroup): void => {
    setSel(g.key);
    const m = suggestMaster(g.patients);
    setMaster(m);
    // Cùng CCCD: chọn sẵn tất cả; cùng tên + ngày sinh: để người dùng tự xác nhận
    setDups(new Set(g.sure ? g.patients.filter((p) => p.id !== m).map((p) => p.id) : []));
  };

  const merge = async (): Promise<void> => {
    if (!site?.cskcbCode || !group || !master) return;
    const ids = [...dups].filter((x) => x !== master);
    if (!ids.length) return;
    const m = group.patients.find((p) => p.id === master);
    if (
      !window.confirm(
        `Ghép ${ids.length} hồ sơ vào hồ sơ chính "${m?.name}" (${m?.birthDate})?\n` +
          'Toàn bộ lượt khám, thẻ BHYT, chẩn đoán, kết quả, toa thuốc, bệnh án sẽ chuyển sang hồ sơ chính.\n' +
          'Hồ sơ phụ chuyển sang "ngừng hoạt động" (không xóa).'
      )
    )
      return;
    setBusy('Đang ghép...');
    try {
      const r = await patientMerge(site.cskcbCode, master, ids);
      if (!r.ok) throw new Error(r.error);
      const moved = Object.entries(r.moved || {})
        .map(([k, v]) => `${v} ${k}`)
        .join(', ');
      showNotification({ color: 'teal', message: `Đã ghép. Chuyển: ${moved || 'không có dữ liệu kèm'}` });
      setGroups((gs) => gs?.filter((g) => g.key !== group.key));
      setSel(undefined);
    } catch (e) {
      showNotification({ color: 'red', title: 'Ghép hồ sơ', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const rows: GRow[] = (groups || []).map((g) => ({ key: g.key, ly: g.reason, ten: g.patients[0]?.name || '', so: g.patients.length }));

  return (
    <Box style={{ display: 'flex', gap: 4, minWidth: 1100, height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 40px)', minHeight: 520 }}>
      <WsGroup title="Nhóm hồ sơ nghi trùng" style={{ width: 400, flex: 'none' }} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 4 }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button type="button" style={BTN} onClick={() => void scan()} disabled={!!busy}>
            Dò hồ sơ trùng
          </button>
          <Text size="xs" c="dimmed">
            {busy || (scanned != null ? `Đã quét ${scanned} hồ sơ · ${groups?.length || 0} nhóm` : '')}
          </Text>
        </div>
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid
            columns={GCOLS}
            rows={rows}
            height="100%"
            rowKey={(r) => r.key}
            selectedKey={sel}
            onRowClick={(r) => {
              const g = groups?.find((x) => x.key === r.key);
              if (g) pick(g);
            }}
            emptyText={groups ? 'Không có hồ sơ trùng' : 'Bấm "Dò hồ sơ trùng"'}
          />
        </Box>
      </WsGroup>
      <WsGroup title="Ghép hồ sơ" style={{ flex: 1, minWidth: 0 }} bodyStyle={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 6, overflow: 'auto' }}>
        {group ? (
          <>
            {!group.sure ? (
              <Alert p={6} color="orange">
                <Text size="xs">Nhóm này chỉ trùng họ tên + ngày sinh — có thể là 2 người khác nhau. Kiểm tra địa chỉ, SĐT, CCCD trước khi ghép.</Text>
              </Alert>
            ) : null}
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
              <thead>
                <tr style={{ background: '#eef3fa' }}>
                  {['Hồ sơ chính', 'Ghép vào', 'Họ tên', 'Ngày sinh', 'Giới', 'CCCD', 'SĐT', 'Địa chỉ', 'Nguồn', 'Mã BN WinSoft', 'Lượt khám'].map((h) => (
                    <th key={h} style={{ ...TD, fontWeight: 600, textAlign: 'left' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {group.patients.map((p) => (
                  <tr key={p.id} style={{ background: p.id === master ? '#e6f7ef' : undefined }}>
                    <td style={{ ...TD, textAlign: 'center' }}>
                      <input
                        type="radio"
                        name="master"
                        checked={p.id === master}
                        onChange={() => {
                          setMaster(p.id);
                          setDups((d) => new Set([...d].filter((x) => x !== p.id)));
                        }}
                      />
                    </td>
                    <td style={{ ...TD, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        disabled={p.id === master}
                        checked={dups.has(p.id)}
                        onChange={(e) =>
                          setDups((d) => {
                            const n = new Set(d);
                            if (e.target.checked) n.add(p.id);
                            else n.delete(p.id);
                            return n;
                          })
                        }
                      />
                    </td>
                    <td style={TD}>{p.name}</td>
                    <td style={TD}>{p.birthDate}</td>
                    <td style={TD}>{p.gender === 'male' ? 'Nam' : p.gender === 'female' ? 'Nữ' : ''}</td>
                    <td style={TD}>{p.cccd}</td>
                    <td style={TD}>{p.phone}</td>
                    <td style={TD}>{p.address}</td>
                    <td style={TD}>{p.source}</td>
                    <td style={TD}>{p.winsoftCode}</td>
                    <td style={{ ...TD, textAlign: 'right' }}>{p.encounters ?? '?'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div>
              <button type="button" style={BTN} onClick={() => void merge()} disabled={!!busy || !master || ![...dups].some((x) => x !== master)}>
                Ghép {[...dups].filter((x) => x !== master).length} hồ sơ vào hồ sơ chính
              </button>
            </div>
            <Text size="xs" c="dimmed">
              Sau khi ghép, lần đồng bộ HSBA sau vẫn ghi vào hồ sơ chính (mã BN WinSoft đã gộp sang). Hồ sơ phụ giữ lại ở trạng thái ngừng hoạt động để tra vết.
            </Text>
          </>
        ) : (
          <Text c="dimmed" p="md">
            Chọn một nhóm bên trái.
          </Text>
        )}
      </WsGroup>
    </Box>
  );
}
