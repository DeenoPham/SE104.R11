import { chua, pool } from '../config/db.js';

// Tìm theo tên, kèm số lần khám và cho biết đã có trong danh sách của ngày đó chưa
export async function timTheoTen(tuKhoa, ngay) {
  const [rows] = await pool.execute(
    `SELECT b.*,
            (SELECT COUNT(*) FROM DANHSACHKHAM d JOIN PHIEUKHAM p ON p.MaDSKham = d.MaDSKham
              WHERE d.MaBenhNhan = b.MaBenhNhan) AS SoLanKham,
            EXISTS (SELECT 1 FROM DANHSACHKHAM d
              WHERE d.MaBenhNhan = b.MaBenhNhan AND d.NgayKham = ?) AS DaCoTrongNgay
       FROM BENHNHAN b
      WHERE b.HoTen LIKE ?
      ORDER BY b.HoTen, b.MaBenhNhan
      LIMIT 8`,
    [ngay, chua(tuKhoa)],
  );
  return rows.map((r) => ({ ...r, DaCoTrongNgay: Boolean(r.DaCoTrongNgay) }));
}

export async function timTheoMa(ma, conn = pool) {
  const [rows] = await conn.execute('SELECT * FROM BENHNHAN WHERE MaBenhNhan = ?', [ma]);
  return rows[0];
}

export async function them(bn, conn = pool) {
  const [kq] = await conn.execute(
    'INSERT INTO BENHNHAN (HoTen, GioiTinh, NamSinh, DiaChi) VALUES (?, ?, ?, ?)',
    [bn.HoTen, bn.GioiTinh, bn.NamSinh, bn.DiaChi],
  );
  return kq.insertId;
}

export async function sua(ma, bn) {
  await pool.execute(
    'UPDATE BENHNHAN SET HoTen = ?, GioiTinh = ?, NamSinh = ?, DiaChi = ? WHERE MaBenhNhan = ?',
    [bn.HoTen, bn.GioiTinh, bn.NamSinh, bn.DiaChi, ma],
  );
}
