/**
 * Mẫu in màn Hồ sơ khám bệnh (WinSoft frmHis_HSBA_HoSo — cột nút in bên phải).
 * Dữ liệu: các SP HSBA WinSoft (chỉ đọc) — thông tin BN (prView_HSBA_VaoVien), bệnh án ngoại trú
 * (p_MedicalRecordOutput_*), KQ CLS, dịch vụ chỉ định, toa thuốc, thuốc tủ trực.
 * Trường theo dataset WinSoft: rptHoSoNgoaiTru_KB, rptKB_PhieuChamSoc, rptKB_PhieuTheoDoiTruyenDich, rptDauSinhTon.
 */
export type Row = Record<string, unknown>;

export type HsbaPrintCtx = {
  cskcbName: string;
  soYTe?: string;
  patient: Row;
  /** Bệnh án ngoại trú theo chuyên khoa (MedicalRecordOutput_*) */
  out?: Row;
  /** MedicalRecord (chẩn đoán) */
  chanDoan?: string;
  vaoVien?: { ngay?: string; gio?: string };
  raVien?: { ngay?: string; gio?: string };
  maHoSo?: string;
  cls?: Row[];
  orders?: Row[];
  toa?: Row[];
  tuTruc?: Row[];
  bacSi?: string;
};

const s = (v: unknown): string => (v == null ? '' : String(v)).trim();
const esc = (v: unknown): string => s(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const nl = (v: unknown): string => esc(v).replace(/\r?\n/g, '<br/>');
const dmy = (v: unknown): string => {
  const t = s(v);
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : t;
};
const dmyHm = (v: unknown): string => {
  const t = s(v);
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(t);
  return m ? `${m[4]}:${m[5]} ${m[3]}/${m[2]}/${m[1]}` : dmy(t);
};
const dayKey = (v: unknown): string => dmy(s(v).slice(0, 10));
const today = (): string => {
  const d = new Date();
  return `ngày ${String(d.getDate()).padStart(2, '0')} tháng ${String(d.getMonth() + 1).padStart(2, '0')} năm ${d.getFullYear()}`;
};

export function gioiTinhText(p: Row): string {
  const v = Number(p.GIOITINH);
  return v === 0 ? 'Nữ' : v === 1 ? 'Nam' : 'Khác';
}

export function diaChi(p: Row): string {
  return [s(p.DIACHI).replace(/,+$/, ''), s(p.TENXA), s(p.TENHUYEN), s(p.TENTINH)].filter(Boolean).join(', ');
}

const CSS = `
@page { size: A4; margin: 12mm 12mm 12mm 15mm; }
body { font-family: 'Times New Roman', serif; font-size: 12.5pt; line-height: 1.35; }
.hd { display: flex; justify-content: space-between; font-size: 11pt; }
h1 { text-align: center; font-size: 15pt; margin: 10px 0 2px; }
.sub { text-align: center; font-style: italic; margin-bottom: 8px; }
.sec { font-weight: bold; margin-top: 8px; text-transform: uppercase; font-size: 12pt; }
.row { display: flex; gap: 18px; flex-wrap: wrap; }
.dot { border-bottom: 1px dotted #000; min-width: 60px; display: inline-block; }
table.g { border-collapse: collapse; width: 100%; font-size: 11pt; margin-top: 4px; }
table.g th, table.g td { border: 1px solid #000; padding: 2px 4px; vertical-align: top; }
table.g th { background: #f0f0f0; }
td.n { text-align: right; } td.c { text-align: center; }
.sign { display: flex; justify-content: space-between; margin-top: 16px; text-align: center; }
.sign > div { min-width: 200px; }
.blank td { height: 26px; }
`;

function page(title: string, body: string, opts: { landscape?: boolean; sub?: string } = {}): string {
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}${
    opts.landscape ? '@page { size: A4 landscape; }' : ''
  }</style></head><body>${body}<script>window.onload = () => setTimeout(() => window.print(), 300);</script></body></html>`;
}

function header(c: HsbaPrintCtx, ms?: string): string {
  return `<div class="hd"><div>${esc(c.soYTe || 'SỞ Y TẾ ĐỒNG NAI')}<br/><b>${esc(c.cskcbName)}</b></div><div style="text-align:right">${
    ms ? `${esc(ms)}<br/>` : ''
  }Mã BN: <b>${esc(c.patient.MABN)}</b>${c.maHoSo ? `<br/>Số hồ sơ: ${esc(c.maHoSo)}` : ''}</div></div>`;
}

function hanhChinh(c: HsbaPrintCtx, full = true): string {
  const p = c.patient;
  const bhyt = Number(p.MA_DOITUONG) === 1;
  return `<div class="row"><div>Họ và tên: <b>${esc(s(p.HOTEN).toUpperCase())}</b></div><div>Giới: ${gioiTinhText(p)}</div><div>Ngày sinh: ${esc(dmy(p.NGAYSINH))}</div></div>
<div>Địa chỉ: ${esc(diaChi(p))}</div>
${full ? `<div class="row"><div>Nghề nghiệp: ${esc(p.NGHENGHIEP)}</div><div>Dân tộc: ${esc(p.DANTOC)}</div><div>Điện thoại: ${esc(p.SO_DIENTHOAI)}</div></div>` : ''}
<div class="row"><div>Đối tượng: ${esc(p.TEN_DOITUONG)}</div>${
    bhyt
      ? `<div>Thẻ BHYT: <b>${esc(p.SOTHE_BHYT)}</b> (${esc(dmy(p.NGAY_BD))} – ${esc(dmy(p.NGAY_KT))})</div><div>Nơi ĐKBĐ: ${esc(p.MADK_KCBBD)} ${esc(p.TEN_KCBBD)}</div>`
      : ''
  }</div>`;
}

function sign(left: string, right = 'Bác sĩ điều trị', name?: string): string {
  return `<div class="sign"><div><b>${esc(left)}</b><br/><i>(Ký, ghi rõ họ tên)</i></div><div><i>…, ${today()}</i><br/><b>${esc(right)}</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/><br/>${esc(name || '')}</div></div>`;
}

const field = (label: string, v: unknown): string => `<div><b>${esc(label)}:</b> ${s(v) ? nl(v) : '<span class="dot">&nbsp;</span>'}</div>`;

// ---------------------------------------------------------------- mẫu có dữ liệu

/** In - Hồ sơ ngoại trú (rptHoSoNgoaiTru_KB) */
export function hoSoNgoaiTruHtml(c: HsbaPrintCtx): string {
  const o = c.out || {};
  return page(
    'Bệnh án ngoại trú',
    `${header(c)}<h1>BỆNH ÁN NGOẠI TRÚ</h1>
<div class="sec">I. Hành chính</div>${hanhChinh(c)}
<div>Đến khám lúc: ${esc(c.vaoVien?.gio)} ngày ${esc(dmy(c.vaoVien?.ngay))}</div>
<div class="sec">II. Lý do vào viện</div><div>${nl(o.ReasonIn || c.patient.LYDO_VV) || '&nbsp;'}</div>
<div class="sec">III. Hỏi bệnh</div>
${field('1. Quá trình bệnh lý', o.Pathological_Process)}
${field('2. Tiền sử bản thân', o.Anamnesis_Personal)}${field('Tiền sử gia đình', o.Anamnesis_Family)}
<div class="sec">IV. Khám bệnh</div>
${field('1. Toàn thân', o.KB_Totality)}${field('2. Các bộ phận', o.KB_Parts)}
${field('3. Tóm tắt kết quả cận lâm sàng', o.KB_Summary_CLS)}
${field('4. Chẩn đoán ban đầu', o.DiagnosisIntroduce)}
${field('5. Đã xử lý (thuốc, chăm sóc...)', o.Drug_Process)}
${field('6. Chẩn đoán khi ra viện', c.chanDoan)}
<div class="sec">V. Tổng kết bệnh án</div>
${field('1. Quá trình bệnh lý và diễn biến lâm sàng', o.KQ_Process_BenhLi_LamSang)}
${field('2. Tóm tắt kết quả CLS có giá trị chẩn đoán', o.KQ_Summary_CLS_CDoan)}
${field('3. Phương pháp điều trị', o.KQ_PhuongPhapDieuTri)}
${field('4. Tình trạng người bệnh ra viện', o.KQ_TTRaVien)}
${field('5. Hướng điều trị và các chế độ tiếp theo', o.KQ_HuongDieuTriTiepTheo)}
<div>Ra viện lúc: ${esc(c.raVien?.gio)} ngày ${esc(dmy(c.raVien?.ngay))}</div>
${sign('Người giao hồ sơ', 'Bác sĩ điều trị', c.bacSi)}`
  );
}

function ordersTable(rows: Row[]): string {
  if (!rows.length) return '<div><i>Không có</i></div>';
  return `<table class="g"><tr><th>STT</th><th>Dịch vụ</th><th>SL</th><th>Phòng thực hiện</th><th>Ngày chỉ định</th></tr>${rows
    .map(
      (r, i) =>
        `<tr><td class="c">${i + 1}</td><td>${esc(r.ServiceName)}</td><td class="c">${esc(r.Quantity)}</td><td>${esc(r.DepartmentNameTH)}</td><td>${esc(dmyHm(r.CreateDateCD))}</td></tr>`
    )
    .join('')}</table>`;
}

function toaTable(rows: Row[]): string {
  if (!rows.length) return '<div><i>Không có</i></div>';
  return `<table class="g"><tr><th>STT</th><th>Tên thuốc - hàm lượng</th><th>ĐVT</th><th>SL</th><th>Cách dùng</th></tr>${rows
    .map(
      (r, i) =>
        `<tr><td class="c">${i + 1}</td><td>${esc(r.ItemName)}</td><td>${esc(r.UnitOfMeasureName)}</td><td class="c">${esc(r.Quantity)}</td><td>${esc(
          [s(r.UsageName), s(r.S_Tr_Ch_T), s(r.Cach_Dung || r.Instruction)].filter(Boolean).join(' · ')
        )}</td></tr>`
    )
    .join('')}</table>`;
}

/** In - Phiếu khám bệnh */
export function phieuKhamHtml(c: HsbaPrintCtx): string {
  const o = c.out || {};
  return page(
    'Phiếu khám bệnh',
    `${header(c)}<h1>PHIẾU KHÁM BỆNH</h1><div class="sub">Ngày khám: ${esc(dmy(c.vaoVien?.ngay))} ${esc(c.vaoVien?.gio)}</div>
${hanhChinh(c, false)}
${field('Lý do khám', o.ReasonIn || c.patient.LYDO_VV)}
${field('Bệnh sử', o.Pathological_Process)}
${field('Khám toàn thân', o.KB_Totality)}${field('Khám bộ phận', o.KB_Parts)}
${field('Chẩn đoán', c.chanDoan)}
<div class="sec">Chỉ định cận lâm sàng</div>${ordersTable(c.orders || [])}
<div class="sec">Thuốc</div>${toaTable(c.toa || [])}
${field('Hướng xử trí / lời dặn', o.KQ_HuongDieuTriTiepTheo)}
${sign('', 'Bác sĩ khám bệnh', c.bacSi)}`
  );
}

/** In - Tóm tắt HSBA KCB (rptKB_HoSoTomTat_HSBA) */
export function tomTatHtml(c: HsbaPrintCtx): string {
  const o = c.out || {};
  const kq = (c.cls || []).slice(0, 40);
  return page(
    'Tóm tắt hồ sơ bệnh án',
    `${header(c)}<h1>TÓM TẮT HỒ SƠ BỆNH ÁN</h1>
${hanhChinh(c)}
<div>Vào viện: ${esc(c.vaoVien?.gio)} ${esc(dmy(c.vaoVien?.ngay))} · Ra viện: ${esc(c.raVien?.gio)} ${esc(dmy(c.raVien?.ngay))}</div>
${field('Chẩn đoán', c.chanDoan)}
${field('Quá trình bệnh lý và diễn biến lâm sàng', o.KQ_Process_BenhLi_LamSang || o.Pathological_Process)}
<div class="sec">Dịch vụ cận lâm sàng đã thực hiện</div>${
      kq.length
        ? `<table class="g"><tr><th>STT</th><th>Dịch vụ</th><th>Nhóm</th><th>Ngày thực hiện</th></tr>${kq
            .map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.ServiceName)}</td><td>${esc(r.ServiceMenuName)}</td><td>${esc(dmyHm(r.PostingDateTH))}</td></tr>`)
            .join('')}</table>`
        : '<div><i>Không có</i></div>'
    }
${field('Tóm tắt kết quả CLS có giá trị chẩn đoán', o.KQ_Summary_CLS_CDoan || o.KB_Summary_CLS)}
${field('Phương pháp điều trị', o.KQ_PhuongPhapDieuTri || o.Drug_Process)}
<div class="sec">Thuốc đã dùng</div>${toaTable([...(c.toa || []), ...(c.tuTruc || [])])}
${field('Tình trạng người bệnh ra viện', o.KQ_TTRaVien)}
${field('Hướng điều trị tiếp theo', o.KQ_HuongDieuTriTiepTheo)}
${sign('', 'Bác sĩ điều trị', c.bacSi)}`
  );
}

