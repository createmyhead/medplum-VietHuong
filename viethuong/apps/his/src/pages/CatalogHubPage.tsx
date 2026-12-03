import {
  Alert,
  Button,
  Group,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { duocDmWinsoft } from '../lib/legacy-api';
import { useStaffRole } from '../hooks/useStaffRole';
import {
  CATALOG_KIND_OPTIONS,
  WINSOFT_DUOC_DM,
  importCatalogRows,
  listCatalogRows,
  upsertCatalogRow,
  type CatalogKind,
  type CatalogRow,
} from '../lib/catalogs';
import { PRICE_CATALOG } from '../lib/price-catalog';

/** WinSoft His_DanToc / QuocTich / NgheNghiep / ICD10 / … — hub danh mục dùng chung. */
export function CatalogHubPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const canEdit = role === 'quan-tri-coso' || role === 'quan-tri-he-thong';

  const [kind, setKind] = useState<string | null>('dan-toc');
  const [rows, setRows] = useState<CatalogRow[]>([]);
  const [code, setCode] = useState('');
  const [display, setDisplay] = useState('');
  const [editId, setEditId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    if (!site?.organizationId || !kind) {
      setRows([]);
      return;
    }
    setRows(await listCatalogRows(medplum, site, kind as CatalogKind));
  }, [medplum, site, kind]);

  useEffect(() => {
    void reload().catch((err) =>
      showNotification({ color: 'red', message: (err as Error).message })
    );
  }, [reload]);

  const save = async (): Promise<void> => {
    if (!site || !kind || !canEdit) return;
    setBusy(true);
    try {
      await upsertCatalogRow(medplum, site, {
        kind: kind as CatalogKind,
        code,
        display,
        basicId: editId,
      });
      showNotification({ color: 'teal', message: 'Đã lưu danh mục' });
      setCode('');
      setDisplay('');
      setEditId(undefined);
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const winsoft = CATALOG_KIND_OPTIONS.find((k) => k.value === kind)?.winsoft || '';

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  return (
    <Stack gap="md" maw={900}>
      <Group justify="space-between">
        <div>
          <Title order={2}>Danh mục dùng chung</Title>
          <Text c="dimmed" size="sm">
            WinSoft DM chung · địa bàn · dược (đường dùng/HSX/NCC) · gói VP ·{' '}
            {site.organizationRef.display}
          </Text>
        </div>
        <Button component={Link} to="/danh-muc/khoa-phong" variant="light">
          DM Khoa phòng
        </Button>
      </Group>

      <Alert color="gray">
        Seed + Basic theo CSKCB · His_DMTinhThanh / Quận / Xã / CCHN · import CSV (mã,tên). Hiện:{' '}
        {winsoft}
      </Alert>

      <Select
        label="Loại danh mục"
        data={CATALOG_KIND_OPTIONS.map((k) => ({
          value: k.value,
          label: `${k.label} (${k.winsoft})`,
        }))}
        value={kind}
        onChange={setKind}
        w={360}
      />

      {canEdit && kind !== 'icd10' && (
        <Group align="flex-end" grow>
          <TextInput label="Mã" value={code} onChange={(e) => setCode(e.currentTarget.value)} />
          <TextInput
            label="Tên"
            value={display}
            onChange={(e) => setDisplay(e.currentTarget.value)}
          />
          <Button loading={busy} onClick={() => void save()}>
            {editId ? 'Cập nhật' : 'Thêm'}
          </Button>
        </Group>
      )}

      {canEdit && kind !== 'icd10' && (
        <Group align="flex-end">
          {kind && WINSOFT_DUOC_DM[kind as CatalogKind] ? (
            <Button
              variant="light"
              color="teal"
              loading={busy}
              onClick={() => {
                if (!site?.cskcbCode || !kind) return;
                void (async () => {
                  setBusy(true);
                  try {
                    const r = await duocDmWinsoft(site.cskcbCode as string, WINSOFT_DUOC_DM[kind as CatalogKind] as string);
                    if (!r.ok) throw new Error(r.error || 'Không đọc được WinSoft');
                    const s2 = await importCatalogRows(medplum, site, kind as CatalogKind, (r.rows || []).map((x) => ({ code: String(x.code ?? ''), name: String(x.name ?? '') })));
                    showNotification({ color: 'teal', message: `Nhập từ WinSoft: thêm ${s2.created}, cập nhật ${s2.updated}, giữ nguyên ${s2.same}` });
                    void reload();
                  } catch (err) {
                    showNotification({ color: 'red', message: (err as Error).message });
                  } finally {
                    setBusy(false);
                  }
                })();
              }}
            >
              Nhập từ WinSoft (chỉ đọc WinSoft)
            </Button>
          ) : null}
          <Button
            component="label"
            variant="light"
            loading={busy}
          >
            Import CSV (His_ImportFileExcel)
            <input
              type="file"
              accept=".csv,.txt"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f || !site || !kind) return;
                void (async () => {
                  setBusy(true);
                  try {
                    const text = await f.text();
                    let n = 0;
                    for (const line of text.split(/\r?\n/)) {
                      const t = line.trim();
                      if (!t || /^mã\b/i.test(t) || /^code\b/i.test(t)) continue;
                      const parts = t.includes('\t') ? t.split('\t') : t.split(',');
                      const c = (parts[0] || '').trim().replace(/^"|"$/g, '');
                      const d = (parts[1] || parts[0] || '').trim().replace(/^"|"$/g, '');
                      if (!c || !d) continue;
                      await upsertCatalogRow(medplum, site, {
                        kind: kind as CatalogKind,
                        code: c,
                        display: d,
                      });
                      n++;
                    }
                    showNotification({ color: 'teal', message: `Đã import ${n} dòng` });
                    void reload();
                  } catch (err) {
                    showNotification({ color: 'red', message: (err as Error).message });
                  } finally {
                    setBusy(false);
                  }
                })();
              }}
            />
          </Button>
        </Group>
      )}

      <Table striped withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Mã</Table.Th>
            <Table.Th>Tên</Table.Th>
            <Table.Th>Nguồn</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((r) => (
            <Table.Tr key={`${r.source}-${r.code}`}>
              <Table.Td>{r.code}</Table.Td>
              <Table.Td>{r.display}</Table.Td>
              <Table.Td>{r.source === 'db' ? 'CSKCB' : 'seed'}</Table.Td>
              <Table.Td>
                {canEdit && r.source === 'db' && kind !== 'icd10' && (
                  <Button
                    size="compact-xs"
                    variant="subtle"
                    onClick={() => {
                      setCode(r.code);
                      setDisplay(r.display);
                      setEditId(r.basicId);
                    }}
                  >
                    Sửa
                  </Button>
                )}
              </Table.Td>
            </Table.Tr>
          ))}
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed">Trống</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Title order={4} mt="md">
        Bảng giá DV seed (VP_DMDichVu / VP_DMGia)
      </Title>
      <Table striped withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Mã</Table.Th>
            <Table.Th>Tên</Table.Th>
            <Table.Th>Nhóm</Table.Th>
            <Table.Th ta="right">Giá</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {PRICE_CATALOG.slice(0, 40).map((p) => (
            <Table.Tr key={p.code}>
              <Table.Td>{p.code}</Table.Td>
              <Table.Td>{p.label}</Table.Td>
              <Table.Td>{p.category}</Table.Td>
              <Table.Td ta="right">{p.priceVnd.toLocaleString('vi-VN')}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
