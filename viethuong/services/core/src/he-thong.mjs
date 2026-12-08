/**
 * Tiện ích / hệ thống (đợt 4c) — /ht/*:
 *   - Nhật ký kiểm tra QR CCCD / thẻ BHYT (frmHis_KiemTra_QRCCCD, p_BHYT_Log_CheckOnline_IU)
 *   - Sao lưu CSDL HIS mới (frmBackupDatabase) — chỉ quản trị hệ thống; xuất toàn bộ bảng core dạng JSON
 *   - Gửi mail kèm file (frmEntryEmail) — hàng đợi email_outbox, gửi SMTP khi đã cấu hình SMTP_URL
 *   - Liên thông doanh thu ngày lên App (frmApp_LienThong_ThongKeDoanhThuNgay) — từ sổ thu cash_ledger
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { ApiError, by, day, makeRouter, round2 } from './route-util.mjs';
import { sendMail, smtpConfigured } from './smtp.mjs';

const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
function range(q, def = 0) {
  const to = day(q.to) || new Date().toISOString().slice(0, 10);
  const from = day(q.from) || new Date(Date.parse(to) - def * 86400000).toISOString().slice(0, 10);
  if (from > to) throw new ApiError('Từ ngày phải trước đến ngày');
  if ((Date.parse(to) - Date.parse(from)) / 86400000 > 366) throw new ApiError('Khoảng ngày tối đa 1 năm');
  return { from, to };
}
const admin = (caller) => {
  if (!caller?.isSystemWide) throw new ApiError('Chỉ quản trị hệ thống được thực hiện chức năng này', 403);
};

// ---------------- QR CCCD / BHYT ----------------
async function saveQrLog(client, cskcb, b, caller) {
  const loai = str(b.loai, 8);
  if (!['cccd', 'bhyt'].includes(loai)) throw new ApiError('Loại giấy tờ không hợp lệ');
  const so = str(b.soGiayTo, 32).toUpperCase();
  if (loai === 'cccd' && !/^\d{9}(\d{3})?$/.test(so)) throw new ApiError('Số CCCD/CMND phải có 9 hoặc 12 chữ số');
  if (loai === 'bhyt' && !/^[A-Z]{2}\d{13}$|^\d{10}$/.test(so)) throw new ApiError('Mã thẻ BHYT không đúng định dạng (15 ký tự hoặc mã BHXH 10 số)');
  const ketQua = ['hop-le', 'canh-bao', 'loi'].includes(b.ketQua) ? b.ketQua : 'hop-le';
  const { rows } = await client.query(
    `INSERT INTO qr_check_log (cskcb_code, loai, so_giay_to, ho_ten, ngay_sinh, gioi_tinh, dia_chi, ngay_cap, ket_qua, ghi_chu, patient_ref, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id, created_at`,
    [cskcb, loai, so, str(b.hoTen) || null, str(b.ngaySinh, 10) || null, str(b.gioiTinh, 8) || null, str(b.diaChi, 500) || null, str(b.ngayCap, 10) || null, ketQua, str(b.ghiChu, 1000) || null, str(b.patientRef, 80) || null, by(caller)]
  );
  const { rows: prev } = await client.query(
    `SELECT count(*)::int AS n FROM qr_check_log WHERE cskcb_code = $1 AND so_giay_to = $2 AND created_at::date = CURRENT_DATE AND id <> $3`,
    [cskcb, so, rows[0].id]
  );
  return { id: rows[0].id, lan_trong_ngay: prev[0].n + 1 };
}
async function listQrLog(db, cskcb, q) {
  const { from, to } = range(q, 0);
  const p = [cskcb, from, to];
  let w = '';
  if (q.so) {
    p.push(str(q.so, 32).toUpperCase());
    w = ` AND so_giay_to = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT * FROM qr_check_log WHERE cskcb_code = $1 AND (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2::date AND $3::date${w} ORDER BY created_at DESC LIMIT 2000`,
    p
  );
  return { from, to, rows };
}

// ---------------- Sao lưu ----------------
async function saoLuu(db, cskcb, b, caller) {
  admin(caller);
  const { rows: tabs } = await db.query(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name`
  );
  const tables = {};
  let total = 0;
  for (const { table_name: t } of tabs) {
    const { rows } = await db.query(`SELECT * FROM "${t.replace(/"/g, '')}"`);
    tables[t] = rows;
    total += rows.length;
  }
  const created = new Date();
  const fileName = `viethuong_core_${created.toISOString().slice(0, 19).replace(/[-:T]/g, '')}.json`;
  const out = { format: 'viethuong-core-backup', version: 1, created_at: created.toISOString(), tables };
  const json = JSON.stringify(out);
  const bytes = Buffer.byteLength(json);
  // Thư mục sao lưu trên máy chủ (BACKUP_DIR → CORE_BACKUP_DIR, ví dụ ổ D:). Không khai báo: chỉ tải về trình duyệt như cũ.
  let savedPath = null;
  const dir = process.env.CORE_BACKUP_DIR;
  if (dir) {
    const sub = path.join(dir, 'his-core');
    await fs.mkdir(sub, { recursive: true });
    savedPath = path.join(sub, fileName);
    await fs.writeFile(savedPath, json);
  }
  await db.query(`INSERT INTO backup_log (cskcb_code, file_name, tables, total_rows, bytes, created_by) VALUES ($1, $2, $3, $4, $5, $6)`, [
    cskcb,
    fileName,
    tabs.length,
    total,
    bytes,
    by(caller),
  ]);
  return { file_name: fileName, table_count: tabs.length, total_rows: total, bytes, saved_path: savedPath, backup: out };
}
async function saoLuuLichSu(db, _cskcb, _q, caller) {
  admin(caller);
  const { rows } = await db.query(`SELECT id::int AS id, cskcb_code, file_name, tables, total_rows::float8 AS total_rows, bytes::float8 AS bytes, created_by, created_at FROM backup_log ORDER BY created_at DESC LIMIT 200`);
  return { rows };
}

// ---------------- Email ----------------
const EMAIL_RE = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
const splitAddr = (s) =>
  String(s || '')
    .split(/[,;\s]+/)
    .map((x) => x.trim())
    .filter(Boolean);

async function deliver(pool, id) {
  const { rows } = await pool.query(`SELECT * FROM email_outbox WHERE id = $1`, [id]);
  const m = rows[0];
  if (!m) return null;
  if (!smtpConfigured()) {
    await pool.query(`UPDATE email_outbox SET error = $2 WHERE id = $1`, [id, 'Chưa cấu hình máy chủ mail (SMTP_URL) — thư nằm trong hàng đợi']);
    return { id, status: 'cho_gui', error: 'Chưa cấu hình máy chủ mail (SMTP_URL) — thư nằm trong hàng đợi' };
  }
  try {
    await sendMail({ to: splitAddr(m.to_addr), cc: splitAddr(m.cc_addr), subject: m.subject, body: m.body, fileName: m.file_name, fileB64: m.file_b64 });
    await pool.query(`UPDATE email_outbox SET status = 'da_gui', sent_at = now(), attempts = attempts + 1, error = NULL WHERE id = $1`, [id]);
    return { id, status: 'da_gui' };
  } catch (e) {
    await pool.query(`UPDATE email_outbox SET status = 'loi', attempts = attempts + 1, error = $2 WHERE id = $1`, [id, String(e.message).slice(0, 1000)]);
    return { id, status: 'loi', error: e.message };
  }
}

async function guiEmail(client, cskcb, b, caller) {
  const to = splitAddr(b.to);
  const cc = splitAddr(b.cc);
  if (!to.length) throw new ApiError('Nhập địa chỉ mail người nhận');
  const bad = [...to, ...cc].filter((x) => !EMAIL_RE.test(x));
  if (bad.length) throw new ApiError(`Địa chỉ mail không hợp lệ: ${bad.join(', ')}`);
  if (to.length + cc.length > 20) throw new ApiError('Tối đa 20 người nhận');
  const subject = str(b.subject, 300);
  if (!subject) throw new ApiError('Nhập tiêu đề mail');
  const fileB64 = b.fileBase64 ? String(b.fileBase64).replace(/^data:[^,]*,/, '') : null;
  const size = fileB64 ? Math.floor((fileB64.length * 3) / 4) : 0;
  if (size > 10 * 1024 * 1024) throw new ApiError('File đính kèm tối đa 10MB');
  if (fileB64 && !/^[A-Za-z0-9+/=\s]+$/.test(fileB64)) throw new ApiError('File đính kèm không hợp lệ');
  const { rows } = await client.query(
    `INSERT INTO email_outbox (cskcb_code, to_addr, cc_addr, subject, body, file_name, file_size, file_b64, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [cskcb, to.join(', '), cc.join(', ') || null, subject, str(b.body, 20000) || null, fileB64 ? str(b.fileName, 200) || 'file.pdf' : null, size || null, fileB64, by(caller)]
  );
  const id = rows[0].id;
  return (pool) => deliver(pool, id); // gửi sau khi COMMIT
}
async function guiLai(db, cskcb, b) {
  const { rows } = await db.query(`SELECT id, status FROM email_outbox WHERE cskcb_code = $1 AND id = $2`, [cskcb, b.id]);
  if (!rows.length) throw new ApiError('Không tìm thấy thư', 404);
  if (rows[0].status === 'da_gui') throw new ApiError('Thư đã gửi');
  return deliver(db, b.id);
}
async function listEmail(db, cskcb, q) {
  const { from, to } = range(q, 30);
  const { rows } = await db.query(
    `SELECT id, to_addr, cc_addr, subject, file_name, file_size, status, error, attempts, sent_at, created_by, created_at
       FROM email_outbox WHERE cskcb_code = $1 AND (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2::date AND $3::date ORDER BY created_at DESC LIMIT 1000`,
    [cskcb, from, to]
  );
  return { from, to, smtp: smtpConfigured(), rows };
}

// ---------------- Doanh thu ngày lên App ----------------
async function doanhThu(db, cskcb, from, to) {
  const { rows } = await db.query(
    `SELECT (posted_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS ngay, coalesce(book_type, 'thu') AS book_type, direction,
            count(*)::int AS so_phieu, count(DISTINCT encounter_id)::int AS so_luot, coalesce(sum(amount), 0)::float8 AS tien
       FROM cash_ledger
      WHERE cskcb_code = $1 AND coalesce(status, 'posted') = 'posted'
        AND (posted_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2::date AND $3::date
      GROUP BY 1, 2, 3 ORDER BY 1, 2, 3`,
    [cskcb, from, to]
  );
  const byDay = new Map();
  for (const r of rows) {
    const d = byDay.get(r.ngay) || { ngay: r.ngay, so_phieu: 0, so_luot: 0, thu: 0, chi: 0, chi_tiet: [] };
    d.so_phieu += r.so_phieu;
    d.so_luot += r.so_luot;
    if (r.direction === 'I') d.thu = round2(d.thu + r.tien);
    else d.chi = round2(d.chi + r.tien);
    d.chi_tiet.push({ loai: r.book_type, chieu: r.direction === 'I' ? 'thu' : 'chi', so_phieu: r.so_phieu, tien: r.tien });
    byDay.set(r.ngay, d);
  }
  return [...byDay.values()].map((d) => ({ ...d, con_lai: round2(d.thu - d.chi) }));
}
async function layDoanhThu(db, cskcb, q) {
  const { from, to } = range(q, 0);
  const days = await doanhThu(db, cskcb, from, to);
  const { rows: sent } = await db.query(`SELECT ngay::text AS ngay, thu::float8 AS thu, sent_at, sent_by FROM app_doanh_thu_ngay WHERE cskcb_code = $1 AND ngay BETWEEN $2 AND $3`, [cskcb, from, to]);
  const s = new Map(sent.map((r) => [r.ngay, r]));
  return {
    from,
    to,
    rows: days.map((d) => ({ ...d, da_gui: s.has(d.ngay), sent_at: s.get(d.ngay)?.sent_at || null, lech: s.has(d.ngay) && Math.abs(s.get(d.ngay).thu - d.thu) > 0.5 })),
    tong: { thu: round2(days.reduce((a, d) => a + d.thu, 0)), chi: round2(days.reduce((a, d) => a + d.chi, 0)) },
  };
}
async function guiDoanhThu(client, cskcb, b, caller) {
  const { from, to } = range(b, 0);
  const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  if (to > today) throw new ApiError('Không gửi doanh thu ngày tương lai');
  const days = await doanhThu(client, cskcb, from, to);
  for (const d of days) {
    await client.query(
      `INSERT INTO app_doanh_thu_ngay (cskcb_code, ngay, so_phieu, so_luot, thu, chi, con_lai, chi_tiet, sent_by, sent_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
       ON CONFLICT (cskcb_code, ngay) DO UPDATE SET so_phieu = EXCLUDED.so_phieu, so_luot = EXCLUDED.so_luot, thu = EXCLUDED.thu, chi = EXCLUDED.chi,
         con_lai = EXCLUDED.con_lai, chi_tiet = EXCLUDED.chi_tiet, sent_by = EXCLUDED.sent_by, sent_at = now()`,
      [cskcb, d.ngay, d.so_phieu, d.so_luot, d.thu, d.chi, d.con_lai, JSON.stringify(d.chi_tiet), by(caller)]
    );
  }
  return { so_ngay: days.length, thu: round2(days.reduce((a, d) => a + d.thu, 0)) };
}
/** Dữ liệu App di động đọc (số đã liên thông). */
async function appDoanhThu(db, cskcb, q) {
  const { from, to } = range(q, 30);
  const { rows } = await db.query(
    `SELECT ngay::text AS ngay, so_phieu, so_luot, thu::float8 AS thu, chi::float8 AS chi, con_lai::float8 AS con_lai, chi_tiet, sent_at
       FROM app_doanh_thu_ngay WHERE cskcb_code = $1 AND ngay BETWEEN $2 AND $3 ORDER BY ngay`,
    [cskcb, from, to]
  );
  return { cskcb_code: cskcb, from, to, rows };
}

export const handleHeThong = makeRouter('/ht/', {
  get: {
    '/ht/qr-log': listQrLog,
    '/ht/sao-luu/lich-su': saoLuuLichSu,
    '/ht/email': listEmail,
    '/ht/doanh-thu-ngay': layDoanhThu,
    '/ht/app/doanh-thu': appDoanhThu,
  },
  post: {
    '/ht/sao-luu': saoLuu,
    '/ht/email/gui-lai': guiLai,
  },
  tx: {
    '/ht/qr-log/save': saveQrLog,
    '/ht/email/gui': guiEmail,
    '/ht/doanh-thu-ngay/gui': guiDoanhThu,
  },
});
