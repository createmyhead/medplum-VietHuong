# Cầu nối dữ liệu WinSoft (legacy data bridge): dùng lại dữ liệu từng cơ sở, xây dần server mới

**Status:** `accepted` (L0 gateway + màn `/cau-hinh/winsoft-db` đã có 2026-11-23; L1+ và mục *mở* còn chốt)
**Liên quan:** `parity/README.md`, `ke-hoach-chuc-nang-winsoft.md` §8 và Phụ lục D, `migration/ihis-to-fhir/`, `decisions/tenancy-design.md`

## 1. Yêu cầu

> Kết nối được tới **server CSDL WinSoft của từng cơ sở** để **dùng luôn dữ liệu hiện có**. Hệ thống mới giống WinSoft nên dùng lại được dữ liệu. Dần dần xây **server dữ liệu mới** khi bổ sung tính năng.

Đây là mô hình **thay thế dần (strangler)**:
- Giai đoạn đầu, WinSoft vẫn là nơi lưu dữ liệu chính (system of record).
- Hệ thống mới đọc dữ liệu từ WinSoft.
- Từng phân hệ chuyển dần sang hệ thống mới. Khi phân hệ cuối cùng chuyển xong thì tắt WinSoft.

## 2. Hiện trạng kết nối (theo `DB-SCHEMA.md`)

- Mỗi cơ sở có **SQL Server riêng** (bản 2016, có `ReportServer$SQL2K16`). Mỗi server có 4 DB: `iHIS_VietHuong`, `iLAB_VietHuong`, `winsoftBase`, `winsoft_Img`.
- Đã kết nối được server Định Quán qua mạng nội bộ ảo (IP dạng `100.x`, giống Tailscale), user `db_remote`, chế độ **chỉ đọc** (`ApplicationIntent=ReadOnly`).
- **Lưu ý tải:** server HIS hiện đã có lúc chậm. Mọi truy vấn của hệ thống mới đều cộng thêm tải lên server đang phục vụ khám bệnh.

## 3. Kiến trúc đề xuất

```mermaid
flowchart LR
    subgraph S1["Cơ sở 75440 Tân Phú"]
        W1["WinSoft e.Medical"] --> D1[("SQL Server<br/>iHIS / iLAB /<br/>winsoftBase / Img")]
    end
    subgraph S2["Cơ sở 75298 Định Quán"]
        W2["WinSoft"] --> D2[("SQL Server")]
    end
    subgraph S3["Cơ sở 75461 Phú Túc"]
        W3["WinSoft"] --> D3[("SQL Server")]
    end
    subgraph S4["Cơ sở 75466 Vĩnh Cửu"]
        W4["WinSoft"] --> D4[("SQL Server")]
    end

    subgraph C["Server trung tâm (mới)"]
        GW["legacy-gateway<br/>(chỉ đọc, theo cơ sở)"]
        ST[("Staging Postgres<br/>bản sao WinSoft<br/>theo cơ sở")]
        SY[["sync worker<br/>WinSoft → FHIR/core"]]
        MP["Medplum FHIR"]
        CORE["viethuong-core"]
    end
    HIS["HIS mới (apps/his)"]

    D1 & D2 & D3 & D4 -. "VPN, user chỉ đọc" .-> GW
    GW --> ST
    ST --> SY --> MP & CORE
    HIS -->|"tra cứu trực tiếp<br/>(nhẹ, có cache)"| GW
    HIS --> MP & CORE
```

**3 thành phần mới:**

1. **`services/legacy-gateway`** (Node + driver `mssql`)
   - Mỗi cơ sở một kết nối riêng, cấu hình theo mã CSKCB. Mật khẩu đặt trong secret, không để trong repo.
   - Dùng **user chỉ đọc**. Gateway chỉ chạy `SELECT` và các SP được liệt kê sẵn là chỉ đọc (ví dụ `p_130_xml*`, các SP báo cáo).
   - Có giới hạn số kết nối, timeout ngắn và cache. Mục đích là **không làm chậm WinSoft**.
   - Cung cấp API cho HIS, xác thực bằng token Medplum. Cơ sở được lấy từ membership của người dùng, giống core.
2. **Staging (bản sao theo cơ sở):** dữ liệu WinSoft được kéo về server trung tâm, đọc tăng dần theo thời gian (mục 5). Báo cáo nặng và đối soát chạy trên staging, **không chạy trên server cơ sở**.
3. **Sync worker:** chuyển staging sang FHIR (Medplum) và viethuong-core.
   - Ghi idempotent theo `identifier`, có **mã cơ sở** trong identifier (mục 6).
   - Chạy được lại nhiều lần mà không sinh trùng.

