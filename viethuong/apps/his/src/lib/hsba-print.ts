/**
 * Mẫu in màn Hồ sơ khám bệnh (WinSoft frmHis_HSBA_HoSo — cột nút in bên phải).
 * Dữ liệu: các SP HSBA WinSoft (chỉ đọc) — thông tin BN (prView_HSBA_VaoVien), bệnh án ngoại trú
 * (p_MedicalRecordOutput_*), KQ CLS, dịch vụ chỉ định, toa thuốc, thuốc tủ trực.
 * Trường theo dataset WinSoft: rptHoSoNgoaiTru_KB, rptKB_PhieuChamSoc, rptKB_PhieuTheoDoiTruyenDich, rptDauSinhTon.
 */
export type Row = Record<string, unknown>;

export type HsbaPrintCtx = {
  cskcbName: string;
  maCskcb?: string;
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


// ---------------------------------------------------------------- biểu mẫu pháp lý

const BOX = '☐';
const lines = (n: number): string => Array.from({ length: n }, () => '<div class="dot" style="display:block;min-height:20px"></div>').join('');
const fill = (v: unknown, n = 2): string => (s(v) ? `<div>${nl(v)}</div>` : lines(n));
/** Tiêu ngữ 2 cột: cơ quan chủ quản / tên cơ sở — Quốc hiệu */
function quocHieu(c: HsbaPrintCtx, right = ''): string {
  return `<table style="width:100%;font-size:11.5pt"><tr><td style="width:45%;text-align:center;vertical-align:top">${esc(c.soYTe || 'SỞ Y TẾ ĐỒNG NAI')}<br/><b>${esc(
    c.cskcbName
  )}</b><br/>-------</td><td style="text-align:center;vertical-align:top"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/><b>Độc lập - Tự do - Hạnh phúc</b><br/>---------------${
    right ? `<div style="text-align:right;margin-top:4px">${right}</div>` : ''
  }</td></tr></table>`;
}
const tenBn = (c: HsbaPrintCtx): string => `<b>${esc(s(c.patient.HOTEN).toUpperCase())}</b>`;
const tuoi = (c: HsbaPrintCtx): string => esc(c.patient.TUOI ?? '');
const namSinh = (c: HsbaPrintCtx): string => esc(s(c.patient.NAMSINH) || s(c.patient.NGAYSINH).slice(0, 4));
const cccd = (c: HsbaPrintCtx): string => esc(c.patient.CMND);
const thuocDaDung = (c: HsbaPrintCtx): string =>
  [...new Set([...(c.toa || []), ...(c.tuTruc || [])].map((r) => s(r.ItemName || r.MedicineName || r.TEN_THUOC)).filter(Boolean))].join('; ');
const hm = (gio?: string): [string, string] => {
  const m = /^(\d{1,2}):(\d{2})/.exec(s(gio));
  return m ? [m[1], m[2]] : ['…', '…'];
};
const dmyParts = (v?: string): [string, string, string] => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s(v));
  return m ? [m[3], m[2], m[1]] : ['…', '…', '…'];
};
const luc = (t?: { ngay?: string; gio?: string }): string => {
  const [h, mi] = hm(t?.gio);
  const [d, mo, y] = dmyParts(t?.ngay);
  return `${h} giờ ${mi} phút, ngày ${d} tháng ${mo} năm ${y}`;
};
const ky = (title: string, note = '(Ký, ghi rõ họ tên)', name = ''): string =>
  `<div><b>${esc(title)}</b><br/><i>${esc(note)}</i><br/><br/><br/><br/>${esc(name)}</div>`;