/** In - Chỉ định / Chỉ định trước VLTL - YHCT */
export function chiDinhHtml(c: HsbaPrintCtx, vltl = false): string {
  const re = /VLTL|PHCN|YHCT|châm|cứu|xoa bóp|bấm huyệt|kéo giãn|điện xung|hồng ngoại|siêu âm điều trị|sóng ngắn|tập|parafin/i;
  const rows = (c.orders || []).filter((r) => !vltl || re.test(`${s(r.ServiceName)} ${s(r.DepartmentNameTH)}`));
  return page(
    vltl ? 'Chỉ định VLTL - YHCT' : 'Phiếu chỉ định',
    `${header(c)}<h1>${vltl ? 'PHIẾU CHỈ ĐỊNH VẬT LÝ TRỊ LIỆU - Y HỌC CỔ TRUYỀN' : 'PHIẾU CHỈ ĐỊNH DỊCH VỤ KỸ THUẬT'}</h1>
${hanhChinh(c, false)}${field('Chẩn đoán', c.chanDoan)}
${ordersTable(rows)}
${sign('', 'Bác sĩ chỉ định', c.bacSi)}`
  );
}

/** Bảng công khai: dòng = dịch vụ / thuốc, cột = ngày, ô = số lượng (như phiếu công khai WinSoft). */
function congKhaiTable(rows: { name: string; unit: string; day: string; qty: number }[]): string {
  const days = [...new Set(rows.map((r) => r.day))].sort((a, b) => a.split('/').reverse().join('').localeCompare(b.split('/').reverse().join('')));
  const items = new Map<string, { name: string; unit: string; q: Record<string, number> }>();
  for (const r of rows) {
    const k = `${r.name}|${r.unit}`;
    const it = items.get(k) || { name: r.name, unit: r.unit, q: {} };
    it.q[r.day] = (it.q[r.day] || 0) + r.qty;
    items.set(k, it);
  }
  if (!items.size) return '<div><i>Không có</i></div>';
  return `<table class="g"><tr><th>STT</th><th>Tên</th><th>ĐVT</th>${days.map((d) => `<th>${esc(d)}</th>`).join('')}<th>Tổng</th></tr>${[...items.values()]
    .map(
      (it, i) =>
        `<tr><td class="c">${i + 1}</td><td>${esc(it.name)}</td><td>${esc(it.unit)}</td>${days
          .map((d) => `<td class="c">${it.q[d] ? it.q[d] : ''}</td>`)
          .join('')}<td class="c"><b>${Object.values(it.q).reduce((a, b) => a + b, 0)}</b></td></tr>`
    )
    .join('')}<tr><td></td><td colspan="${days.length + 3}">Xác nhận của người bệnh / người nhà: …………</td></tr></table>`;
}

