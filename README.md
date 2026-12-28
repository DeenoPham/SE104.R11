# Phòng mạch UIT

Web quản lý phòng mạch tư: React (giao diện), Express (server), MySQL (dữ liệu).

## Cài lần đầu

Chỉ cần cài hai phần mềm, các thư viện còn lại `npm install` tự tải về:

| Cần cài | Bản | Ghi chú |
|---|---|---|
| [Node.js](https://nodejs.org) | LTS | kèm sẵn `npm` |
| [MySQL Community Server](https://dev.mysql.com/downloads/mysql/) | 8.4 hoặc 26.10 | nhớ mật khẩu của tài khoản `root` |
| [MySQL Workbench](https://dev.mysql.com/downloads/workbench/) | mới nhất | không bắt buộc, để xem và sửa bảng bằng giao diện |

1. Chưa có file `server/.env` thì chép từ `server/.env.example`, rồi tạo `JWT_SECRET` theo hướng dẫn trong file.
2. Mở `server/.env`, điền mật khẩu MySQL vào `DB_PASSWORD`.
3. Mở terminal ở thư mục này, chạy lần lượt:

```
npm install
npm run db:setup
npm run dev
```

4. Mở http://localhost:5173. Tên đăng nhập và mật khẩu mẫu ở đầu file `server/scripts/setup-db.js`.

Những lần sau chỉ cần `npm run dev`. Dừng bằng `Ctrl + C`.

`npm run db:setup` chạy lại không mất dữ liệu. Database tạo từ bản cũ sẽ được sửa cột cho giống `schema.sql` (thêm Nhà cung cấp, Hạn sử dụng vào phiếu nhập; bỏ Nhà cung cấp khỏi đơn thuốc). Đổi `schema.sql` và muốn làm lại từ đầu thì xóa database `phong_mach` trong MySQL Workbench (mất hết dữ liệu) rồi chạy lại lệnh này.

## Muốn sửa gì thì mở file nào

| Muốn sửa | File |
|---|---|
| Màu, cỡ chữ | đầu file `client/src/styles.css` |
| Menu, ô ở trang chủ | `client/src/lib/quyen.js` |
| Màn đăng nhập, trang chủ | `client/src/pages/` |
| Màn tiếp nhận | `client/src/pages/tiep-nhan/` |
| Màn khám bệnh, kê đơn | `client/src/pages/kham-benh/` |
| Màn hóa đơn, phát thuốc | `client/src/pages/hoa-don/` |
| Màn tra cứu bệnh nhân | `client/src/pages/tra-cuu/` |
| Màn thuốc | `client/src/pages/thuoc/` |
| Màn nhập kho | `client/src/pages/nhap-kho/` |
| Màn báo cáo tháng | `client/src/pages/bao-cao/` |
| Màn quy định, danh mục | `client/src/pages/cau-hinh/` |
| Màn tài khoản, phân quyền | `client/src/pages/tai-khoan/` |
| Khung trang in (tên, địa chỉ phòng mạch) | `client/src/components/TrangIn.jsx` |
| Ô nhập, hộp thoại, thông báo dùng chung | `client/src/components/ui.jsx` |
| Địa chỉ API và quyền cần có | `server/src/routes/index.js` |
| Quy định nghiệp vụ, kiểm tra dữ liệu | `server/src/services/` |
| Câu lệnh SQL | `server/src/repositories/` |
| Bảng dữ liệu | `database/schema.sql` |

Server chia lớp theo mục 3.1 của đồ án: `routes` nhận yêu cầu → `services` kiểm tra quy định → `repositories` đọc, ghi MySQL.

## Thêm một màn mới

Ví dụ màn Nhà cung cấp:

1. `database/schema.sql`: thêm bảng nếu cần.
2. `server/src/repositories/nhaCungCap.repo.js`: các hàm chứa câu SQL.
3. `server/src/services/nhaCungCap.service.js`: kiểm tra quy định rồi gọi repository.
4. `server/src/routes/index.js`: thêm địa chỉ API kèm quyền.
5. `client/src/lib/api.js`: thêm hàm gọi địa chỉ đó.
6. `client/src/pages/nha-cung-cap/`: tạo trang mới, thêm `Route` trong `App.jsx`.
7. `client/src/lib/quyen.js`: thêm vào `CHUC_NANG` và `MENU`.

Nếu màn cần quyền mới thì thêm tên quyền vào cả `server/src/config/quyen.js` và `client/src/lib/quyen.js`, và thêm một dòng cùng tên vào bảng `CHUCNANG` trong MySQL Workbench. Sau đó vào Cấu hình → Tài khoản & phân quyền để giao quyền cho từng nhóm; riêng nhóm quản trị viên thì thêm dòng vào bảng `PHANQUYEN`.

## Các màn đã có

| Màn | Biểu mẫu, quy định |
|---|---|
| Đăng nhập, đổi mật khẩu, trang chủ | |
| Tiếp nhận và danh sách khám | BM1, QĐ1 |
| Khám bệnh, kê đơn | BM2, QĐ2 |
| Tra cứu bệnh nhân, hồ sơ khám | BM3 |
| Hóa đơn, phát thuốc | BM4, QĐ4 |
| Báo cáo doanh thu, sử dụng thuốc | BM5.1, BM5.2 |
| Nhập kho | BM7, QĐ7 |
| Tra cứu, thêm, sửa thuốc | BM8, QĐ2, QĐ4, QĐ8 |
| Quy định, danh mục | QĐ1, QĐ2, QĐ4, QĐ7, QĐ8 |
| Tài khoản, nhóm, phân quyền | |

Các phần có trong mô tả đồ án nhưng chưa có bảng hoặc cột ở mục 4.4 nên chưa làm: dịch vụ, số điện thoại bệnh nhân (BM6, QĐ6), người lập phiếu nhập, ghi nhận bệnh nhân không lấy thuốc (QĐ4).