/** Phiếu chuyển cơ sở KBCB BHYT — Phụ lục VI Thông tư 01/2025/TT-BYT */
export function chuyenTuyenHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  const o = c.out || {};
  const [d, mo, y] = dmyParts(s(p.NGAY_KT));
  return page(
    'Phiếu chuyển cơ sở KBCB',
    `${quocHieu(c, `Số hồ sơ: ${esc(c.maHoSo || '…')}<br/>Vào sổ chuyển cơ sở KCB số: …`)}
<div>Số: ……/20……/PCCSKBCB</div>
<h1>PHIẾU CHUYỂN CƠ SỞ KHÁM BỆNH, CHỮA BỆNH BẢO HIỂM Y TẾ</h1>
<div style="text-align:center">Kính gửi: ……………………………………………………</div>
<div>Cơ sở khám bệnh, chữa bệnh: <b>${esc(c.cskcbName)}</b> trân trọng giới thiệu:</div>
<div class="row"><div>Họ và tên người bệnh: ${tenBn(c)}</div><div>Nam/Nữ: ${gioiTinhText(p)}</div><div>Năm sinh: ${namSinh(c)}</div></div>
<div>Địa chỉ: ${esc(diaChi(p))}</div>
<div class="row"><div>Dân tộc: ${esc(p.DANTOC)}</div><div>Quốc tịch: ${esc(p.QUOCTICH || 'Việt Nam')}</div><div>Nghề nghiệp: ${esc(p.NGHENGHIEP)}</div><div>Nơi làm việc: ${esc(p.NOILAMVIEC || p.CONGTY)}</div></div>
<div>Số thẻ bảo hiểm y tế: <b>${esc(p.SOTHE_BHYT)}</b></div>
<div>Thời hạn sử dụng của thẻ bảo hiểm y tế đến ngày ${d} tháng ${mo} năm ${y} &nbsp; ${BOX} Hết thời hạn &nbsp; ${BOX} Không xác định được thời hạn</div>
<div>Đã được khám bệnh, điều trị:</div>
<div>+ Tại: <b>${esc(c.cskcbName)}</b> (Cấp: ……) từ ngày ${dmy(c.vaoVien?.ngay) || '…'} đến ngày ${dmy(c.raVien?.ngay || c.vaoVien?.ngay) || '…'}</div>
<div>+ Tại: …………………… (Cấp: ……) từ ngày ……… đến ngày ………</div>
<div class="sec">Tóm tắt bệnh án</div>
<div>- Tóm tắt dấu hiệu lâm sàng:</div>${fill(o.KQ_Process_BenhLi_LamSang || o.Pathological_Process || o.KB_Totality)}
<div>- Tóm tắt kết quả xét nghiệm, cận lâm sàng chính có giá trị chẩn đoán, theo dõi điều trị:</div>${fill(o.KQ_Summary_CLS_CDoan || o.KB_Summary_CLS)}
<div>- Chẩn đoán (bệnh chính): <b>${nl(c.chanDoan) || '…'}</b></div>
<div>- Phương pháp, thủ thuật đã thực hiện (nếu có): ……… Thời gian bắt đầu: ……… Thời gian kết thúc: ………</div>
<div>- Kỹ thuật, thuốc điều trị chính đã sử dụng:</div>${fill(o.KQ_PhuongPhapDieuTri || thuocDaDung(c))}
<div>- Tình trạng người bệnh lúc chuyển cơ sở khám bệnh, chữa bệnh:</div>${fill(o.KQ_TTRaVien)}
<div><b>Lí do chuyển cơ sở khám bệnh, chữa bệnh:</b> (khoanh tròn mục 1 hoặc 2; đánh dấu vào ô tương ứng của mục 1)</div>
<div>1. Đủ điều kiện chuyển cơ sở khám bệnh, chữa bệnh:</div>
<div style="margin-left:16px">a) Phù hợp với quy định chuyển cấp chuyên môn kỹ thuật ${BOX}<br/>b) Không phù hợp với khả năng đáp ứng của cơ sở khám bệnh, chữa bệnh ${BOX}</div>
<div>2. Theo yêu cầu của người bệnh hoặc người đại diện hợp pháp của người bệnh.</div>
<div>- Hướng điều trị:</div>${fill(o.KQ_HuongDieuTriTiepTheo)}
<div>- Chuyển cơ sở khám bệnh, chữa bệnh hồi …… giờ …… phút, ngày …… tháng …… năm 20……</div>
<div>- Trường hợp chuyển cơ sở khám bệnh, chữa bệnh có giá trị trong 01 năm (có/không): ……</div>
<div>- Phương tiện vận chuyển: ……………………………………</div>
<div>- Họ tên, chức danh, trình độ chuyên môn của người hộ tống (nếu có): ……………………………………</div>
<div class="sign"><div></div><div><i>Ngày …… tháng …… năm 20……</i><br/><b>ĐẠI DIỆN CƠ SỞ KCB/BS ĐIỀU TRỊ</b><br/><i>(Ký tên, đóng dấu)</i><br/><br/><br/><br/>${esc(c.bacSi || '')}</div></div>
<div style="font-size:10pt;margin-top:8px"><i>Phiếu có giá trị sử dụng trong 10 ngày làm việc kể từ ngày ký; riêng bệnh, nhóm bệnh thuộc Phụ lục III TT 01/2025/TT-BYT có giá trị 01 năm.</i></div>`
  );
}

