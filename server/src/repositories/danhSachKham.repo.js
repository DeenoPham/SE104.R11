import { pool } from '../config/db.js';

// Trạng thái được suy ra từ phiếu khám và hóa đơn, không lưu thành cột riêng
export async function layTheoNgay(ngay) {
  const [rows] = await pool.execute(
    `SELECT d.MaDSKham, b.*,
            CASE WHEN p.MaPhieuKham IS NULL THEN 'cho_kham'
                 WHEN h.DaThanhToan THEN 'da_thanh_toan'
                 ELSE 'cho_thanh_toan' END AS TrangThai
       FROM DANHSACHKHAM d
       JOIN BENHNHAN b ON b.MaBenhNhan = d.MaBenhNhan
       LEFT JOIN PHIEUKHAM p ON p.MaDSKham = d.MaDSKham
       LEFT JOIN HOADON h ON h.MaPhieuKham = p.MaPhieuKham
      WHERE d.NgayKham = ?
      ORDER BY d.MaDSKham`,
    [ngay],
  );
  return rows;
}

export async function demTheoNgay(ngay, conn = pool) {
  const [rows] = await conn.execute('SELECT COUNT(*) AS n FROM DANHSACHKHAM WHERE NgayKham = ?', [ngay]);
  return rows[0].n;
}

export async function them(ngay, maBenhNhan, conn = pool) {
  const [kq] = await conn.execute(
    'INSERT INTO DANHSACHKHAM (NgayKham, MaBenhNhan) VALUES (?, ?)',
    [ngay, maBenhNhan],
  );
  return kq.insertId;
}

export async function xoa(maDSKham) {
  const [kq] = await pool.execute('DELETE FROM DANHSACHKHAM WHERE MaDSKham = ?', [maDSKham]);
  return kq.affectedRows > 0;
}
