/**
 * Liên thông quốc gia (GĐ5).
 * Stub gateway — TODO-VERIFY schema/API khi có tài liệu chính thức (Q5).
 */

export type SyncChannel =
  | 'don-thuoc-qg'
  | 'duoc-qg'
  | 'skbmte'
  | 'nghi-bhxh'
  | 'chuyen-tuyen';

export type SyncStatus = 'pending' | 'sent' | 'acked' | 'error';

export type StubSubmitResult = {
  ok: boolean;
  channel: SyncChannel;
  remoteId: string;
  message: string;
  payload: unknown;
  at: string;
};

/** Placeholder cấu hình cổng — đọc từ env/Project Secrets khi có API thật. */
export type GatewayConfig = {
  donThuocBaseUrl?: string;
  duocQgBaseUrl?: string;
  skbmteBaseUrl?: string;
  nghiBhxhBaseUrl?: string;
  mode: 'stub' | 'live';
};

export function gatewayConfigFromEnv(
  env: Record<string, string | undefined> = {}
): GatewayConfig {
  const live =
    !!(env.VIETHUONG_DON_THUOC_URL || env.VIETHUONG_DUOC_QG_URL) &&
    env.VIETHUONG_LIEN_THONG_MODE === 'live';
  return {
    donThuocBaseUrl: env.VIETHUONG_DON_THUOC_URL,
    duocQgBaseUrl: env.VIETHUONG_DUOC_QG_URL,
    skbmteBaseUrl: env.VIETHUONG_SKBMTE_URL,
    nghiBhxhBaseUrl: env.VIETHUONG_NGHI_BHXH_URL,
    mode: live ? 'live' : 'stub',
  };
}

// —— Đơn thuốc quốc gia ——

export type DonThuocLine = {
  maThuoc?: string;
  tenThuoc: string;
  soLuong: number;
  lieuDung?: string;
  duongDung?: string;
};

export type DonThuocQgInput = {
  maCskcb: string;
  maLk?: string;
  maBacSi?: string;
  tenBacSi?: string;
  maBn?: string;
  hoTen: string;
  ngaySinh?: string;
  gioiTinh?: string;
  ngayKe: string;
  chanDoan?: string;
  lines: DonThuocLine[];
};

export function buildDonThuocQgPayload(input: DonThuocQgInput): Record<string, unknown> {
  return {
    version: 'stub-1',
    MA_CSKCB: input.maCskcb,
    MA_LK: input.maLk,
    MA_BAC_SI: input.maBacSi,
    TEN_BAC_SI: input.tenBacSi,
    MA_BN: input.maBn,
    HO_TEN: input.hoTen,
    NGAY_SINH: input.ngaySinh,
    GIOI_TINH: input.gioiTinh,
    NGAY_KE: input.ngayKe,
    CHAN_DOAN: input.chanDoan,
    CHI_TIET: input.lines.map((l, i) => ({
      STT: i + 1,
      MA_THUOC: l.maThuoc,
      TEN_THUOC: l.tenThuoc,
      SO_LUONG: l.soLuong,
      LIEU_DUNG: l.lieuDung,
      DUONG_DUNG: l.duongDung,
    })),
  };
}

export function validateDonThuocQg(input: DonThuocQgInput): string[] {
  const errs: string[] = [];
  if (!input.maCskcb) errs.push('Thiếu MA_CSKCB');
  if (!input.hoTen?.trim()) errs.push('Thiếu họ tên BN');
  if (!input.lines.length) errs.push('Toa trống');
  if (!input.maBacSi && !input.tenBacSi) errs.push('Thiếu bác sĩ kê đơn (mã liên thông stub)');
  for (const line of input.lines) {
    if (!(line.soLuong > 0)) errs.push(`SL không hợp lệ: ${line.tenThuoc}`);
  }
  return errs;
}

export function stubSubmitDonThuocQg(input: DonThuocQgInput): StubSubmitResult {
  const errs = validateDonThuocQg(input);
  const payload = buildDonThuocQgPayload(input);
  if (errs.length) {
    return {
      ok: false,
      channel: 'don-thuoc-qg',
      remoteId: '',
      message: errs.join('; '),
      payload,
      at: new Date().toISOString(),
    };
  }
  const remoteId = `DTQG-${input.maCskcb}-${Date.now().toString(36).toUpperCase()}`;
  return {
    ok: true,
    channel: 'don-thuoc-qg',
    remoteId,
    message: `Stub Đơn thuốc QG chấp nhận · mã ${remoteId}`,
    payload,
    at: new Date().toISOString(),
  };
}

