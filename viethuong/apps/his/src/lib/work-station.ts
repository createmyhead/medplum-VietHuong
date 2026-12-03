/** WinSoft Chonphongkham — phiên làm việc theo khoa/phòng. */

export type WorkStationKind =
  | 'clinic'
  | 'lab'
  | 'pharmacy'
  | 'imaging'
  | 'procedure'
  | 'generic';

export type WorkStation = {
  /** FHIR Location id (nếu map được) hoặc mã phòng WinSoft */
  locationId: string;
  locationName: string;
  /** Mã phòng WinSoft Department */
  departmentCode?: string;
  /** Bác sĩ / người thực hiện (FHIR Practitioner id hoặc EmployeeCode) */
  performerId: string;
  performerName: string;
  /** EmployeeCode WinSoft */
  employeeCode?: string;
  /** Y tá / KTV — optional */
  assistantId?: string;
  assistantName?: string;
  /** Máy thực hiện (PT-TT / CLS) */
  machineName?: string;
  kind: WorkStationKind;
  moduleKey: string;
  cskcbCode: string;
  chosenAt: string;
};

const SS_PREFIX = 'vh.workstation.v1';

export function workStationStorageKey(cskcbCode: string, moduleKey: string): string {
  return `${SS_PREFIX}.${cskcbCode}.${moduleKey}`;
}

export function readWorkStation(cskcbCode: string, moduleKey: string): WorkStation | null {
  try {
    const raw = sessionStorage.getItem(workStationStorageKey(cskcbCode, moduleKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkStation;
    if (!parsed?.locationId || !parsed?.performerId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveWorkStation(ws: WorkStation): void {
  try {
    sessionStorage.setItem(workStationStorageKey(ws.cskcbCode, ws.moduleKey), JSON.stringify(ws));
  } catch {
    /* ignore */
  }
}

export function clearWorkStation(cskcbCode: string, moduleKey: string): void {
  try {
    sessionStorage.removeItem(workStationStorageKey(cskcbCode, moduleKey));
  } catch {
    /* ignore */
  }
}

/** Map pathname → module key + loại phòng (WinSoft vào khoa). */
export function workStationFromPath(pathname: string): {
  moduleKey: string;
  kind: WorkStationKind;
  title: string;
  /** Dược: nhóm kho WinSoft frmChonKho (2 = kho BHYT duyệt/cấp toa, 4 = nhà thuốc bán lẻ) */
  khoGroup?: string;
} | null {
  // WinSoft: Tiếp nhận › Nhận bệnh mở thẳng frmHis_TiepDonBHYT_New_130_02Cap,
  // KHÔNG qua frmChonphongkham — phòng khám + bác sĩ chọn trên form cho từng BN.
  // (Chỉ Khám bệnh, Lưu bệnh, Truyền dịch, XN, CĐHA, PT-TT, Tiêm chủng, YHCT-VLTL mới chọn phòng.)
  if (pathname.startsWith('/hang-doi') || pathname.startsWith('/kham')) {
    return { moduleKey: 'kham', kind: 'clinic', title: 'Khám bệnh' };
  }
  if (pathname.startsWith('/xn')) {
    return { moduleKey: 'xn', kind: 'lab', title: 'Xét nghiệm' };
  }
  if (pathname.startsWith('/cls')) {
    if (pathname.startsWith('/cls/connect')) {
      return { moduleKey: 'xn', kind: 'lab', title: 'Xét nghiệm' };
    }
    return { moduleKey: 'cdha', kind: 'imaging', title: 'Cận lâm sàng' };
  }
  if (pathname.startsWith('/pt-tt')) {
    return { moduleKey: 'pt-tt', kind: 'procedure', title: 'PT - TT' };
  }
  if (pathname.startsWith('/tiem-chung')) {
    return { moduleKey: 'tiem-chung', kind: 'clinic', title: 'Tiêm Chủng' };
  }
  if (pathname.startsWith('/yhct-vltl')) {
    return { moduleKey: 'yhct-vltl', kind: 'clinic', title: 'YHCT - VLTL' };
  }
  // WinSoft: Dược không chọn phòng/bác sĩ mà mở frmChonKho "Chọn Kho BHYT." (chỉ khi duyệt/cấp toa, bán lẻ);
  // kho dược (nhập/xuất) và báo cáo chọn kho ngay trên form.
  if (pathname.startsWith('/duoc/ban-le')) {
    return { moduleKey: 'duoc-nha-thuoc', kind: 'pharmacy', title: 'Nhà thuốc', khoGroup: '4' };
  }
  if (pathname === '/duoc' || pathname === '/duoc/') {
    return { moduleKey: 'duoc-kho-bhyt', kind: 'pharmacy', title: 'Dược', khoGroup: '2' };
  }
  return null;
}

export function locationMatchesKind(
  name: string,
  typeText: string | undefined,
  kind: WorkStationKind
): boolean {
  const n = `${name} ${typeText || ''}`.toLowerCase();
  if (kind === 'clinic') {
    return (
      n.includes('phòng khám') ||
      n.includes('pk ') ||
      n.includes('clinic') ||
      (n.includes('khám') && !n.includes('xét nghiệm'))
    );
  }
  if (kind === 'lab') {
    return (
      n.includes('xét nghiệm') ||
      n.includes('xn') ||
      n.includes('lab') ||
      n.includes('lấy mẫu')
    );
  }
  if (kind === 'imaging') {
    return (
      n.includes('siêu âm') ||
      n.includes('x-quang') ||
      n.includes('xquang') ||
      n.includes('cdha') ||
      n.includes('nội soi') ||
      n.includes('điện tim')
    );
  }
  if (kind === 'pharmacy') {
    return n.includes('dược') || n.includes('nhà thuốc') || n.includes('pharmacy');
  }
  if (kind === 'procedure') {
    return (
      n.includes('tiểu phẫu') ||
      n.includes('thủ thuật') ||
      n.includes('phẫu thuật') ||
      n.includes('bó bột') ||
      n.includes('răng') ||
      n.includes('pt')
    );
  }
  return true;
}
