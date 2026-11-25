# Schema WinSoft — Định Quán (S1 / S2)

**Nguồn:** SQL Server product `iHIS_VietHuong` (cơ sở Định Quán) · chỉ đọc catalog `sys.*` · **không** SELECT bảng nghiệp vụ / BN.

**Đã lấy (2026-11-23):**

| File | Nội dung | Khoảng |
|---|---|---|
| `s1-tables-columns.csv` | S1 — bảng + cột | ~356 bảng · ~4750 cột |
| `s2-objects.csv` | S2 — danh sách SP / function | ~1021 proc · ~42 fn |
| `s2-sql-modules.sql` | S2 — định nghĩa đầy đủ (`sys.sql_modules`) | ~1063 object · ~3 MB |

**Không lưu** connection string / mật khẩu trong repo.

**Giới hạn:** đây mới là **một** DB (iHIS Định Quán). Còn thiếu DB khác (iLAB, winsoftBase, winsoft_Img) và 3 cơ sở (S0) nếu parity theo P-3.

**Tiếp theo:** map cột → FHIR (lớp 2) · đối chiếu SP quan trọng (`p_130_xml*`, thu tiền, NXT) với HIS (lớp 3/4) · S3 ảnh màn hình.