const dvktRows = (c: HsbaPrintCtx, filter?: RegExp) =>
  (c.orders || [])
    .filter((r) => !filter || filter.test(`${s(r.ServiceName)} ${s(r.ServiceMenuName)}`))
    .map((r) => ({ name: s(r.ServiceName), unit: s(r.UnitOfMeasureName) || 'Lần', day: dayKey(r.CreateDateCD || r.DateIn), qty: Number(r.Quantity) || 1 }));
const thuocRows = (c: HsbaPrintCtx) => [
  ...(c.toa || []).map((r) => ({ name: s(r.ItemName), unit: s(r.UnitOfMeasureName), day: dayKey(r.PostingDate), qty: Number(r.Quantity) || 0 })),
  ...(c.tuTruc || []).map((r) => ({ name: s(r.ItemName), unit: s(r.UnitOfMeasureName), day: dayKey(r.DateApproved), qty: Number(r.Quantity) || 0 })),
];

/** Phiếu công khai: 'dvkt' | 'thuoc' | 'ca-hai' | 'pttt' */
export function congKhaiHtml(c: HsbaPrintCtx, kind: 'dvkt' | 'thuoc' | 'ca-hai' | 'pttt'): string {
  const title =
    kind === 'dvkt'
      ? 'PHIẾU CÔNG KHAI SỬ DỤNG DỊCH VỤ KỸ THUẬT'
      : kind === 'thuoc'
        ? 'PHIẾU CÔNG KHAI SỬ DỤNG THUỐC'
        : kind === 'pttt'
          ? 'PHIẾU CÔNG KHAI PHẪU THUẬT - THỦ THUẬT'
          : 'PHIẾU CÔNG KHAI DỊCH VỤ KỸ THUẬT VÀ THUỐC';
  const pttt = /phẫu thuật|thủ thuật|PTTT|\bPT\b|\bTT\b|tiểu phẫu|khâu|cắt|nắn|bó bột|chích|rạch/i;
  const body =
    kind === 'thuoc'
      ? congKhaiTable(thuocRows(c))
      : kind === 'pttt'
        ? congKhaiTable(dvktRows(c, pttt))
        : kind === 'dvkt'
          ? congKhaiTable(dvktRows(c))
          : `<div class="sec">A. Dịch vụ kỹ thuật</div>${congKhaiTable(dvktRows(c))}<div class="sec">B. Thuốc - vật tư</div>${congKhaiTable(thuocRows(c))}`;
  return page(title, `${header(c)}<h1>${title}</h1>${hanhChinh(c, false)}${field('Chẩn đoán', c.chanDoan)}${body}${sign('Người bệnh / người nhà', 'Điều dưỡng / Bác sĩ')}`, { landscape: true });
}