## 4. Lộ trình chuyển dần

| Bước | WinSoft | HIS mới | Dữ liệu |
|---|---|---|---|
| **L0. Kết nối** | Làm mọi việc | Chưa dùng | Gateway kết nối 4 cơ sở; kiểm tra tải; trích schema đầy đủ (S1) |
| **L1. Đọc trực tiếp** | Làm mọi việc | **Xem** dữ liệu WinSoft: tra BN, lịch sử khám, kết quả, toa, danh mục, tồn kho (chỉ đọc) | Gateway, có cache |
| **L2. Đồng bộ một chiều** | Làm mọi việc | Có dữ liệu WinSoft trong Medplum/core (gần thời gian thực) | Staging → Sync → FHIR/core |
| **L3. Chuyển từng phân hệ** | Ngừng dần từng phân hệ | Phân hệ đã chuyển ghi vào **server mới** | Phân hệ nào chuyển thì server mới là nguồn chính của phân hệ đó |
| **L4. Tắt WinSoft** | Chỉ đọc lưu trữ | Toàn bộ | Server mới là nguồn duy nhất. Giữ bản lưu trữ CSDL WinSoft |

**Thứ tự chuyển phân hệ (L3, đề xuất):**
1. Các chức năng **mới** (WinSoft không có): chỉ có ở server mới ngay từ đầu.
2. Danh mục.
3. Tiếp đón/khám.
4. CLS.
5. Viện phí/dược.
6. BHYT/XML 130, làm **sau cùng** vì phải khớp tuyệt đối với cổng giám định.

Mỗi phân hệ chỉ chuyển sau khi đã đối soát song song đạt "giống 100%" (`parity/README.md`).

## 5. Cách kéo dữ liệu mà không đụng CSDL WinSoft

| Cách | Cần quyền gì trên CSDL WinSoft | Độ trễ | Tải lên server cơ sở | Đề xuất |
|---|---|---|---|---|
| **a. Đọc tăng dần** theo cột thời gian/ID (`PostingDate`, `CreateDate`, `RowID`…) | Chỉ đọc (đang có) | Vài phút | Thấp nếu có index | ✅ **Dùng trước**. Không sửa CSDL WinSoft |
| b. Change Tracking / CDC của SQL Server | `db_owner`: **bật tính năng trên CSDL WinSoft** (thêm bảng hệ thống) | Vài giây | Thấp | Chỉ dùng khi WinSoft/IT đồng ý |
| c. Khôi phục bản backup hằng đêm ra server staging | Có file backup | 1 ngày | Không | ✅ Dùng cho **báo cáo, đối soát, migrate lịch sử** |
| d. Truy vấn trực tiếp mỗi lần HIS cần | Chỉ đọc | Tức thì | **Cao nếu nhiều người dùng** | Chỉ dùng cho tra cứu nhẹ, có cache (L1) |

**Bảng nào không có cột thời gian/ID tăng dần** thì không đọc tăng dần được. Với các bảng này, dùng (c) hoặc đọc lại toàn bộ theo lịch. Cần **schema đầy đủ (S1)** để xác định bảng nào thuộc loại này.

**Mức cô lập khi đọc:** không dùng `NOLOCK` (đọc phải dữ liệu chưa commit) cho dữ liệu tiền hoặc BHYT. Nếu cần tránh chặn ghi của WinSoft, đọc trên bản sao (c) hoặc nhờ IT bật `READ_COMMITTED_SNAPSHOT` (*mở*, cần WinSoft đồng ý).

## 6. Định danh: phải có mã cơ sở

Mỗi cơ sở là một CSDL riêng, nên **mã BN, mã tiếp nhận, mã nhân viên có thể trùng giữa các cơ sở**. Identifier hiện tại (`https://viethuong.vn/fhir/sid/ihis-patient`) **chưa có mã cơ sở**, nên **phải sửa trước khi đồng bộ thật**:

```text
system = https://viethuong.vn/fhir/sid/ihis-{cskcb}-patient     (ví dụ ihis-75461-patient)
system = https://viethuong.vn/fhir/sid/ihis-{cskcb}-receive
system = https://viethuong.vn/fhir/sid/ihis-{cskcb}-employee
MA_LK  : value = "{cskcb}:{MA_LK}"   (MA_LK có thể trùng giữa cơ sở; TODO-VERIFY)
```