/** Giấy ra viện — Mẫu số 02 Phụ lục II Thông tư 25/2025/TT-BYT */
export function raVienHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  const o = c.out || {};
  return page(
    'Giấy ra viện',
    `${quocHieu(c, `MS: 01/BV-01<br/>Số hồ sơ/Số BA: ${esc(c.maHoSo || '…')}<br/>Số: ……/……`)}
<h1>GIẤY RA VIỆN</h1>
<div class="row"><div>- Họ tên người bệnh: ${tenBn(c)}</div><div>Ngày/tháng/năm sinh: ${esc(dmy(p.NGAYSINH) || namSinh(c))}</div></div>
<div class="row"><div>- Giới: ${gioiTinhText(p)}</div><div>Dân tộc: ${esc(p.DANTOC)}</div><div>Nghề nghiệp: ${esc(p.NGHENGHIEP)}</div></div>
<div>- Mã số BHXH/Thẻ BHYT số: <b>${esc(p.SOTHE_BHYT)}</b></div>
<div>- Số căn cước công dân/hộ chiếu/số định danh cá nhân: ${cccd(c) || '……………………'}</div>
<div>- Địa chỉ: ${esc(diaChi(p))}</div>
<div>- Vào viện lúc: ${luc(c.vaoVien)}</div>
<div>- Ra viện lúc: ${luc(c.raVien)}</div>
<div>- Chẩn đoán: <b>${nl(c.chanDoan) || '…'}</b></div>
<div>- Phương pháp điều trị:</div>${fill(o.KQ_PhuongPhapDieuTri || o.Drug_Process)}
<div>- Ghi chú:</div>${fill(o.KQ_HuongDieuTriTiepTheo, 2)}
<div class="sign">${ky('THỦ TRƯỞNG ĐƠN VỊ', '(Ký tên, đóng dấu)')}<div><i>Ngày …… tháng …… năm 20……</i><br/><b>TRƯỞNG KHOA</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/><br/>${esc(c.bacSi || '')}</div></div>`
  );
}

/** Biên bản hội chẩn (mẫu hồ sơ bệnh án QĐ 4069/2001/QĐ-BYT) */
export function hoiChanHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  const o = c.out || {};
  return page(
    'Biên bản hội chẩn',
    `${quocHieu(c, `Số vào viện/Mã BN: ${esc(p.MABN)}`)}
<h1>BIÊN BẢN HỘI CHẨN</h1>
<div class="row"><div>Họ tên người bệnh: ${tenBn(c)}</div><div>Tuổi: ${tuoi(c)}</div><div>Nam/Nữ: ${gioiTinhText(p)}</div></div>
<div>Địa chỉ: ${esc(diaChi(p))}</div>
<div>Đã điều trị từ ngày ${dmy(c.vaoVien?.ngay) || '……'} đến ngày ……… &nbsp; Tại: ${esc(c.cskcbName)}</div>
<div>Chẩn đoán: <b>${nl(c.chanDoan) || '…'}</b></div>
<div>Hội chẩn lúc: …… giờ …… phút, ngày …… tháng …… năm 20……</div>
<div>Chủ tọa: …………………………………… &nbsp; Thư ký: ……………………………………</div>
<div>Thành viên tham gia:</div>${lines(3)}
<div class="sec">Tóm tắt quá trình diễn biến bệnh, quá trình điều trị và chăm sóc người bệnh</div>${fill(o.KQ_Process_BenhLi_LamSang || o.Pathological_Process, 6)}
<div class="sec">Kết luận (sau khi đã khám lại và thảo luận)</div>${lines(5)}
<div class="sec">Hướng điều trị tiếp</div>${lines(4)}
<div class="sign">${ky('THƯ KÝ')}${ky('CHỦ TỌA')}</div>`
  );
}

