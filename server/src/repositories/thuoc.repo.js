import { pool } from '../config/db.js';

// Thuốc còn sử dụng. NhaCungCap: lấy theo lần kê gần nhất của thuốc đó để bác sĩ khỏi nhập lại.
export async function layDangDung() {
  const [rows] = await pool.execute(
    `SELECT t.MaThuoc, t.TenThuoc, v.TenDVT, t.SoLuongTon, t.DonGiaBan,
            COALESCE((SELECT c.NhaCungCap FROM CT_DONTHUOC c
                       WHERE c.MaThuoc = t.MaThuoc AND c.NhaCungCap <> ''
                       ORDER BY c.MaPhieuKham DESC LIMIT 1), '') AS NhaCungCap
       FROM THUOC t JOIN DONVITINH v ON v.MaDVT = t.MaDVT
      WHERE t.is_active
      ORDER BY t.TenThuoc`,
  );
  return rows;
}

// Khóa các thuốc sắp kê để hai bác sĩ lưu cùng lúc không trừ quá tồn kho.
// Luôn khóa theo thứ tự mã, tránh hai bên chờ lẫn nhau.
export async function khoaTheoMa(dsMa, conn) {
  if (dsMa.length === 0) return [];
  const [rows] = await conn.query(
    'SELECT * FROM THUOC WHERE MaThuoc IN (?) AND is_active ORDER BY MaThuoc FOR UPDATE',
    [dsMa],
  );
  return rows;
}

export async function truTon(maThuoc, soLuong, conn) {
  await conn.execute('UPDATE THUOC SET SoLuongTon = SoLuongTon - ? WHERE MaThuoc = ?', [soLuong, maThuoc]);
}

// Cả thuốc đã ngừng sử dụng, dùng cho màn danh mục thuốc
export async function layTatCa() {
  const [rows] = await pool.execute(
    `SELECT t.*, v.TenDVT FROM THUOC t JOIN DONVITINH v ON v.MaDVT = t.MaDVT
      ORDER BY t.is_active DESC, t.TenThuoc`,
  );
  return rows;
}

export async function timTheoMa(maThuoc, conn) {
  const [rows] = await conn.execute('SELECT * FROM THUOC WHERE MaThuoc = ?', [maThuoc]);
  return rows[0];
}

// So sánh không phân biệt chữ hoa/thường
export async function timTheoTen(ten, conn) {
  const [rows] = await conn.execute('SELECT * FROM THUOC WHERE TenThuoc = ? LIMIT 1', [ten]);
  return rows[0];
}

export async function demDangDung(conn = pool) {
  const [rows] = await conn.execute('SELECT COUNT(*) AS n FROM THUOC WHERE is_active');
  return rows[0].n;
}

export async function them(t, conn) {
  const [kq] = await conn.execute(
    'INSERT INTO THUOC (TenThuoc, MaDVT, DonGiaNhap, DonGiaBan) VALUES (?, ?, ?, ?)',
    [t.TenThuoc, t.MaDVT, t.DonGiaNhap, t.DonGiaBan],
  );
  return kq.insertId;
}

// Không cho sửa tồn kho ở đây: tồn chỉ đổi qua phiếu nhập và đơn thuốc
export async function sua(maThuoc, t, conn) {
  await conn.execute(
    'UPDATE THUOC SET TenThuoc = ?, MaDVT = ?, DonGiaBan = ?, is_active = ? WHERE MaThuoc = ?',
    [t.TenThuoc, t.MaDVT, t.DonGiaBan, t.is_active, maThuoc],
  );
}

// Cộng tồn kho và cập nhật đơn giá theo lần nhập mới (QĐ4)
export async function nhapThem({ MaThuoc, SoLuongNhap, DonGiaNhap, DonGiaBan }, conn) {
  await conn.execute(
    'UPDATE THUOC SET SoLuongTon = SoLuongTon + ?, DonGiaNhap = ?, DonGiaBan = ? WHERE MaThuoc = ?',
    [SoLuongNhap, DonGiaNhap, DonGiaBan, MaThuoc],
  );
}
