/** Kiểm thử đợt 4a — Dược lâm sàng (ABC/VEN/ATC, nội-ngoại, T1/T2), chốt số liệu kho, ADR — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Dược lâm sàng');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
try {
  // Danh mục: 4 thuốc, giá mua 1.000đ, VEN / ATC / nước SX khác nhau
  const imp = await api('tp', 'POST', '/dm/thuoc/import', {
    cskcbCode: TP,
    rows: [
      { code: 'D1', name: 'Amoxicillin 500mg', unitCost: 1000, atcCode: 'J01CA04', country: 'Việt Nam', unit: 'Viên' },
      { code: 'D2', name: 'Vitamin C 500mg', unitCost: 1000, atcCode: 'A11GA01', country: 'Ấn Độ', unit: 'Viên' },
      { code: 'D3', name: 'Ceftriaxone 1g', unitCost: 1000, atcCode: 'J01DD04', country: 'Ấn Độ', unit: 'Lọ' },
      { code: 'D4', name: 'Thuốc bổ X', unitCost: 1000, country: 'Pháp', unit: 'Viên' },
    ],
  });
  t('(chuẩn bị) nhập 4 thuốc', imp.body.created === 4, imp.body);
  const ven0 = await api('tp', 'POST', '/dls/ven/save', { cskcbCode: TP, items: [{ code: 'D1', ven: 'X' }] });
  t('VEN chỉ nhận V/E/N', ven0.status === 400, ven0.body);
  const ven = await api('tp', 'POST', '/dls/ven/save', { cskcbCode: TP, items: [{ code: 'D1', ven: 'V' }, { code: 'D2', ven: 'N' }, { code: 'D3', ven: 'E', isGeneric: false }, { code: 'D4', ven: 'N' }] });
  t('Phân loại VEN cho danh mục', ven.status === 200 && ven.body.updated === 4, ven.body);

  // Nhập kho lẻ rồi cấp phát: D1 70, D2 20, D3 6, D4 4 → giá trị 70k/20k/6k/4k = 100k
  const v = await api('tp', 'POST', '/duoc/phieu/save', {
    cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'le', supplierName: 'NCC' },
    lines: ['D1', 'D2', 'D3', 'D4'].map((c) => ({ medicationCode: c, medicationName: c, lotNumber: `L-${c}`, expiryDate: '2029-01-01', qty: 200, unitCost: 1000 })),
  });
  const post = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: v.body.id, action: 'ghi-so' });
  t('(chuẩn bị) ghi sổ phiếu nhập', post.status === 200, post.body);
  for (const [c, q] of [['D1', 70], ['D2', 20], ['D3', 6], ['D4', 4]]) {
    const r = await api('tp', 'POST', '/stock/issue', { cskcbCode: TP, warehouseCode: 'le', medicationCode: c, qty: q });
    if (r.status !== 201) t(`cấp phát ${c}`, false, r.body);
  }

  const abc = await api('tp', 'GET', `/dls/phan-tich?cskcbCode=${TP}&type=abc&from=${today}&to=${today}`);
  const cls = Object.fromEntries((abc.body.rows || []).map((r) => [r.code, r.abc]));
  t('ABC: tổng giá trị 100.000, hạng A/A/B/C theo % tích lũy', abc.status === 200 && abc.body.total === 100000 && cls.D1 === 'A' && cls.D2 === 'A' && cls.D3 === 'B' && cls.D4 === 'C', abc.body);
  const sA = abc.body.summary.find((s) => s.group === 'A');
  t('ABC: nhóm A chiếm 90% giá trị, 50% số khoản', sA?.value_pct === 90 && sA?.item_pct === 50, abc.body.summary);
  const vn = await api('tp', 'GET', `/dls/phan-tich?cskcbCode=${TP}&type=ven&from=${today}&to=${today}`);
  const sN = vn.body.summary.find((s) => s.group === 'N');
  t('VEN: nhóm N = 2 thuốc, 24% giá trị', sN?.items === 2 && sN?.value_pct === 24 && vn.body.unclassified === 0, vn.body.summary);
  const mt = await api('tp', 'GET', `/dls/phan-tich?cskcbCode=${TP}&type=abc-ven&from=${today}&to=${today}`);
  const g = Object.fromEntries(mt.body.summary.map((s) => [s.group, s.items]));
  t('Ma trận ABC/VEN: nhóm I = AV+AN, II = BE, III = CN', g.I === 2 && g.II === 1 && g.III === 1, mt.body.summary);
  const atc = await api('tp', 'GET', `/dls/phan-tich?cskcbCode=${TP}&type=atc&from=${today}&to=${today}`);
  const j = atc.body.summary.find((s) => s.group === 'J');
  t('ATC: nhóm J (kháng khuẩn) 76%, 2 kháng sinh J01', j?.value_pct === 76 && /Kháng khuẩn/.test(j.name) && atc.body.antibiotic_items === 2, atc.body.summary);
  const nn = await api('tp', 'GET', `/dls/phan-tich?cskcbCode=${TP}&type=noi-ngoai&from=${today}&to=${today}`);
  const nA = nn.body.summary.find((s) => s.group === 'A');
  t('Thuốc nội/ngoại: nhóm A 1 nội 1 ngoại, nội chiếm 70% giá trị toàn kỳ', nA?.noi_items === 1 && nA?.ngoai_items === 1 && nn.body.noi_value_pct === 70, nn.body);
  const nN = await api('tp', 'GET', `/dls/phan-tich?cskcbCode=${TP}&type=nhom-n&from=${today}&to=${today}`);
  t('Nhóm N theo ABC: D2 (A) + D4 (C), tổng 24.000', nN.body.rows.length === 2 && nN.body.n_total === 24000, nN.body.summary);
  const bad = await api('tp', 'GET', `/dls/phan-tich?cskcbCode=${TP}&type=abc&from=${today}&to=2020-01-01`);
  t('Kỳ phân tích sai (từ > đến) → 400', bad.status === 400, bad.body);

  // T1 = 30 ngày trước: D4 dùng nhiều (hạng A), hôm nay D4 hạng C → giảm bậc
  await pool.query(
    `INSERT INTO stock_movement (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, at)
     VALUES ($1,'le','D4','L-D4',0,50,'CAP_PHAT_TOA', now() - interval '30 days'), ($1,'le','D1','L-D1',0,10,'CAP_PHAT_TOA', now() - interval '30 days')`,
    [TP]
  );
  const t1 = (await pool.query(`SELECT ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 30)::text AS d`)).rows[0].d;
  const ss = await api('tp', 'GET', `/dls/so-sanh?cskcbCode=${TP}&t1from=${t1}&t1to=${t1}&t2from=${today}&t2to=${today}`);
  const d4 = ss.body.rows?.find((r) => r.code === 'D4');
  t('So sánh T1/T2: D4 giảm bậc A → C, tổng T1 60.000 / T2 100.000', ss.status === 200 && d4?.move === 'giam_bac' && d4.change === 'A -> C' && ss.body.total_t1 === 60000 && ss.body.total_t2 === 100000, ss.body);
  t('So sánh T1/T2: thuốc chỉ có ở T2 được đánh dấu', ss.body.rows.filter((r) => r.move === 'chi_t2').length === 2 && ss.body.transitions.find((x) => x.change === 'A -> C').items === 1, ss.body.transitions);

  // --- Chốt số liệu kho ---
  const c0 = await api('tp', 'POST', '/dls/chot/save', { cskcbCode: TP, warehouseCode: 'le', periodEnd: '2999-01-01' });
  t('Không chốt số liệu ngày tương lai', c0.status === 400, c0.body);
  const c1 = await api('tp', 'POST', '/dls/chot/save', { cskcbCode: TP, warehouseCode: 'le', periodEnd: today });
  const cg = await api('tp', 'GET', `/dls/chot/get?cskcbCode=${TP}&id=${c1.body.id}`);
  const l1 = cg.body.lines?.find((l) => l.medication_code === 'D1');
  t('Chốt số liệu: tồn cuối = nhập − xuất theo lô (D1: 200 − 70 − 10 = 120)', c1.status === 200 && Number(l1?.qty_close) === 120 && Number(l1?.qty_in) === 200, cg.body.lines);
  t('Chốt số liệu: giá trị tồn = SL × giá vốn', Number(l1?.value_close) === 120000 && c1.body.total_value === (120 + 180 + 194 + 146) * 1000, c1.body);
  const c2 = await api('tp', 'POST', '/dls/chot/save', { cskcbCode: TP, warehouseCode: 'le', periodEnd: today });
  t('Chốt lại cùng/ trước ngày đã chốt → 409', c2.status === 409, c2.body);
  const v2 = await api('tp', 'POST', '/duoc/phieu/save', {
    cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'le', supplierName: 'NCC', docDate: today },
    lines: [{ medicationCode: 'D1', lotNumber: 'L-NEW', expiryDate: '2029-01-01', qty: 5, unitCost: 1000 }],
  });
  const p2 = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: v2.body.id, action: 'ghi-so' });
  t('Ghi sổ phiếu ngày thuộc kỳ đã chốt → chặn', p2.status === 409 && /đã chốt số liệu/.test(p2.body.error), p2.body);
  const u1 = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: v.body.id, action: 'huy-ghi-so', reason: 'x' });
  t('Hủy ghi sổ phiếu trong kỳ đã chốt → chặn', u1.status === 409 && /đã chốt số liệu/.test(u1.body.error), u1.body);
  const r0 = await api('tp', 'POST', '/dls/chot/mo', { cskcbCode: TP, id: c1.body.id, reason: '' });
  t('Mở lại kỳ chốt: bắt buộc lý do', r0.status === 400, r0.body);
  const r1 = await api('tp', 'POST', '/dls/chot/mo', { cskcbCode: TP, id: c1.body.id, reason: 'Bổ sung phiếu nhập' });
  const p3 = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: v2.body.id, action: 'ghi-so' });
  t('Mở lại kỳ → ghi sổ được', r1.status === 200 && p3.status === 200, p3.body);
  const ls = await api('tp', 'GET', `/dls/chot?cskcbCode=${TP}&warehouse=le`);
  t('Lịch sử chốt lưu người mở lại + lý do', ls.body[0]?.status === 'mo' && ls.body[0]?.reopen_reason === 'Bổ sung phiếu nhập', ls.body);

  // --- ADR ---
  const a0 = await api('tp', 'POST', '/dls/adr/save', { cskcbCode: TP, report: { patientName: 'Nguyễn A', onsetDate: today, description: 'Nổi mẩn', drugs: [] } });
  t('ADR: bắt buộc thuốc nghi ngờ', a0.status === 400 && /thuốc nghi ngờ/.test(a0.body.error), a0.body);
  const a00 = await api('tp', 'POST', '/dls/adr/save', { cskcbCode: TP, report: { patientName: 'Nguyễn A', onsetDate: today, description: 'x', severity: 'nhap_vien', outcome: 'tu_vong_adr', drugs: [{ name: 'Amoxicillin' }] } });
  t('ADR: "Tử vong do ADR" phải đi với mức độ "Tử vong"', a00.status === 400, a00.body);
  const a1 = await api('tp', 'POST', '/dls/adr/save', {
    cskcbCode: TP,
    report: { patientName: 'Nguyễn A', gender: 'nu', birthDate: '1950-03-01', onsetDate: today, description: 'Nổi mẩn đỏ toàn thân', severity: 'nhap_vien', outcome: 'dang_hoi_phuc', causality: 'co_kha_nang', drugs: [{ code: 'D1', name: 'Amoxicillin 500mg', route: 'Uống' }] },
  });
  const a2 = await api('tp', 'POST', '/dls/adr/save', {
    cskcbCode: TP,
    report: { patientName: 'Trần B', gender: 'nam', age: 30, onsetDate: today, description: 'Sốc phản vệ', severity: 'de_doa', outcome: 'hoi_phuc', drugs: [{ code: 'D3', name: 'Ceftriaxone 1g', route: 'Tiêm tĩnh mạch' }, { name: 'Amoxicillin 500mg', route: 'Uống' }] },
  });
  t('ADR: tự cấp mã ADR-yyyy-0001/0002, tính tuổi từ ngày sinh', a1.status === 200 && /^ADR-\d{4}-0001$/.test(a1.body.report_code) && /0002$/.test(a2.body.report_code), [a1.body, a2.body]);
  const gui = await api('tp', 'POST', '/dls/adr/gui', { cskcbCode: TP, id: a1.body.id });
  const sua = await api('tp', 'POST', '/dls/adr/save', { cskcbCode: TP, report: { id: a1.body.id, patientName: 'Nguyễn A', onsetDate: today, description: 'sửa', drugs: [{ name: 'x' }] } });
  const xoa = await api('tp', 'POST', '/dls/adr/xoa', { cskcbCode: TP, id: a1.body.id });
  t('ADR đã gửi: không sửa, không xóa', gui.status === 200 && sua.status === 409 && xoa.status === 409, { sua: sua.body, xoa: xoa.body });
  const tk = await api('tp', 'GET', `/dls/adr/tong-ket?cskcbCode=${TP}&from=${today}&to=${today}`);
  const top = tk.body.top_drugs?.[0];
  t('Tổng kết ADR: 2 báo cáo, thuốc nghi ngờ nhiều nhất Amoxicillin (2), nhóm J', tk.body.total === 2 && /Amoxicillin/.test(top?.group) && top?.count === 2 && tk.body.by_atc.some((x) => x.group.startsWith('J') && x.count === 3), tk.body);
  t('Tổng kết ADR: theo tuổi (>60 / 18–60), giới, đường dùng', tk.body.by_age.some((x) => x.group === '> 60 tuổi') && tk.body.by_gender.length === 2 && tk.body.by_route.find((x) => x.group === 'Uống')?.count === 2, tk.body);

  // Thống kê sổ nhập hàng / xuất VTTH tủ trực
  const nh = await api('tp', 'GET', `/dls/nhap-hang?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Thống kê sổ nhập hàng: 2 phiếu nhập đã ghi sổ (4×200 + 5) × 1.000đ', nh.status === 200 && nh.body.rows.length === 5 && nh.body.total === 805000 && nh.body.by_supplier[0].supplier === 'NCC', nh.body.by_supplier);
  await api('tp', 'POST', '/dm/thuoc/import', { cskcbCode: TP, rows: [{ code: 'VT1', name: 'Bơm tiêm 5ml', kind: 'vtyt', unitCost: 2000, unit: 'Cái' }] });
  const vin = await api('tp', 'POST', '/duoc/phieu/save', { cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'TT', supplierName: 'NCC' }, lines: [{ medicationCode: 'VT1', lotNumber: 'V1', expiryDate: '2029-01-01', qty: 50, unitCost: 2000 }, { medicationCode: 'D1', lotNumber: 'T1', expiryDate: '2029-01-01', qty: 5, unitCost: 1000 }] });
  await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: vin.body.id, action: 'ghi-so' });
  const hp = await api('tp', 'POST', '/duoc/phieu/save', { cskcbCode: TP, voucherType: 'XUAT_HAO_PHI', header: { warehouseCode: 'TT', departmentCode: 'XN', reason: 'Lấy máu' }, lines: [{ medicationCode: 'VT1', qty: 12 }, { medicationCode: 'D1', qty: 1 }] });
  const hpPost = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: hp.body.id, action: 'ghi-so' });
  const vt = await api('tp', 'GET', `/dls/xuat-vtth?cskcbCode=${TP}&from=${today}&to=${today}&department=XN`);
  t('Xuất VTTH tủ trực: chỉ vật tư, theo khoa (12 × 2.000)', vt.status === 200 && vt.body.rows.length === 1 && vt.body.total === 24000, { post: hpPost.body?.error, vt: vt.body });

  const other = await api('dq', 'GET', `/dls/adr?cskcbCode=${TP}`);
  t('Cơ sở khác không xem được ADR / phân tích', other.status === 403, other.body);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
