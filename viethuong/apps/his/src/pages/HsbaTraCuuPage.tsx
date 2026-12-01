import { Alert, Box, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { focusNextOnEnter, WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  legacyHsbaCatalogs,
  legacyHsbaSearch,
  type HsbaCatalogItem,
  type HsbaRow,
  type HsbaSearchFilters,
} from '../lib/legacy-api';

/**
 * WinSoft frmHis_HSBA_TraCuu — TRA CỨU HỒ SƠ BỆNH ÁN (1301×641).
 * Bố cục, thứ tự / độ rộng cột theo form gốc. Double-click dòng → HỒ SƠ KHÁM BỆNH.
 * Dữ liệu: CSDL WinSoft của cơ sở đang làm việc (chỉ đọc).
 */

export const HSBA_TRACUU_COLUMNS: WsColumn<HsbaRow>[] = [
  { field: 'MABN', caption: 'Mã BN', width: 92 },
  { field: 'HOTEN', caption: 'Tên bệnh nhân', width: 218 },
  { field: 'GIOITINH', caption: 'G.Tính', width: 53, align: 'center' },
  { field: 'NAMSINH', caption: 'Năm', width: 51, align: 'center' },
  { field: 'TUOI', caption: 'Tuổi', width: 50, align: 'center' },
  { field: 'CMND', caption: 'CMND', width: 140 },
  { field: 'SO_DIENTHOAI', caption: 'Điện thoại', width: 109 },
  { field: 'DIACHI', caption: 'Địa chỉ', width: 197 },
  { field: 'NGAY_KB', caption: 'Ngày khám', width: 94, align: 'center' },
  { field: 'DANTOC', caption: 'Dân tộc', width: 94 },
  { field: 'NGHENGHIEP', caption: 'Nghề nghiệp', width: 100 },
  { field: 'TEN_DOITUONG', caption: 'Đối tượng', width: 98 },
  { field: 'EMAIL', caption: 'Email', width: 132 },
];

const EMPTY: Required<Omit<HsbaSearchFilters, 'gender'>> & { gender: number } = {
  patientCode: '',
  fullname: '',
  gender: -1,
  birthDate: '',
  birthYear: '',
  career: '',
  ethnic: '',
  nationality: '',
  address: '',
  mobile: '',
  email: '',
  company: '',
  taxCode: '',
  cmnd: '',
  objectName: '',
  department: '',
};

const inputStyle = (x: number, y: number, w: number): React.CSSProperties => ({
  position: 'absolute',
  left: x,
  top: y,
  width: w,
  height: 20,
  fontSize: 12,
  fontFamily: 'Tahoma, sans-serif',
  border: '1px solid #a5acb5',
  padding: '0 3px',
  boxSizing: 'border-box',
});

function Label(p: { x: number; y: number; children: string }): React.JSX.Element {
  return (
    <span style={{ position: 'absolute', left: p.x, top: p.y + 2, fontSize: 12, fontFamily: 'Tahoma, sans-serif', whiteSpace: 'nowrap' }}>
      {p.children}
    </span>
  );
}

export function HsbaTraCuuPage(): React.JSX.Element {
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const cskcb = site?.cskcbCode;
  const [f, setF] = useState({ ...EMPTY });
  const [rows, setRows] = useState<HsbaRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [cat, setCat] = useState<Record<string, HsbaCatalogItem[]>>({});

  useEffect(() => {
    if (!cskcb) return;
    legacyHsbaCatalogs(cskcb)
      .then((r) => {
        if (r.ok) {
          setCat({
            career: r.career ?? [],
            ethnic: r.ethnic ?? [],
            nationality: r.nationality ?? [],
            object: r.object ?? [],
            department: r.department ?? [],
          });
        }
      })
      .catch((err: Error) => setError(err.message));
  }, [cskcb]);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: k === 'gender' ? Number(e.target.value) : e.target.value }));

  const search = async (): Promise<void> => {
    const any = Object.entries(f).some(([k, v]) => (k === 'gender' ? v !== -1 : String(v).trim() !== ''));
    if (!any) {
      showNotification({ color: 'orange', message: 'Nhập thông tin tìm kiếm bệnh nhân!' });
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const r = await legacyHsbaSearch(cskcb, f);
      if (!r.ok) throw new Error(r.error || 'Tra cứu thất bại');
      setRows(r.rows ?? []);
    } catch (err) {
      setError((err as Error).message);
      setRows([]);
    } finally {
      setBusy(false);
    }
  };

  const refresh = (): void => {
    setF({ ...EMPTY });
    setRows([]);
  };

  const open = (row: HsbaRow): void => {
    const q = new URLSearchParams({
      mabn: String(row.MABN ?? ''),
      mavv: String(row.MA_VAOVIEN ?? ''),
      mahs: String(row.MA_HOSO ?? ''),
      old: String(row.isOLD) === 'True' ? '1' : '0',
      type: String(row.TYPE_HS ?? ''),
    });
    navigate(`/hsba/ho-so?${q.toString()}`);
  };

  const list = (id: string, items?: HsbaCatalogItem[]): React.JSX.Element => (
    <datalist id={id}>
      {(items ?? []).map((x) => (
        <option key={String(x.code)} value={x.name} />
      ))}
    </datalist>
  );

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 0, minWidth: 1301 }}>
      <WsGroup title="Thông Tin Tìm Kiếm" bodyStyle={{ padding: 0 }}>
        <div style={{ position: 'relative', height: 120 }} onKeyDown={focusNextOnEnter}>
          <Label x={14} y={3}>Mã bệnh nhân:</Label>
          <input style={inputStyle(101, 0, 129)} value={f.patientCode} onChange={set('patientCode')} autoFocus />
          <Label x={235} y={3}>Họ và tên:</Label>
          <input style={inputStyle(297, 0, 524)} value={f.fullname} onChange={set('fullname')} />
          <Label x={827} y={3}>Giới tính:</Label>
          <select style={inputStyle(880, 0, 97)} value={f.gender} onChange={set('gender')}>
            <option value={-1} />
            <option value={0}>Nữ</option>
            <option value={1}>Nam</option>
            <option value={2}>Khác</option>
          </select>
          <Label x={983} y={4}>Ngày sinh:</Label>
          <input style={inputStyle(1040, 0, 87)} value={f.birthDate} onChange={set('birthDate')} placeholder="dd/MM/yyyy" />
          <Label x={1132} y={3}>N.Sinh / Tuổi:</Label>
          <input style={inputStyle(1213, 0, 83)} value={f.birthYear} onChange={set('birthYear')} />

          <Label x={22} y={25}>Nghề nghiệp:</Label>
          <input style={inputStyle(101, 22, 129)} list="hsba-career" value={f.career} onChange={set('career')} />
          <Label x={256} y={25}>D.Tộc:</Label>
          <input style={inputStyle(297, 22, 98)} list="hsba-ethnic" value={f.ethnic} onChange={set('ethnic')} />
          <Label x={401} y={25}>Q. Tịch:</Label>
          <input style={inputStyle(450, 22, 125)} list="hsba-nationality" value={f.nationality} onChange={set('nationality')} />
          <Label x={606} y={25}>Địa chỉ:</Label>
          <input style={inputStyle(650, 22, 646)} value={f.address} onChange={set('address')} />

          <Label x={37} y={47}>Điện thoại:</Label>
          <input style={inputStyle(101, 44, 129)} value={f.mobile} onChange={set('mobile')} />
          <Label x={265} y={47}>Email:</Label>
          <input style={inputStyle(297, 44, 278)} value={f.email} onChange={set('email')} />
          <Label x={601} y={47}>Công Ty:</Label>
          <input style={inputStyle(650, 44, 646)} value={f.company} onChange={set('company')} />

          <Label x={72} y={69}>MST:</Label>
          <input style={inputStyle(101, 66, 129)} value={f.taxCode} onChange={set('taxCode')} />
          <Label x={260} y={69}>CMND:</Label>
          <input style={inputStyle(297, 66, 278)} value={f.cmnd} onChange={set('cmnd')} />
          <Label x={586} y={68}>Đối tượng:</Label>
          <input style={inputStyle(650, 66, 97)} list="hsba-object" value={f.objectName} onChange={set('objectName')} />
          <Label x={755} y={69}>Ph. Khám:</Label>
          <input style={inputStyle(810, 66, 486)} list="hsba-department" value={f.department} onChange={set('department')} />

          <button
            type="button"
            data-ws-default
            style={{ ...inputStyle(561, 90, 83), height: 25, cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)' }}
            onClick={() => void search()}
            disabled={busy}
          >
            {busy ? '...' : 'Tìm kiếm'}
          </button>
          <button
            type="button"
            style={{ ...inputStyle(645, 90, 73), height: 25, cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)' }}
            onClick={refresh}
          >
            Refresh
          </button>
          {list('hsba-career', cat.career)}
          {list('hsba-ethnic', cat.ethnic)}
          {list('hsba-nationality', cat.nationality)}
          {list('hsba-object', cat.object)}
          {list('hsba-department', cat.department)}
        </div>
      </WsGroup>
      <WsGroup title="Kết Quả Tìm Kiếm" right={<Text size="xs" c="dimmed">{rows.length ? `${rows.length} dòng · double-click để mở hồ sơ` : ''}</Text>}>
        {error ? (
          <Alert color="red" mb={6} p={6}>
            {error}
          </Alert>
        ) : null}
        <WsGrid
          columns={HSBA_TRACUU_COLUMNS}
          rows={rows}
          height="calc(100dvh - var(--app-shell-header-offset, 0px) - 222px)"
          onRowDoubleClick={open}
          rowKey={(r, i) => `${r.MA_VAOVIEN}-${r.MA_HOSO}-${i}`}
          emptyText={busy ? 'Đang tìm...' : 'Nhập điều kiện rồi bấm Tìm kiếm'}
        />
      </WsGroup>
    </Box>
  );
}