// —— Dược quốc gia / map ——

export const DUOC_QG_SYSTEM = 'https://viethuong.vn/fhir/sid/duoc-qg';

const BUILTIN_DUOC_QG_MAP: Record<string, string> = {
  'PARACETAMOL-500MG-FAKE': 'DQG-PARA-500',
  PARACETAMOL: 'DQG-PARA-500',
  AMOXICILLIN: 'DQG-AMOX-500',
  'AMOXICILLIN-500MG-FAKE': 'DQG-AMOX-500',
  IBUPROFEN: 'DQG-IBU-400',
  OMEPRAZOLE: 'DQG-OME-20',
  CETIRIZINE: 'DQG-CET-10',
};

/** Runtime overlay (từ DB / UI). */
const runtimeDuocQgMap: Record<string, string> = {};

export function registerDuocQgMap(medicationCode: string, maDuocQg: string): void {
  runtimeDuocQgMap[medicationCode.trim().toUpperCase()] = maDuocQg.trim();
}

export function registerDuocQgMaps(entries: { medicationCode: string; maDuocQg: string }[]): void {
  for (const e of entries) registerDuocQgMap(e.medicationCode, e.maDuocQg);
}

export function listDuocQgMaps(): { medicationCode: string; maDuocQg: string; source: 'builtin' | 'runtime' }[] {
  const out: { medicationCode: string; maDuocQg: string; source: 'builtin' | 'runtime' }[] = [];
  for (const [k, v] of Object.entries(BUILTIN_DUOC_QG_MAP)) {
    out.push({ medicationCode: k, maDuocQg: v, source: 'builtin' });
  }
  for (const [k, v] of Object.entries(runtimeDuocQgMap)) {
    out.push({ medicationCode: k, maDuocQg: v, source: 'runtime' });
  }
  return out;
}

export function mapMaDuocQg(medicationCode: string): string {
  const key = medicationCode.trim().toUpperCase();
  if (runtimeDuocQgMap[key]) return runtimeDuocQgMap[key];
  if (BUILTIN_DUOC_QG_MAP[key]) return BUILTIN_DUOC_QG_MAP[key];
  for (const [k, v] of Object.entries({ ...BUILTIN_DUOC_QG_MAP, ...runtimeDuocQgMap })) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  return `DQG-UNMAPPED-${key.slice(0, 24)}`;
}

export function isDuocQgMapped(medicationCode: string): boolean {
  return !mapMaDuocQg(medicationCode).startsWith('DQG-UNMAPPED');
}

export type DuocQgPhieuInput = {
  maCskcb: string;
  loai: 'nhap' | 'xuat' | 'ban-le' | 'don-thuoc';
  soPhieu: string;
  ngay: string;
  lines: {
    medicationCode: string;
    medicationName?: string;
    lotNumber?: string;
    expiryDate?: string;
    qty: number;
    donGia?: number;
  }[];
};

export function buildDuocQgPayload(input: DuocQgPhieuInput): Record<string, unknown> {
  return {
    version: 'stub-1',
    MA_CSKCB: input.maCskcb,
    LOAI_PHIEU: input.loai,
    SO_PHIEU: input.soPhieu,
    NGAY: input.ngay,
    CHI_TIET: input.lines.map((l, i) => ({
      STT: i + 1,
      MA_NOI_BO: l.medicationCode,
      MA_DUOC_QG: mapMaDuocQg(l.medicationCode),
      TEN_THUOC: l.medicationName,
      SO_LO: l.lotNumber,
      HAN_DUNG: l.expiryDate,
      SO_LUONG: l.qty,
      DON_GIA: l.donGia,
    })),
  };
}

export function validateDuocQg(input: DuocQgPhieuInput): string[] {
  const errs: string[] = [];
  if (!input.maCskcb) errs.push('Thiếu MA_CSKCB');
  if (!input.soPhieu) errs.push('Thiếu số phiếu');
  if (!input.lines.length) errs.push('Phiếu trống');
  return errs;
}