/** Biên bản kiểm điểm tử vong (mẫu hồ sơ bệnh án QĐ 4069/2001/QĐ-BYT) */
export function tuVongHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  const o = c.out || {};
  return page(
    'Biên bản kiểm điểm tử vong',
    `${quocHieu(c, `Số vào viện/Mã BN: ${esc(p.MABN)}`)}
<h1>BIÊN BẢN KIỂM ĐIỂM TỬ VONG</h1>
<div class="row"><div>Họ tên người bệnh: ${tenBn(c)}</div><div>Tuổi: ${tuoi(c)}</div><div>Nam/Nữ: ${gioiTinhText(p)}</div></div>
<div>Địa chỉ: ${esc(diaChi(p))}</div>
<div>Vào viện lúc: ${luc(c.vaoVien)}</div>
<div>Tử vong lúc: …… giờ …… phút, ngày …… tháng …… năm 20……</div>
<div>Kiểm điểm tử vong lúc: …… giờ …… phút, ngày …… tháng …… năm 20……</div>
<div>Chủ tọa: …………………………………… &nbsp; Thư ký: ……………………………………</div>
<div>Thành viên tham gia:</div>${lines(3)}
<div class="sec">Tóm tắt quá trình diễn biến bệnh, quá trình điều trị, chăm sóc người bệnh</div>${fill(o.KQ_Process_BenhLi_LamSang || o.Pathological_Process, 6)}
<div class="sec">Kết luận</div>
<div>1. Chẩn đoán trước khi tử vong: ${nl(c.chanDoan) || '……………………………………'}</div>
<div>2. Nguyên nhân chính gây tử vong:</div>${lines(2)}
<div>3. Kiểm điểm quá trình chẩn đoán, điều trị, chăm sóc:</div>${lines(4)}
<div>4. Rút kinh nghiệm:</div>${lines(3)}
<div class="sign">${ky('THƯ KÝ')}${ky('CHỦ TỌA')}</div>`
  );
}

/** Thẻ theo dõi dị ứng — Phụ lục VII Thông tư 51/2017/TT-BYT (khổ nhỏ, 2 mặt) */
export function diUngHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  const known = s(p.DIUNG || p.Allergy || p.TIENSU_DIUNG);
  const g = gioiTinhText(p);
  const rows = known
    ? known
        .split(/[;\n]+/)
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => `<tr><td>${esc(x)}</td><td class="c"></td><td class="c"></td><td></td></tr>`)
        .join('')
    : '';
  const blank = Array.from({ length: Math.max(0, 5 - (known ? known.split(/[;\n]+/).filter((x) => x.trim()).length : 0)) }, () => '<tr class="blank"><td></td><td></td><td></td><td></td></tr>').join('');
  const card = 'border:1.5px solid #000;width:130mm;padding:6px 8px;margin:0 auto 10mm';
  return page(
    'Thẻ dị ứng',
    `<div style="${card}">
<div style="display:flex;justify-content:space-between;font-size:10.5pt"><div>${esc(c.soYTe || 'SỞ Y TẾ ĐỒNG NAI')}<br/><b>${esc(c.cskcbName)}</b></div><div>Khoa/Trung tâm: ……………</div></div>
<h1 style="font-size:14pt">THẺ DỊ ỨNG</h1>
<div class="row"><div>Họ tên: ${tenBn(c)}</div><div>${g === 'Nam' ? '☒' : BOX} Nam &nbsp; ${g === 'Nữ' ? '☒' : BOX} Nữ</div><div>Tuổi: ${tuoi(c)}</div></div>
<div>Số CMND/thẻ căn cước/số định danh công dân: ${cccd(c) || '……………………'}</div>
<table class="g"><tr><th>Dị nguyên/thuốc</th><th style="width:55px">Nghi ngờ</th><th style="width:60px">Chắc chắn</th><th>Biểu hiện lâm sàng</th></tr>${rows}${blank}</table>
<div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11pt"><div>Bác sĩ xác nhận chẩn đoán ký: <br/><br/>Họ và tên: ………………………<br/>ĐT: ………………</div><div>Ngày cấp thẻ: ……/……/20……</div></div>
</div>
<div style="${card}"><b>Mặt sau — lưu ý cho người bệnh</b><ul style="margin:4px 0 0 18px;font-size:11pt"><li>Luôn mang thẻ này theo người.</li><li>Đưa thẻ cho bác sĩ, dược sĩ, nhân viên y tế mỗi lần khám bệnh, chữa bệnh hoặc mua thuốc.</li><li>Không dùng lại các thuốc, dị nguyên đã ghi trong thẻ.</li></ul><div style="font-size:9.5pt;margin-top:4px"><i>Đối chiếu nội dung mặt sau với Phụ lục VII TT 51/2017/TT-BYT trước khi dùng chính thức.</i></div></div>`
  );
}

