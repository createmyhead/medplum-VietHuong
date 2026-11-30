/**
 * Thử kết nối SQL Server WinSoft (dùng bởi scripts/config-winsoft.ps1).
 * Đọc từ biến môi trường TEST_SQL_HOST / PORT / DATABASE / USER / PASSWORD / ENCRYPT.
 * In "OK <database> <user>" hoặc "ERR <thông báo>"; exit 0/1.
 * Chỉ chạy câu SELECT — không ghi gì vào CSDL WinSoft.
 */
import sql from 'mssql';

const cfg = {
  server: process.env.TEST_SQL_HOST || '',
  port: Number(process.env.TEST_SQL_PORT || 1433),
  database: process.env.TEST_SQL_DATABASE || 'iHIS_VietHuong',
  user: process.env.TEST_SQL_USER || '',
  password: process.env.TEST_SQL_PASSWORD || '',
  options: {
    encrypt: process.env.TEST_SQL_ENCRYPT === 'true',
    trustServerCertificate: true,
    readOnlyIntent: true,
  },
  connectionTimeout: 10000,
  requestTimeout: 10000,
};

try {
  const pool = await sql.connect(cfg);
  const r = await pool.request().query('SELECT DB_NAME() AS db, SYSTEM_USER AS u');
  console.log(`OK ${r.recordset[0].db} ${r.recordset[0].u}`);
  await pool.close();
  process.exit(0);
} catch (err) {
  console.log(`ERR ${(err && err.message) || err}`);
  process.exit(1);
}