**Ghép bệnh nhân giữa các cơ sở** (dùng chung Patient theo Q3):
- Ghép theo **số CCCD** (ưu tiên), sau đó **mã thẻ BHYT / mã số BHXH**.
- Không ghép theo họ tên + ngày sinh. Trường hợp nghi trùng thì đưa vào danh sách chờ người xác nhận.
- Một Patient sẽ mang nhiều identifier `ihis-{cskcb}-patient`, mỗi cơ sở một cái.
- Phần hành chính của Patient lấy theo bản cập nhật mới nhất. Lịch sử khám của từng cơ sở vẫn gắn `meta.accounts` đúng cơ sở đó.

## 7. Ghi ngược vào CSDL WinSoft: không làm

> **Đã thay (2026-12-08):** người dùng chốt HIS mới **được ghi vào DB WinSoft qua stored procedure của WinSoft**. Trước mắt chỉ ghi bản sao trong Docker; server thật chỉ bật khi người dùng đồng ý riêng. Xem `db-winsoft-hsba.md`. Phần dưới giữ lại làm lịch sử; các rủi ro nêu ở đây được xử lý bằng cách chỉ gọi SP (không ghi thẳng bảng).

**Đề xuất: hệ thống mới không ghi vào CSDL WinSoft.**
- Ghi thẳng vào bảng sẽ bỏ qua logic trong SP/trigger và màn hình của WinSoft, dễ làm lệch dữ liệu (tiền, tồn kho, BHYT).
- Có thể vi phạm điều khoản hỗ trợ/bản quyền với WinSoft.
- Hai hệ thống cùng ghi một dữ liệu sẽ tạo xung đột.

Thay vào đó:
- Trong một phân hệ, **chỉ một hệ thống được ghi** tại một thời điểm (L3).
- Nếu bắt buộc phải đẩy dữ liệu về WinSoft (ví dụ để WinSoft xuất XML 130 khi phân hệ BHYT chưa chuyển), chỉ làm **qua SP/API do WinSoft cung cấp và có văn bản đồng ý** (*mở* W-1).

## 8. Bảo mật

- User CSDL: **riêng cho gateway**, chỉ quyền `SELECT` và `EXECUTE` trên danh sách SP chỉ đọc. Không dùng `sa` hay user của WinSoft.
- Kết nối qua VPN. Bật mã hóa kết nối SQL Server (`Encrypt=true`) nếu server hỗ trợ.
- Mật khẩu từng cơ sở lưu trong secret của server trung tâm (biến môi trường hoặc vault), **không commit**. File `cau-hinh-db.xml` trong công cụ hiện tại không đưa vào repo.
- Mọi API của gateway yêu cầu token Medplum. Nhân viên cơ sở A chỉ đọc được CSDL cơ sở A, trừ vai trò toàn chuỗi.
- Ghi log truy cập dữ liệu bệnh nhân (ai, lúc nào, cơ sở nào, BN nào).

## 9. Ảnh hưởng tới kế hoạch hiện tại

| Hạng mục | Thay đổi |
|---|---|
| KH §8 "Chuyển đổi dữ liệu" | Từ "migrate một lần + job đêm" thành **gateway + đồng bộ liên tục** theo L0–L4 |
| `migration/ihis-to-fhir` | Đổi identifier sang dạng có `{cskcb}`. Mapper dùng chung cho sync worker |
| Repo layout | Thêm `services/legacy-gateway`, `services/legacy-sync` |
| Parity lớp 2 (dữ liệu) | Kiểm chứng tự động được: số dòng/tổng tiền staging so với FHIR/core theo ngày |
| Đối soát (parity §4) | Dễ hơn, vì có sẵn dữ liệu WinSoft cùng ngày để so |
| Lộ trình | Thêm L0–L1 trước A1 (HIS mới xem được dữ liệu thật sớm) |

## 10. Câu hỏi mở

| # | Câu hỏi | Chặn |
|---|---|---|
| W-1 | Có văn bản/đồng ý của WinSoft cho việc đọc trực tiếp CSDL (và nếu cần, ghi qua SP) không? | L2+, mục 7 |
| W-2 | 4 server đều truy cập được qua VPN từ server trung tâm chưa? Có user chỉ đọc riêng cho từng server chưa? | L0 |
| W-3 | Có file backup hằng đêm của từng cơ sở để khôi phục ra staging không? | Mục 5c |
| W-4 | Server trung tâm đặt ở đâu (một cơ sở hay cloud trong nước)? Băng thông VPN giữa cơ sở và trung tâm? | L0, L2 |
| W-5 | HIS mới ở L1 cần thấy dữ liệu **tức thì** hay chấp nhận trễ vài phút? | Mục 5 a/d |