/** Phiếu khám và chỉ định PHCN — Mẫu phiếu số 2, QĐ 3730/QĐ-BYT (2021) */
export function phcnKhamHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  const o = c.out || {};
  return page(
    'Phiếu khám và chỉ định PHCN',
    `${header(c, 'MS: …… · Số vào viện: ……')}
<h1>PHIẾU KHÁM VÀ CHỈ ĐỊNH PHỤC HỒI CHỨC NĂNG</h1>
<div class="row"><div>Họ tên người bệnh: ${tenBn(c)}</div><div>Tuổi: ${tuoi(c)}</div><div>Nam/Nữ: ${gioiTinhText(p)}</div></div>
<div class="row"><div>Khoa: ……………</div><div>Buồng: ……</div><div>Giường: ……</div></div>
<div class="sec">1. Khám chuyên khoa PHCN</div>${fill([o.KB_Totality, o.KB_Parts].map(s).filter(Boolean).join('\n'), 8)}
<div class="sec">2. Chẩn đoán</div>${fill(c.chanDoan, 2)}
<div class="sec">3. Chỉ định phương pháp/danh mục kỹ thuật PHCN</div>${
      (c.orders || []).length
        ? `<table class="g"><tr><th>STT</th><th>Kỹ thuật</th><th>SL</th></tr>${(c.orders || [])
            .map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.ServiceName)}</td><td class="c">${esc(r.Quantity ?? 1)}</td></tr>`)
            .join('')}</table>`
        : lines(6)
    }
<div class="sign"><div></div><div><i>Ngày …… tháng …… năm 20……</i><br/><b>BÁC SỸ</b><br/><i>(Ký và ghi rõ họ tên)</i><br/><br/><br/><br/>${esc(c.bacSi || '')}</div></div>`
  );
}

/** Phiếu lượng giá hoạt động chức năng và sự tham gia — Mẫu phiếu số 1, QĐ 3730/QĐ-BYT (2021) */
export function luongGiaHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  return page(
    'Phiếu lượng giá hoạt động chức năng',
    `${header(c, 'MS: …… · Số vào viện: ……')}