// ---------------------------------------------------------------- phiếu theo dõi (điền tay)

function blankTable(cols: string[], rows = 18): string {
  return `<table class="g blank"><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${Array.from({ length: rows }, () => `<tr>${cols.map(() => '<td></td>').join('')}</tr>`).join('')}</table>`;
}

/** Phiếu theo dõi điền tay: chăm sóc · sinh tồn · chức năng sống · truyền dịch */
export function phieuTheoDoiHtml(c: HsbaPrintCtx, kind: 'cham-soc' | 'sinh-ton' | 'chuc-nang-song' | 'truyen-dich'): string {
  const def = {
    'cham-soc': { t: 'PHIẾU CHĂM SÓC', cols: ['Ngày giờ', 'Theo dõi diễn biến', 'Thực hiện y lệnh / chăm sóc', 'Ký tên'], land: false },
    'sinh-ton': { t: 'PHIẾU THEO DÕI CHỈ SỐ SINH TỒN', cols: ['Ngày giờ', 'Mạch (l/p)', 'Nhiệt độ (°C)', 'Huyết áp (mmHg)', 'Nhịp thở (l/p)', 'SpO2 (%)', 'Cân nặng (kg)', 'Ghi chú', 'Ký tên'], land: true },
    'chuc-nang-song': { t: 'PHIẾU THEO DÕI CHỨC NĂNG SỐNG', cols: ['Ngày giờ', 'Mạch', 'Nhiệt độ', 'Huyết áp', 'Nhịp thở', 'SpO2', 'Tri giác', 'Nước tiểu', 'Ký tên'], land: true },
    'truyen-dich': {
      t: 'PHIẾU THEO DÕI TRUYỀN DỊCH',
      cols: ['Ngày', 'Tên dịch truyền / hàm lượng', 'Số lượng', 'Lô / nơi SX', 'Tốc độ (giọt/phút)', 'Bắt đầu', 'Kết thúc', 'BS chỉ định', 'ĐD thực hiện'],
      land: true,
    },
  }[kind];
  return page(def.t, `${header(c)}<h1>${def.t}</h1>${hanhChinh(c, false)}${field('Chẩn đoán', c.chanDoan)}${blankTable(def.cols)}`, { landscape: def.land });
}

