# Lưu DB và file sao lưu trên ổ khác (khi ổ C đầy)

Có hai việc tách biệt:

| Cái gì | Ở đâu | Cách chuyển sang ổ D |
|---|---|---|
| Dữ liệu DB (Postgres Medplum, Postgres core, SQL Server bản sao WinSoft) | Volume Docker, nằm trong ổ đĩa ảo của Docker Desktop | Đổi **Disk image location** của Docker Desktop (mục 1) |
| File sao lưu: `.bak` WinSoft, bản Sao lưu HIS, bản xuất `db-export` | Thư mục `BACKUP_DIR` | Khai báo `BACKUP_DIR` trong `viethuong\.env` (mục 2) |

Không gắn thư mục dữ liệu Postgres thẳng vào ổ Windows (bind mount): chậm và dễ lỗi quyền / fsync. Cứ để volume Docker, chỉ chuyển cả ổ đĩa ảo của Docker sang D.

## 1. Chuyển ổ đĩa ảo Docker sang D: (làm tay, một lần)

1. Thoát hết các cửa sổ dev (`dev-all`), rồi chạy `docker compose down` trong `viethuong`. Không dùng `-v`, để giữ dữ liệu.
2. Docker Desktop › **Settings** › **Resources** › **Advanced** › **Disk image location** › **Browse** › chọn ví dụ `D:\DockerDesktop` › **Apply & restart**.
   Docker tự chuyển file ổ đĩa ảo (`docker_data.vhdx`) sang D, kèm toàn bộ image, volume và dữ liệu DB. Việc chuyển có thể mất vài phút đến vài chục phút. Không tắt máy giữa chừng.
3. Kiểm tra: `docker volume ls` vẫn thấy các volume cũ, và ổ C trống thêm.

## 2. Khai báo BACKUP_DIR

Trong `viethuong\.env` (mẫu: `.env.example`):

```
BACKUP_DIR=D:/vh-backup
```

Dùng dấu `/`. Không khai báo thì dùng `viethuong\.backups`. Sau khi khai báo, chạy lại:

```
.\docker-up.cmd        # chạy cả hệ thống trong Docker (không cần cài Node/npm)
.\dev-all.cmd          # hoặc chế độ dev (cần Node.js)
```

Thư mục này được gắn vào:

| Container | Đường dẫn trong container | Dùng cho |
|---|---|---|
| `winsoft-<cơ sở>` (SQL Server dev) và bản sao tạo bởi màn Sync | `/var/opt/mssql/backup` | khôi phục `.bak` WinSoft |
| `postgres`, `viethuong-core-db` | `/backup` | `pg_dump` / `pg_restore` thủ công |
| `core` | `/backup/his-core` | **Hệ thống › Sao lưu dữ liệu** ghi thêm một bản JSON ở đây, ngoài bản tải về trình duyệt |

`db-export.cmd` ghi bản xuất vào `BACKUP_DIR\dbdumps`, thay cho `viethuong\.dbdumps`.

Bản sao WinSoft tạo từ màn **Kết nối DB WinSoft › Sync** chỉ được gắn thư mục khi tạo container mới. Bản sao có sẵn từ trước thì xóa rồi tạo lại.

## 3. Khôi phục file .bak WinSoft (thay cho sync qua VPN)

1. Chép file `.bak` vào `BACKUP_DIR`, ví dụ `D:\vh-backup\PhuTuc_20261207.bak`.
2. Chạy:

```
.\restore-winsoft.cmd -Site 75461                          # lấy file .bak mới nhất trong BACKUP_DIR
.\restore-winsoft.cmd -Site 75461 -File D:\vh-backup\PhuTuc_20261207.bak
```

Mã cơ sở: 75440 Tân Phú · 75298 Định Quán · 75461 Phú Túc · 75466 Vĩnh Cửu.

Script làm các bước sau:
- Bật SQL Server dev `winsoft-<cơ sở>`.
- Chạy `RESTORE … WITH MOVE, REPLACE`. Việc này ghi đè CSDL cùng tên **trong bản sao dev**.
- Ghi `WINSOFT_DEV_SITES`, `COMPOSE_PROFILES` và `LEGACY_USE_DEV_COPY=1` vào `.env`.
- Khởi động lại `legacy-gateway` để đọc bản sao. Thêm `-NoSwitch` nếu không muốn chuyển.

Script chỉ ghi vào SQL Server dev trong Docker, không bao giờ chạm CSDL WinSoft thật. Dữ liệu bệnh nhân thật chỉ dùng trên máy dev nội bộ.