<h1>PHIẾU LƯỢNG GIÁ HOẠT ĐỘNG CHỨC NĂNG VÀ SỰ THAM GIA</h1>
<div class="row"><div>Họ tên người bệnh: ${tenBn(c)}</div><div>Tuổi: ${tuoi(c)}</div><div>Nam/Nữ: ${gioiTinhText(p)}</div></div>
<div class="row"><div>Khoa: ……………</div><div>Buồng: ……</div><div>Giường: ……</div></div>
<div>Chẩn đoán: ${nl(c.chanDoan) || '…'}</div>
<div class="sec">1. Hoạt động chức năng</div>
<div><b>1.1. Vận động và di chuyển</b></div>${lines(3)}
<div><b>1.2. Chức năng sinh hoạt hàng ngày</b></div>${lines(3)}
<div><b>1.3. Nhận thức, giao tiếp</b></div>${lines(2)}
<div><b>1.4. Các chức năng khác</b></div>${lines(2)}
<div class="sec">2. Sự tham gia các hoạt động trong gia đình và xã hội</div>${lines(3)}
<div class="sec">3. Yếu tố môi trường</div>${lines(2)}
<div class="sec">4. Yếu tố cá nhân</div>${lines(2)}
<div class="sign"><div></div><div><i>Ngày …… tháng …… năm 20……</i><br/><b>NGƯỜI THỰC HIỆN</b><br/><i>(Ký và ghi rõ họ tên)</i></div></div>`
  );
}

/** Giấy cam đoan (mẫu nội bộ phòng khám — thay bằng mẫu riêng nếu có) */
export function camDoanHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  return page(
    'Giấy cam đoan',
    `${quocHieu(c)}
<h1>GIẤY CAM ĐOAN</h1>
<div class="sub">Chấp nhận khám bệnh, chữa bệnh, thực hiện thủ thuật / dịch vụ kỹ thuật</div>
<div>Tôi tên là: ……………………………………… Tuổi: …… CCCD: ………………………</div>
<div>Là: ${BOX} người bệnh &nbsp; ${BOX} người đại diện hợp pháp của người bệnh (quan hệ: ……………)</div>
<div class="row"><div>Họ tên người bệnh: ${tenBn(c)}</div><div>Tuổi: ${tuoi(c)}</div><div>Giới: ${gioiTinhText(p)}</div></div>
<div>Địa chỉ: ${esc(diaChi(p))}</div>
<div>Chẩn đoán: ${nl(c.chanDoan) || '…'}</div>
<div>Sau khi được bác sĩ giải thích rõ về tình trạng bệnh, phương pháp, thủ thuật/dịch vụ dự kiến thực hiện là: ………………………………………………, lợi ích, nguy cơ, tai biến có thể xảy ra và chi phí (phần BHYT chi trả và phần người bệnh tự chi trả),</div>
<div>Tôi tự nguyện: ${BOX} đồng ý &nbsp; ${BOX} không đồng ý thực hiện và cam đoan chấp hành nội quy, hướng dẫn của phòng khám.</div>
<div class="sign">${ky('BÁC SĨ GIẢI THÍCH', '(Ký, ghi rõ họ tên)', c.bacSi || '')}<div><i>…, ${today()}</i><br/><b>NGƯỜI CAM ĐOAN</b><br/><i>(Ký, ghi rõ họ tên)</i></div></div>`
  );
}

/** Nút in: nhãn trên form WinSoft → loại mẫu (undefined = chưa có mẫu chuẩn). */
export type HsbaPrintKind =
  | { t: 'hoso' }
  | { t: 'phieukham' }
  | { t: 'tomtat' }
  | { t: 'chidinh'; vltl?: boolean }
  | { t: 'congkhai'; k: 'dvkt' | 'thuoc' | 'ca-hai' | 'pttt' }
  | { t: 'theodoi'; k: 'cham-soc' | 'sinh-ton' | 'chuc-nang-song' | 'truyen-dich' }
  | { t: 'bv01' }
  | { t: 'thongtuyen' }
  | { t: 'phaply'; k: 'chuyen-tuyen' | 'ra-vien' | 'hoi-chan' | 'tu-vong' | 'di-ung' | 'phcn-kham' | 'luong-gia' | 'cam-doan' };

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
  'In - Giấy Chuyển tuyến': { t: 'phaply', k: 'chuyen-tuyen' },
  'In - Giấy xin ra viện': { t: 'phaply', k: 'ra-vien' },
  'BB Hội Chẩn': { t: 'phaply', k: 'hoi-chan' },
  'BB Tử Vong': { t: 'phaply', k: 'tu-vong' },
  'Dị ứng thuốc': { t: 'phaply', k: 'di-ung' },
  'In - Phiếu Khám và CĐ PHCN': { t: 'phaply', k: 'phcn-kham' },
  'In - Phiếu lượng giá hoạt động chức năng': { t: 'phaply', k: 'luong-gia' },
  'In - Giấy cam đoan': { t: 'phaply', k: 'cam-doan' },
  'HS Thông Tuyến': { t: 'thongtuyen' },
};

/**
 * HS Thông Tuyến — hồ sơ KCB BHYT của người bệnh đăng ký KCB ban đầu nơi khác (thông tuyến huyện / tỉnh theo Luật BHYT sửa đổi 2024):
 * hành chính + thẻ, xác định tuyến (mã ĐKBĐ so với cơ sở), chẩn đoán, DVKT / thuốc đã dùng, ký xác nhận.
 * WinSoft không có mẫu .repx đi kèm nên dựng theo nội dung hồ sơ thanh toán thông tuyến (QĐ 130 bảng 1).
 */
export function hoSoThongTuyenHtml(c: HsbaPrintCtx): string {
  const p = c.patient;
  const bhyt = Number(p.MA_DOITUONG) === 1 || !!s(p.SOTHE_BHYT);
  const dk = s(p.MADK_KCBBD);
  const tuyen = !bhyt ? 'Không có thẻ BHYT — không áp dụng thông tuyến' : dk && c.maCskcb && dk === c.maCskcb ? 'Đúng tuyến (đăng ký KCB ban đầu tại cơ sở)' : dk && c.maCskcb && dk.slice(0, 2) === c.maCskcb.slice(0, 2) ? 'Thông tuyến nội tỉnh (ĐKBĐ cơ sở khác cùng tỉnh)' : 'Thông tuyến ngoại tỉnh / chưa xác định mã ĐKBĐ';
  return page(
    'Hồ sơ thông tuyến',
    `${header(c, 'Hồ sơ KCB BHYT thông tuyến')}<h1>HỒ SƠ KHÁM BỆNH, CHỮA BỆNH BHYT THÔNG TUYẾN</h1>