/** Nút in: nhãn trên form WinSoft → loại mẫu (undefined = chưa có mẫu chuẩn). */
export type HsbaPrintKind =
  | { t: 'hoso' }
  | { t: 'phieukham' }
  | { t: 'tomtat' }
  | { t: 'chidinh'; vltl?: boolean }
  | { t: 'congkhai'; k: 'dvkt' | 'thuoc' | 'ca-hai' | 'pttt' }
  | { t: 'theodoi'; k: 'cham-soc' | 'sinh-ton' | 'chuc-nang-song' | 'truyen-dich' }
  | { t: 'bv01' };

export const HSBA_PRINT_MAP: Record<string, HsbaPrintKind | undefined> = {
  'In - Hồ sơ ngoại trú': { t: 'hoso' },
  'In - Phiếu khám bệnh': { t: 'phieukham' },
  'In - Phiếu chăm sóc': { t: 'theodoi', k: 'cham-soc' },
  'In - Phiếu công khai sử dụng DVKT': { t: 'congkhai', k: 'dvkt' },
  'In - Phiếu công khai sử dụng thuốc': { t: 'congkhai', k: 'thuoc' },
  'In - Phiếu công khai DVKT và Thuốc': { t: 'congkhai', k: 'ca-hai' },
  'In - Phiếu công khai PTTT': { t: 'congkhai', k: 'pttt' },
  'In - Theo dõi dõi chỉ số sinh tồn': { t: 'theodoi', k: 'sinh-ton' },
  'In - Phiếu theo dõi chức năng sống': { t: 'theodoi', k: 'chuc-nang-song' },
  'In - Phiếu theo dõi truyền dịch': { t: 'theodoi', k: 'truyen-dich' },
  'BK - Chi phí KCB': { t: 'bv01' },
  'In - Chỉ định': { t: 'chidinh' },
  'In - Chỉ Định Trước VLTL - YHCT': { t: 'chidinh', vltl: true },
  'In - Tóm tắt HSBA KCB': { t: 'tomtat' },
};

export function renderHsbaPrint(kind: HsbaPrintKind, c: HsbaPrintCtx): string | undefined {
  switch (kind.t) {
    case 'hoso':
      return hoSoNgoaiTruHtml(c);
    case 'phieukham':
      return phieuKhamHtml(c);
    case 'tomtat':
      return tomTatHtml(c);
    case 'chidinh':
      return chiDinhHtml(c, kind.vltl);
    case 'congkhai':
      return congKhaiHtml(c, kind.k);
    case 'theodoi':
      return phieuTheoDoiHtml(c, kind.k);
    default:
      return undefined;
  }
}
