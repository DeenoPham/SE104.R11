import { pool } from '../config/db.js';

// ===== Tính từ các hóa đơn đã thanh toán, theo ngày khám. tu: ngày đầu tháng, den: ngày đầu tháng sau =====
const HOA_DON_DA_THU = `
    FROM HOADON h
    JOIN PHIEUKHAM p ON p.MaPhieuKham = h.MaPhieuKham
    JOIN DANHSACHKHAM d ON d.MaDSKham = p.MaDSKham`;
const TRONG_THANG = 'WHERE h.DaThanhToan AND d.NgayKham >= ? AND d.NgayKham < ?';

export async function tinhDoanhThu(tu, den, conn = pool) {
  const [rows] = await conn.execute(
    `SELECT d.NgayKham AS Ngay, COUNT(*) AS SoBenhNhan, SUM(h.TienKham + COALESCE(t.TienThuoc, 0)) AS DoanhThu
     ${HOA_DON_DA_THU}
       LEFT JOIN (SELECT MaPhieuKham, SUM(SoLuong * DonGia) AS TienThuoc FROM CT_DONTHUOC GROUP BY MaPhieuKham) t
         ON t.MaPhieuKham = p.MaPhieuKham
     ${TRONG_THANG} GROUP BY d.NgayKham ORDER BY d.NgayKham`,
    [tu, den],
  );
  return rows;
}

export async function tinhSuDungThuoc(tu, den, conn = pool) {
  const [rows] = await conn.execute(
    `SELECT c.MaThuoc, SUM(c.SoLuong) AS SoLuong, COUNT(*) AS SoLanDung
     ${HOA_DON_DA_THU} JOIN CT_DONTHUOC c ON c.MaPhieuKham = p.MaPhieuKham
     ${TRONG_THANG} GROUP BY c.MaThuoc`,
    [tu, den],
  );
  return rows;
}

// ===== Báo cáo đã lưu =====
export async function timDoanhThu(thang, nam) {
  const [rows] = await pool.execute('SELECT * FROM BAOCAODOANHTHU WHERE Thang = ? AND Nam = ?', [thang, nam]);
  return rows[0];
}

export async function layCTDoanhThu(maBCDT) {
  const [rows] = await pool.execute('SELECT * FROM CT_BAOCAODOANHTHU WHERE MaBCDT = ? ORDER BY Ngay', [maBCDT]);
  return rows;
}

export async function laySuDungThuoc(thang, nam) {
  const [rows] = await pool.execute(
    `SELECT b.*, t.TenThuoc, v.TenDVT
       FROM BAOCAOSUDUNGTHUOC b JOIN THUOC t ON t.MaThuoc = b.MaThuoc JOIN DONVITINH v ON v.MaDVT = t.MaDVT
      WHERE b.Thang = ? AND b.Nam = ? ORDER BY b.SoLanDung DESC, b.SoLuong DESC, t.TenThuoc`,
    [thang, nam],
  );
  return rows;
}

// Tạo dòng báo cáo của tháng, có rồi thì dùng lại. Dòng này bị khóa đến hết transaction.
export async function moBaoCao(thang, nam, conn) {
  await conn.execute(
    'INSERT INTO BAOCAODOANHTHU (Thang, Nam, TongDoanhThu) VALUES (?, ?, 0) ON DUPLICATE KEY UPDATE TongDoanhThu = 0',
    [thang, nam],
  );
  const [rows] = await conn.execute('SELECT MaBCDT FROM BAOCAODOANHTHU WHERE Thang = ? AND Nam = ?', [thang, nam]);
  return rows[0].MaBCDT;
}

export async function ghiDoanhThu(maBCDT, tong, chiTiet, conn) {
  await conn.execute('UPDATE BAOCAODOANHTHU SET TongDoanhThu = ? WHERE MaBCDT = ?', [tong, maBCDT]);
  await conn.execute('DELETE FROM CT_BAOCAODOANHTHU WHERE MaBCDT = ?', [maBCDT]);
  for (const c of chiTiet) {
    await conn.execute(
      'INSERT INTO CT_BAOCAODOANHTHU (MaBCDT, Ngay, SoBenhNhan, DoanhThu, TyLe) VALUES (?, ?, ?, ?, ?)',
      [maBCDT, c.Ngay, c.SoBenhNhan, c.DoanhThu, c.TyLe],
    );
  }
}

export async function ghiSuDungThuoc(thang, nam, ds, conn) {
  await conn.execute('DELETE FROM BAOCAOSUDUNGTHUOC WHERE Thang = ? AND Nam = ?', [thang, nam]);
  for (const t of ds) {
    await conn.execute(
      'INSERT INTO BAOCAOSUDUNGTHUOC (Thang, Nam, MaThuoc, SoLuong, SoLanDung) VALUES (?, ?, ?, ?, ?)',
      [thang, nam, t.MaThuoc, t.SoLuong, t.SoLanDung],
    );
  }
}