<div class="sec">I. Hành chính</div>${hanhChinh(c)}
<div class="sec">II. Thông tin thẻ và tuyến</div>
<div>Số thẻ BHYT: <b>${esc(p.SOTHE_BHYT) || '…'}</b> &nbsp; Giá trị: ${esc(dmy(p.NGAY_BD))} – ${esc(dmy(p.NGAY_KT))}</div>
<div>Nơi đăng ký KCB ban đầu: <b>${esc(dk) || '…'}</b> ${esc(p.TEN_KCBBD)}</div>
<div>Cơ sở KCB: <b>${esc(c.cskcbName)}</b>${c.maCskcb ? ` (mã ${esc(c.maCskcb)})` : ''}</div>
<div>Xác định tuyến: <b>${esc(tuyen)}</b></div>
<div>Thời gian KCB: từ ${esc(c.vaoVien?.gio)} ${esc(dmy(c.vaoVien?.ngay))} đến ${esc(c.raVien?.gio)} ${esc(dmy(c.raVien?.ngay || c.vaoVien?.ngay))}</div>
<div class="sec">III. Chẩn đoán</div><div>${nl(c.chanDoan) || '…'}</div>
<div class="sec">IV. Dịch vụ kỹ thuật đã thực hiện</div>${(c.orders || []).length ? ordersTable(c.orders || []) : '<div>Không có</div>'}
<div class="sec">V. Thuốc, vật tư y tế đã sử dụng</div>${(c.toa || []).length ? toaTable(c.toa || []) : '<div>Không có</div>'}
${sign('Người bệnh / người nhà', 'Bác sĩ điều trị', c.bacSi)}`
  );
}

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
    case 'thongtuyen':
      return hoSoThongTuyenHtml(c);
    case 'phaply':
      return {
        'chuyen-tuyen': chuyenTuyenHtml,
        'ra-vien': raVienHtml,
        'hoi-chan': hoiChanHtml,
        'tu-vong': tuVongHtml,
        'di-ung': diUngHtml,
        'phcn-kham': phcnKhamHtml,
        'luong-gia': luongGiaHtml,
        'cam-doan': camDoanHtml,
      }[kind.k](c);
    default:
      return undefined;
  }
}