export function stubSubmitDuocQg(input: DuocQgPhieuInput): StubSubmitResult {
  const payload = buildDuocQgPayload(input);
  const errs = validateDuocQg(input);
  if (errs.length) {
    return {
      ok: false,
      channel: 'duoc-qg',
      remoteId: '',
      message: errs.join('; '),
      payload,
      at: new Date().toISOString(),
    };
  }
  const unmapped = input.lines.filter((l) => !isDuocQgMapped(l.medicationCode));
  const remoteId = `DQG-${input.loai.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
  return {
    ok: true,
    channel: 'duoc-qg',
    remoteId,
    message:
      unmapped.length > 0
        ? `Stub Dược QG OK · ${remoteId} · cảnh báo ${unmapped.length} mã chưa map`
        : `Stub Dược QG OK · ${remoteId}`,
    payload,
    at: new Date().toISOString(),
  };
}

// —— SKBMTE / SKSS ——

export type SkbmteInput = {
  maCskcb: string;
  maBn?: string;
  hoTen: string;
  loai: 'skbmte' | 'skss';
  ngay: string;
  chiSo?: Record<string, string | number>;
};

export function stubSubmitSkbmte(input: SkbmteInput): StubSubmitResult {
  const payload = {
    version: 'stub-1',
    MA_CSKCB: input.maCskcb,
    LOAI: input.loai,
    MA_BN: input.maBn,
    HO_TEN: input.hoTen,
    NGAY: input.ngay,
    CHI_SO: input.chiSo || {},
  };
  if (!input.hoTen?.trim() || !input.maCskcb) {
    return {
      ok: false,
      channel: 'skbmte',
      remoteId: '',
      message: 'Thiếu CSKCB / họ tên',
      payload,
      at: new Date().toISOString(),
    };
  }
  const remoteId = `SK-${input.loai.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
  return {
    ok: true,
    channel: 'skbmte',
    remoteId,
    message: `Stub ${input.loai.toUpperCase()} đã xếp hàng · ${remoteId}`,
    payload,
    at: new Date().toISOString(),
  };
}

// —— Nghỉ hưởng BHXH (+ ký số stub) ——

export type NghiBhxhInput = {
  maCskcb: string;
  maLk?: string;
  hoTen: string;
  ngaySinh?: string;
  maBhxh?: string;
  soNgay: number;
  tuNgay: string;
  denNgay: string;
  lyDo?: string;
  chanDoan?: string;
  maBacSi?: string;
  tenBacSi?: string;
};

export function buildNghiBhxhXml(input: NghiBhxhInput): string {
  const esc = (s?: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_NGHI_HUONG_BHXH>
  <MA_CSKCB>${esc(input.maCskcb)}</MA_CSKCB>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <HO_TEN>${esc(input.hoTen)}</HO_TEN>
  <NGAY_SINH>${esc(input.ngaySinh)}</NGAY_SINH>
  <MA_BHXH>${esc(input.maBhxh)}</MA_BHXH>
  <SO_NGAY>${input.soNgay}</SO_NGAY>
  <TU_NGAY>${esc(input.tuNgay)}</TU_NGAY>
  <DEN_NGAY>${esc(input.denNgay)}</DEN_NGAY>
  <LY_DO>${esc(input.lyDo)}</LY_DO>
  <CHAN_DOAN>${esc(input.chanDoan)}</CHAN_DOAN>
  <BAC_SI>${esc(input.tenBacSi || input.maBacSi)}</BAC_SI>
  <!-- stub XML nghỉ BHXH / XML11 — TODO-VERIFY -->
</GIAY_NGHI_HUONG_BHXH>`;
}

export function stubKySo(content: string, signerDisplay: string): {
  signature: string;
  algorithm: string;
  signer: string;
  at: string;
} {
  let h = 0;
  for (let i = 0; i < content.length; i++) h = (h * 31 + content.charCodeAt(i)) >>> 0;
  return {
    signature: `STUB-SIG-${h.toString(16)}`,
    algorithm: 'stub-hmac',
    signer: signerDisplay,
    at: new Date().toISOString(),
  };
}

export function stubSubmitNghiBhxh(input: NghiBhxhInput): StubSubmitResult & {
  xml: string;
  kySo: ReturnType<typeof stubKySo>;
} {
  const xml = buildNghiBhxhXml(input);
  const kySo = stubKySo(xml, input.tenBacSi || input.maBacSi || 'bac-si');
  const payload = { xml, kySo, input };
  if (!input.hoTen?.trim() || !(input.soNgay > 0) || !input.tuNgay || !input.denNgay) {
    return {
      ok: false,
      channel: 'nghi-bhxh',
      remoteId: '',
      message: 'Thiếu họ tên / số ngày / khoảng nghỉ',
      payload,
      xml,
      kySo,
      at: new Date().toISOString(),
    };
  }
  const remoteId = `NBHXH-${Date.now().toString(36).toUpperCase()}`;
  return {
    ok: true,
    channel: 'nghi-bhxh',
    remoteId,
    message: `Stub nghỉ BHXH đã ký + gửi · ${remoteId}`,
    payload,
    xml,
    kySo,
    at: new Date().toISOString(),
  };
}

// —— Giấy chuyển tuyến (XML13-ish stub) ——

export type ChuyenTuyenInput = {
  maCskcb: string;
  maLk?: string;
  hoTen: string;
  maNoiDen: string;
  lyDo: string;
  /** 2 | 5 theo QĐ — stub */
  maLoaiRv?: string;
  chanDoan?: string;
  ngay?: string;
};

export function buildChuyenTuyenXml(input: ChuyenTuyenInput): string {
  const esc = (s?: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_CHUYEN_TUYEN>
  <MA_CSKCB>${esc(input.maCskcb)}</MA_CSKCB>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <HO_TEN>${esc(input.hoTen)}</HO_TEN>
  <MA_NOI_DEN>${esc(input.maNoiDen)}</MA_NOI_DEN>
  <LY_DO>${esc(input.lyDo)}</LY_DO>
  <MA_LOAI_RV>${esc(input.maLoaiRv || '2')}</MA_LOAI_RV>
  <CHAN_DOAN>${esc(input.chanDoan)}</CHAN_DOAN>
  <NGAY>${esc(input.ngay)}</NGAY>
  <!-- stub XML13 — TODO-VERIFY -->
</GIAY_CHUYEN_TUYEN>`;
}

export function stubSubmitChuyenTuyen(input: ChuyenTuyenInput): StubSubmitResult & { xml: string } {
  const xml = buildChuyenTuyenXml(input);
  const kySo = stubKySo(xml, 'bac-si');
  const payload = { xml, kySo, input };
  if (!input.hoTen?.trim() || !input.maNoiDen?.trim() || !input.lyDo?.trim()) {
    return {
      ok: false,
      channel: 'chuyen-tuyen',
      remoteId: '',
      message: 'Thiếu họ tên / nơi đến / lý do',
      payload,
      xml,
      at: new Date().toISOString(),
    };
  }
  const remoteId = `CT-${Date.now().toString(36).toUpperCase()}`;
  return {
    ok: true,
    channel: 'chuyen-tuyen',
    remoteId,
    message: `Stub chuyển tuyến đã ký + gửi · ${remoteId}`,
    payload,
    xml,
    at: new Date().toISOString(),
  };
}

/**
 * Replay stub từ payload đã lưu trong sync_queue (retry).
 * Hỗ trợ payload dạng input gốc hoặc đã bọc { input } / build lại từ trường.
 */
export function reprocessSyncPayload(
  channel: SyncChannel,
  payload: unknown
): StubSubmitResult {
  const p = (payload || {}) as Record<string, unknown>;
  const input = (p.input as Record<string, unknown>) || p;

  switch (channel) {
    case 'don-thuoc-qg':
      return stubSubmitDonThuocQg(input as unknown as DonThuocQgInput);
    case 'duoc-qg':
      return stubSubmitDuocQg(input as unknown as DuocQgPhieuInput);
    case 'skbmte':
      return stubSubmitSkbmte(input as unknown as SkbmteInput);
    case 'nghi-bhxh':
      return stubSubmitNghiBhxh(input as unknown as NghiBhxhInput);
    case 'chuyen-tuyen':
      return stubSubmitChuyenTuyen(input as unknown as ChuyenTuyenInput);
    default:
      return {
        ok: false,
        channel,
        remoteId: '',
        message: `Kênh không hỗ trợ retry: ${channel}`,
        payload,
        at: new Date().toISOString(),
      };
  }
}
