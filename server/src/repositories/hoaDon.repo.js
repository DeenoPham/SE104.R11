import { pool } from '../config/db.js';

// Mỗi dòng là một phiếu khám kèm hóa đơn của nó. Chưa lập hóa đơn thì MaHoaDon và TienKham là null.
const CHON = `
  SELECT p.MaPhieuKham, p.DaPhatThuoc, p.TrieuChung, d.NgayKham, b.MaBenhNhan, b.HoTen, b.GioiTinh, b.NamSinh,
         l.TenLoaiBenh, bs.full_name AS TenBacSi,
         h.MaHoaDon, h.TienKham, COALESCE(h.DaThanhToan, FALSE) AS DaThanhToan, u.full_name AS TenNguoiLap
    FROM PHIEUKHAM p
    JOIN DANHSACHKHAM d ON d.MaDSKham = p.MaDSKham
    JOIN BENHNHAN b ON b.MaBenhNhan = d.MaBenhNhan
    JOIN LOAIBENH l ON l.MaLoaiBenh = p.MaLoaiBenh
    JOIN USERS bs ON bs.id = p.MaBacSi
    LEFT JOIN HOADON h ON h.MaPhieuKham = p.MaPhieuKham
    LEFT JOIN USERS u ON u.id = h.MaNguoiLap`;

export async function layTheoNgay(ngay) {
  const [rows] = await pool.execute(`${CHON} WHERE d.NgayKham = ? ORDER BY p.MaPhieuKham`, [ngay]);
  return rows;
}

export async function timTheoPhieu(maPhieuKham, conn = pool) {
  const [rows] = await conn.execute(`${CHON} WHERE p.MaPhieuKham = ?`, [maPhieuKham]);
  return rows[0];
}

// Giữ phiếu khám đến hết transaction, để hai người thu tiền cùng lúc phải xếp hàng
export async function khoaPhieu(maPhieuKham, conn) {
  await conn.execute('SELECT MaPhieuKham FROM PHIEUKHAM WHERE MaPhieuKham = ? FOR UPDATE', [maPhieuKham]);
}

export async function them({ maPhieuKham, maNguoiLap, tienKham }, conn) {
  await conn.execute(
    'INSERT INTO HOADON (MaPhieuKham, MaNguoiLap, TienKham) VALUES (?, ?, ?)',
    [maPhieuKham, maNguoiLap, tienKham],
  );
}

export async function danhDauDaThu(maPhieuKham, conn) {
  await conn.execute('UPDATE HOADON SET DaThanhToan = TRUE WHERE MaPhieuKham = ?', [maPhieuKham]);
}

export async function danhDauDaPhat(maPhieuKham, conn) {
  await conn.execute('UPDATE PHIEUKHAM SET DaPhatThuoc = TRUE WHERE MaPhieuKham = ?', [maPhieuKham]);
}
