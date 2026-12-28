import { pool } from '../config/db.js';

const CHON = `
  SELECT n.MaPhieuNhap, n.NgayNhap, MAX(c.NhaCungCap) AS NhaCungCap, COUNT(*) AS SoLoai, SUM(c.SoLuongNhap * c.DonGiaNhap) AS TongTien
    FROM PHIEUNHAP n JOIN CT_PHIEUNHAP c ON c.MaPhieuNhap = n.MaPhieuNhap`;

export async function layGanDay(soPhieu) {
  const [rows] = await pool.query(`${CHON} GROUP BY n.MaPhieuNhap ORDER BY n.MaPhieuNhap DESC LIMIT ?`, [soPhieu]);
  return rows;
}

export async function timTheoMa(maPhieuNhap) {
  const [rows] = await pool.execute(`${CHON} WHERE n.MaPhieuNhap = ? GROUP BY n.MaPhieuNhap`, [maPhieuNhap]);
  return rows[0];
}

export async function layChiTiet(maPhieuNhap) {
  const [rows] = await pool.execute(
    `SELECT c.*, t.TenThuoc, v.TenDVT
       FROM CT_PHIEUNHAP c JOIN THUOC t ON t.MaThuoc = c.MaThuoc JOIN DONVITINH v ON v.MaDVT = t.MaDVT
      WHERE c.MaPhieuNhap = ? ORDER BY t.TenThuoc`,
    [maPhieuNhap],
  );
  return rows;
}

export async function them(ngayNhap, conn) {
  const [kq] = await conn.execute('INSERT INTO PHIEUNHAP (NgayNhap) VALUES (?)', [ngayNhap]);
  return kq.insertId;
}

export async function themChiTiet(maPhieuNhap, c, conn) {
  await conn.execute(
    'INSERT INTO CT_PHIEUNHAP (MaPhieuNhap, MaThuoc, NhaCungCap, SoLuongNhap, DonGiaNhap, HanSuDung) VALUES (?, ?, ?, ?, ?, ?)',
    [maPhieuNhap, c.MaThuoc, c.NhaCungCap, c.SoLuongNhap, c.DonGiaNhap, c.HanSuDung],
  );
}
