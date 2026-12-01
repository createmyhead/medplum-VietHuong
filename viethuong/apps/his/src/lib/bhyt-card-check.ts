import { lookupRateBhyt, winsoftRate } from '@viethuong/bhyt-calc';

/**
 * Kiểm tra thẻ BHYT tại tiếp đón (WinSoft frmHis_TiepDonBHYT_New_130_02Cap) — kiểm tra cục bộ trước khi
 * gọi cổng BHXH (tra cứu thẻ / check-in QĐ 3176 làm ở bước API sau).
 *  - Mã thẻ 15 ký tự (2 chữ đối tượng + 1 số mức hưởng + 2 số tỉnh + 10 số BHXH) hoặc mã số BHXH 10 số
 *  - Mã đầu thẻ phải có trong danh mục quyền lợi (RateBHYT) — WinSoft chặn tiếp đón nếu không có
 *  - Hạn thẻ so với ngày khám
 *  - Nơi ĐK KCB BĐ: trùng cơ sở → gợi ý MA_DOITUONG_KCB 1.1 (đúng tuyến); khác → người tiếp đón chọn mã
 */
export type CardCheckInput = {
  maThe: string;
  maDkbd?: string;
  /** yyyy-MM-dd */
  gtTu?: string;
  /** yyyy-MM-dd */
  gtDen?: string;
  /** yyyy-MM-dd — mặc định hôm nay (giờ VN) */
  ngayKham?: string;
  /** Mã CSKCB của cơ sở đang tiếp đón */
  maCskcb?: string;
};

export type CardIssue = { level: 'error' | 'warning' | 'info'; field: 'maThe' | 'maDkbd' | 'gtTu' | 'gtDen'; message: string };

export type CardCheckResult = {
  ok: boolean;
  maThe: string;
  maDkbd: string;
  issues: CardIssue[];
  /** % mức hưởng theo mã đầu thẻ (đúng tuyến / trái tuyến) */
  rateTrue?: number;
  rateFalse?: number;
  /** Nơi ĐKBĐ trùng cơ sở */
  dungNoiDkbd: boolean;
  /** Gợi ý MA_DOITUONG_KCB khi chắc chắn (1.1), còn lại để trống cho người tiếp đón chọn */
  goiYDoiTuongKcb?: string;
  /** Nhãn như WinSoft: Đ.Tuyến / Th.Tuyến */
  nhan?: string;
};

const CARD15 = /^[A-Z]{2}[1-5]\d{2}\d{10}$/;
const BHXH10 = /^\d{10}$/;

export const normCard = (s?: string): string => (s || '').toUpperCase().replace(/[\s-]/g, '');
export const normDkbd = (s?: string): string => (s || '').replace(/[\s-]/g, '');

export function todayVn(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function checkBhytCard(input: CardCheckInput): CardCheckResult {
  const maThe = normCard(input.maThe);
  const maDkbd = normDkbd(input.maDkbd);
  const maCs = normDkbd(input.maCskcb);
  const ngay = input.ngayKham || todayVn();
  const issues: CardIssue[] = [];

  let rateTrue: number | undefined;
  let rateFalse: number | undefined;
  if (!maThe) {
    issues.push({ level: 'error', field: 'maThe', message: 'Chưa nhập mã thẻ BHYT' });
  } else if (CARD15.test(maThe)) {
    const row = lookupRateBhyt(maThe);
    if (!row) {
      issues.push({ level: 'error', field: 'maThe', message: `Mã đầu thẻ ${maThe.slice(0, 3)} chưa được khai báo trong danh mục quyền lợi` });
    } else {
      rateTrue = row.rateTrue;
      rateFalse = row.rateFalse;
    }
  } else if (BHXH10.test(maThe)) {
    issues.push({ level: 'warning', field: 'maThe', message: 'Mã số BHXH 10 số — cần tra cứu cổng BHXH để biết mã đầu thẻ / mức hưởng' });
  } else {
    issues.push({ level: 'error', field: 'maThe', message: 'Mã thẻ phải gồm 15 ký tự (VD: DN4751234567890) hoặc mã số BHXH 10 số' });
  }

  if (!input.gtTu || !input.gtDen) {
    issues.push({ level: 'warning', field: !input.gtTu ? 'gtTu' : 'gtDen', message: 'Chưa nhập đủ thời hạn thẻ (từ ngày – đến ngày)' });
  }
  if (input.gtTu && input.gtDen && input.gtTu > input.gtDen) {
    issues.push({ level: 'error', field: 'gtDen', message: 'Ngày hết hạn trước ngày bắt đầu' });
  }
  if (input.gtTu && input.gtTu > ngay) {
    issues.push({ level: 'error', field: 'gtTu', message: `Thẻ chưa có giá trị sử dụng (từ ${input.gtTu})` });
  }
  if (input.gtDen && input.gtDen < ngay) {
    issues.push({ level: 'error', field: 'gtDen', message: `Thẻ đã hết hạn (${input.gtDen})` });
  }

  if (!maDkbd) {
    issues.push({ level: 'warning', field: 'maDkbd', message: 'Chưa nhập nơi ĐK KCB ban đầu' });
  } else if (!/^\d{5}$/.test(maDkbd)) {
    issues.push({ level: 'warning', field: 'maDkbd', message: 'Mã nơi ĐK KCB BĐ thường gồm 5 số (2 số tỉnh + 3 số cơ sở)' });
  }
  const dungNoiDkbd = !!maDkbd && !!maCs && maDkbd === maCs;
  if (maDkbd && maCs && !dungNoiDkbd) {
    issues.push({
      level: 'info',
      field: 'maDkbd',
      message:
        maDkbd.slice(0, 2) === maCs.slice(0, 2)
          ? `Thẻ ĐKBĐ tại cơ sở khác cùng tỉnh (${maDkbd}) — chọn mã đối tượng KCB phù hợp`
          : `Thẻ ĐKBĐ ngoại tỉnh (${maDkbd}) — chọn mã đối tượng KCB phù hợp`,
    });
  }

  const r = maThe && rateTrue != null ? winsoftRate({ maThe, maKcbbd: maDkbd, maKcbbdCoSo: maCs, traiTuyen: false }) : undefined;
  return {
    ok: !issues.some((i) => i.level === 'error'),
    maThe,
    maDkbd,
    issues,
    rateTrue,
    rateFalse,
    dungNoiDkbd,
    goiYDoiTuongKcb: dungNoiDkbd ? '1.1' : undefined,
    nhan: r?.nhan,
  };
}
