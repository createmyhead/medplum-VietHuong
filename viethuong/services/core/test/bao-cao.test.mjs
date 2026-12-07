/** Kiểm thử đợt 6 — báo cáo dược trên dữ liệu HIS mới (/bc/*) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Báo cáo dược HIS mới');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
const yday = (await pool.query(`SELECT ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 1)::text AS d`)).rows[0].d;
const get = (who, path) => api(who, 'GET', path);
try {
  await api('tp', 'POST', '/dm/thuoc/import', {
    cskcbCode: TP,
    rows: [
      { code: 'A1', name: 'Amoxicillin 500mg', unit: 'Viên', atcCode: 'J01CA04', unitCost: 1000, sellPrice: 1500, bhytPrice: 1200, minQty: 50 },
      { code: 'B2', name: 'Paracetamol 500mg', unit: 'Viên', unitCost: 400, sellPrice: 600, bhytPrice: 500, minQty: 10 },
      { code: 'C3', name: 'Vitamin C', unit: 'Viên', unitCost: 0, sellPrice: 300, minQty: 5 },
    ],
  });
  await api('tp', 'POST', '/dm/kho/save', { cskcbCode: TP, kho: { code: 'le', name: 'Kho lẻ', duyetBv01: true } });
  const v = await api('tp', 'POST', '/duoc/phieu/save', {
    cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'le', supplierName: 'NCC' },
    lines: [
      { medicationCode: 'A1', medicationName: 'Amoxicillin 500mg', lotNumber: 'LA', expiryDate: '2029-01-01', qty: 100, unitCost: 1000, sellPrice: 1500 },
      { medicationCode: 'B2', medicationName: 'Paracetamol 500mg', lotNumber: 'LB', expiryDate: '2029-01-01', qty: 8, unitCost: 400, sellPrice: 600 },
    ],
  });
  const post = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: v.body.id, action: 'ghi-so' });
  t('(chuẩn bị) nhập kho lẻ A1 100, B2 8', post.status === 200, post.body);
  // Lùi phiếu nhập về hôm qua để có tồn đầu kỳ
  await pool.query(`UPDATE stock_movement SET at = at - interval '1 day' WHERE cskcb_code = $1`, [TP]);

  // Toa 1: giữ 20 A1 rồi cấp phát; toa 2: giữ 10 A1 rồi hủy; toa 3: giữ 5 A1 còn treo
  const r1 = await api('tp', 'POST', '/stock/reserve', { cskcbCode: TP, medicationCode: 'A1', qty: 20, refFhir: 'MedicationRequest/t1' });
  await api('tp', 'POST', '/stock/reserve', { cskcbCode: TP, medicationCode: 'A1', qty: 10, refFhir: 'MedicationRequest/t2' });
  await api('tp', 'POST', '/stock/reserve', { cskcbCode: TP, medicationCode: 'A1', qty: 5, refFhir: 'MedicationRequest/t3' });
  t('(chuẩn bị) giữ kho 3 toa', r1.status === 201, r1.body);

  const kd0 = await get('tp', `/bc/ton-kha-dung?cskcbCode=${TP}&kho=le`);
  const a0 = kd0.body.rows.find((r) => r.medication_code === 'A1');
  t('Tồn khả dụng: tồn 100, treo 35 (3 toa), khả dụng 65', a0?.ton === 100 && a0.treo === 35 && a0.kha_dung === 65 && a0.so_toa === 3 && a0.name === 'Amoxicillin 500mg', a0);

  // Cấp phát toa 1 (như workflow: nhả giữ rồi xuất FEFO)
  await api('tp', 'POST', '/stock/release-reserve', { cskcbCode: TP, medicationCode: 'A1', qty: 20, refFhir: 'MedicationRequest/t1' });
  const iss = await api('tp', 'POST', '/stock/issue', { cskcbCode: TP, medicationCode: 'A1', qty: 20, refFhir: 'MedicationRequest/t1' });
  const rel = await api('tp', 'POST', '/stock/release-reserve', { cskcbCode: TP, medicationCode: 'A1', qty: 10, refFhir: 'MedicationRequest/t2', reason: 'BN không lấy thuốc' });
  t('(chuẩn bị) cấp phát toa 1, hủy toa 2', iss.status === 201 && rel.status === 201, { iss: iss.body, rel: rel.body });
  const st = (await pool.query(`SELECT ref_fhir, status, release_reason FROM stock_reserve ORDER BY ref_fhir`)).rows;
  t('Giữ kho: toa cấp phát → consumed, toa hủy → released + lý do, toa chờ → held',
    st.map((r) => r.status).join() === 'consumed,released,held' && st[1].release_reason === 'BN không lấy thuốc', st);

  const kd = await get('tp', `/bc/ton-kha-dung?cskcbCode=${TP}`);
  const a1 = kd.body.rows.find((r) => r.medication_code === 'A1');
  t('Sau cấp phát: tồn 80, treo 5, khả dụng 75', a1.ton === 80 && a1.treo === 5 && a1.kha_dung === 75, a1);
  const kdTreo = await get('tp', `/bc/ton-kha-dung?cskcbCode=${TP}&chi_treo=1`);
  t('Lọc chỉ thuốc có tồn treo', kdTreo.body.rows.length === 1 && kdTreo.body.tong.treo === 5, kdTreo.body);
  const kdQ = await get('tp', `/bc/ton-kha-dung?cskcbCode=${TP}&q=para`);
  t('Tìm theo tên thuốc', kdQ.body.rows.length === 1 && kdQ.body.rows[0].medication_code === 'B2', kdQ.body.rows);

  // Tồn tối thiểu: B2 tồn 8 < 10, C3 chưa có tồn < 5, A1 75 ≥ 50
  const ttt = await get('tp', `/bc/ton-toi-thieu?cskcbCode=${TP}`);
  const codes = ttt.body.rows.map((r) => r.medication_code);
  t('Tồn tối thiểu: B2 (thiếu 2), C3 chưa có tồn (thiếu 5); A1 đủ không hiện',
    codes.join() === 'C3,B2' && ttt.body.rows.find((r) => r.medication_code === 'B2').chenh_lech === -2 && ttt.body.so_duoi === 2, ttt.body.rows);
  const tttAll = await get('tp', `/bc/ton-toi-thieu?cskcbCode=${TP}&duoi=0`);
  t('Tồn tối thiểu (xem tất cả có hạn mức)', tttAll.body.rows.length === 3, tttAll.body.rows.map((r) => [r.medication_code, r.chenh_lech]));

  // Bán lẻ B2 3 viên, hoàn 1 viên → lãi
  await api('tp', 'POST', '/stock/issue', { cskcbCode: TP, medicationCode: 'B2', qty: 3, refFhir: 'MedicationRequest/t4' });
  await pool.query(
    `INSERT INTO stock_movement (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number) VALUES ($1,'le','B2','LB',1,0,'HOAN_THUOC','H1')`,
    [TP]
  );
  const ls = await get('tp', `/bc/lai-suat?cskcbCode=${TP}&from=${today}&to=${today}`);
  const la = ls.body.rows.find((r) => r.medication_code === 'A1');
  const lb = ls.body.rows.find((r) => r.medication_code === 'B2');
  t('Lãi suất A1: 20 × (1.500 − 1.000) = 10.000', la?.qty === 20 && la.ban === 30000 && la.mua === 20000 && la.lai === 10000, la);
  t('Lãi suất B2 trừ hàng hoàn: 2 × 200 = 400', lb?.qty === 2 && lb.lai === 400, lb);
  t('Tổng lãi + theo tháng', ls.body.tong.lai === 10400 && ls.body.theo_thang.length === 1 && ls.body.theo_thang[0].lai === 10400, ls.body.tong);
  const lsOld = await get('tp', `/bc/lai-suat?cskcbCode=${TP}&from=${yday}&to=${yday}`);
  t('Lãi suất ngoài kỳ không có số liệu', lsOld.body.rows.length === 0, lsOld.body);
  const lsBad = await get('tp', `/bc/lai-suat?cskcbCode=${TP}&from=${today}&to=${yday}`);
  t('Từ ngày > đến ngày → 400', lsBad.status === 400, lsBad.body);

  // NXT tổng hợp kỳ hôm nay: đầu kỳ (nhập hôm qua) A1 100, xuất 20 → cuối 80; B2 8, xuất 3, nhập (hoàn) 1 → 6
  const nxt = await get('tp', `/bc/nxt-tong-hop?cskcbCode=${TP}&from=${today}&to=${today}&bv01=1`);
  const na = nxt.body.rows.find((r) => r.medication_code === 'A1');
  const nb = nxt.body.rows.find((r) => r.medication_code === 'B2');
  t('NXT: A1 đầu 100, xuất toa 20, cuối 80; giá BHYT 1.200', na?.dau_ky === 100 && na.xuat_toa === 20 && na.cuoi_ky === 80 && na.tt_cuoi_ky === 96000 && na.warehouse_name === 'Kho lẻ', na);
  t('NXT: B2 đầu 8, nhập khác (hoàn) 1, xuất 3, cuối 6', nb?.dau_ky === 8 && nb.nhap_khac === 1 && nb.xuat_toa === 3 && nb.cuoi_ky === 6, nb);
  const nxt2 = await get('tp', `/bc/nxt-tong-hop?cskcbCode=${TP}&from=${yday}&to=${yday}&gia=mua`);
  const na2 = nxt2.body.rows.find((r) => r.medication_code === 'A1');
  t('NXT kỳ hôm qua: nhập NCC 100, giá mua', na2?.dau_ky === 0 && na2.nhap_ncc === 100 && na2.tt_nhap === 100000 && nxt2.body.gia === 'mua', na2);
  const lock = await pool.query(`SELECT count(*)::int AS n FROM inventory_lot WHERE cskcb_code=$1 AND medication_code='A1'`, [TP]);
  t('Tồn thực tế khớp NXT (A1 lô LA 80)', lock.rows[0].n === 1 && (await pool.query(`SELECT qty_on_hand::float8 q FROM inventory_lot WHERE cskcb_code=$1 AND medication_code='A1'`, [TP])).rows[0].q === 80);

  // Toa duyệt không cấp phát
  const kcp = await get('tp', `/bc/toa-khong-cap-phat?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Toa không cấp phát (hủy): toa 2, 10 × 1.500, lý do', kcp.body.rows.length === 1 && kcp.body.rows[0].ref_fhir === 'MedicationRequest/t2' && kcp.body.tong === 15000 && kcp.body.rows[0].release_reason === 'BN không lấy thuốc', kcp.body);
  const kcpTreo = await get('tp', `/bc/toa-khong-cap-phat?cskcbCode=${TP}&from=${today}&to=${today}&loai=treo`);
  const kcpAll = await get('tp', `/bc/toa-khong-cap-phat?cskcbCode=${TP}&from=${today}&to=${today}&loai=tat-ca`);
  t('Toa còn treo (toa 3) / tất cả (2 toa)', kcpTreo.body.rows.length === 1 && kcpTreo.body.rows[0].ref_fhir === 'MedicationRequest/t3' && kcpAll.body.so_toa === 2, { treo: kcpTreo.body.rows, all: kcpAll.body.so_toa });

  // ---- Đợt 8 ----
  const ct = await get('tp', `/bc/nxt-chi-tiet?cskcbCode=${TP}&from=${today}&to=${today}`);
  const cta = ct.body.rows.find((r) => r.medication_code === 'A1');
  t('NXT chi tiết theo lô: A1 lô LA đầu 100, xuất 20, cuối 80, hạn 2029-01-01, giá trị theo giá mua', cta?.lot_number === 'LA' && cta.dau_ky === 100 && cta.xuat === 20 && cta.cuoi_ky === 80 && cta.expiry_date === '2029-01-01' && cta.tt_cuoi_ky === 80000, cta);
  await pool.query(`UPDATE inventory_lot SET expiry_date = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 10 WHERE cskcb_code = $1 AND lot_number = 'LB'`, [TP]);
  const hd = await get('tp', `/bc/han-dung?cskcbCode=${TP}&so_ngay=30`);
  const hdAll = await get('tp', `/bc/han-dung?cskcbCode=${TP}&so_ngay=3650`);
  t('Hạn dùng ≤ 30 ngày: chỉ lô LB (còn 10 ngày); 10 năm: cả 2 lô', hd.body.rows.length === 1 && hd.body.rows[0].lot_number === 'LB' && hd.body.rows[0].con_ngay === 10 && hdAll.body.rows.length === 2, { hd: hd.body.rows, all: hdAll.body.rows.length });
  const bl = await api('tp', 'POST', '/stock/issue', { cskcbCode: TP, medicationCode: 'B2', qty: 2, refFhir: 'RetailSale' });
  const xbl = await get('tp', `/bc/xuat-thuoc?cskcbCode=${TP}&from=${today}&to=${today}&loai=ban-le`);
  t('Thuốc bán lẻ: B2 2 × 600 (không lẫn toa)', bl.status === 201 && xbl.body.rows.length === 1 && xbl.body.rows[0].qty === 2 && xbl.body.tong === 1200, xbl.body);
  const xtoa = await get('tp', `/bc/xuat-thuoc?cskcbCode=${TP}&from=${today}&to=${today}&loai=toa`);
  t('Bảng kê thuốc xuất cho toa: 2 dòng (A1 t1, B2 t4) kèm ref toa', xtoa.body.rows.length === 2 && xtoa.body.rows.every((r) => r.ref_fhir.startsWith('MedicationRequest/')) && xtoa.body.tong === 20 * 1500 + 3 * 600, xtoa.body.rows);
  const xks = await get('tp', `/bc/xuat-thuoc?cskcbCode=${TP}&from=${today}&to=${today}&loai=khang-sinh`);
  t('Thuốc kháng sinh (ATC J01): chỉ A1, 20 viên, 1 toa', xks.body.rows.length === 1 && xks.body.rows[0].medication_code === 'A1' && xks.body.rows[0].qty === 20 && xks.body.rows[0].so_toa === 1, xks.body.rows);
  const hp = await api('tp', 'POST', '/duoc/phieu/save', {
    cskcbCode: TP, voucherType: 'XUAT_HAO_PHI', header: { warehouseCode: 'le', departmentCode: 'KHOA-XN', reason: 'Hao phí' },
    lines: [{ medicationCode: 'A1', qty: 4 }],
  });
  const hpPost = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: hp.body.id, action: 'ghi-so' });
  const pk = await get('tp', `/bc/phieu-kho?cskcbCode=${TP}&from=${today}&to=${today}&loai=XUAT_HAO_PHI`);
  t('Xuất hao phí khoa phòng: 1 dòng A1 4 × 1.000, gom theo khoa', hpPost.status === 200 && pk.body.rows.length === 1 && pk.body.rows[0].qty === 4 && pk.body.theo_khoa[0].department_code === 'KHOA-XN' && pk.body.tong === 4000, { hp: hpPost.body, pk: pk.body });
  const pkN = await get('tp', `/bc/phieu-kho?cskcbCode=${TP}&from=${yday}&to=${today}&loai=NHAP_NCC`);
  t('Bảng kê phiếu nhập NCC: 2 dòng, NCC', pkN.body.rows.length === 2 && pkN.body.rows[0].supplier === 'NCC', pkN.body.rows.length);

  // Giới hạn cơ sở
  const dq = await get('dq', `/bc/ton-kha-dung?cskcbCode=${DQ}`);
  const dqTp = await get('dq', `/bc/lai-suat?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Cơ sở khác: không thấy tồn Tân Phú, không đọc báo cáo Tân Phú (403)', dq.body.rows.length === 0 && dqTp.status === 403, { dq: dq.body, dqTp: dqTp.status });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
