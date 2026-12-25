import { chua, pool } from '../config/db.js';

// Lượt khám trong danh sách. Khóa dòng này đến hết transaction để không ai bỏ bệnh nhân giữa lúc đang lưu phiếu.
export async function khoaLuotKham(maDSKham, conn) {
  const [rows] = await conn.execute(
    `SELECT d.MaDSKham, d.NgayKham, b.HoTen
       FROM DANHSACHKHAM d JOIN BENHNHAN b ON b.MaBenhNhan = d.MaBenhNhan
      WHERE d.MaDSKham = ? FOR UPDATE`,
    [maDSKham],
  );
  return rows[0];
}

export async function them({ MaDSKham, MaBacSi, TrieuChung, MaLoaiBenh }, conn) {
  const [kq] = await conn.execute(
    'INSERT INTO PHIEUKHAM (MaDSKham, MaBacSi, TrieuChung, MaLoaiBenh) VALUES (?, ?, ?, ?)',
    [MaDSKham, MaBacSi, TrieuChung, MaLoaiBenh],
  );
  return kq.insertId;
}

export async function themThuoc(maPhieuKham, t, conn) {
  await conn.execute(
    `INSERT INTO CT_DONTHUOC (MaPhieuKham, MaThuoc, SoLuong, MaCachDung, DonGia, NhaCungCap)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [maPhieuKham, t.MaThuoc, t.SoLuong, t.MaCachDung, t.DonGia, t.NhaCungCap],
  );
}

const CHON_PHIEU = `
  SELECT p.MaPhieuKham, p.TrieuChung, p.MaLoaiBenh, l.TenLoaiBenh, d.NgayKham, u.full_name AS TenBacSi,
         b.MaBenhNhan, b.HoTen, b.GioiTinh, b.NamSinh, b.DiaChi
    FROM PHIEUKHAM p
    JOIN DANHSACHKHAM d ON d.MaDSKham = p.MaDSKham
    JOIN BENHNHAN b ON b.MaBenhNhan = d.MaBenhNhan
    JOIN LOAIBENH l ON l.MaLoaiBenh = p.MaLoaiBenh
    JOIN USERS u ON u.id = p.MaBacSi`;

export async function timTheoMa(maPhieuKham) {
  const [rows] = await pool.execute(`${CHON_PHIEU} WHERE p.MaPhieuKham = ?`, [maPhieuKham]);
  return rows[0];
}

// Các lần khám của một bệnh nhân, mới nhất trước
export async function layTheoBenhNhan(maBenhNhan) {
  const [rows] = await pool.execute(
    `${CHON_PHIEU} WHERE b.MaBenhNhan = ? ORDER BY d.NgayKham DESC, p.MaPhieuKham DESC`,
    [maBenhNhan],
  );
  return rows;
}

// Tra cứu (BM3). Điều kiện nào để trống thì bỏ qua. Lấy dư một dòng để biết còn kết quả hay không.
export async function timKiem({ ten, tuNgay, denNgay, maLoaiBenh, dsTrieuChung }, toiDa) {
  const dieuKien = [];
  const giaTri = [];
  const them = (sql, gt) => { dieuKien.push(sql); giaTri.push(gt); };
  if (ten) them('b.HoTen LIKE ?', chua(ten));
  if (tuNgay) them('d.NgayKham >= ?', tuNgay);
  if (denNgay) them('d.NgayKham <= ?', denNgay);
  if (maLoaiBenh) them('p.MaLoaiBenh = ?', maLoaiBenh);
  for (const tc of dsTrieuChung) them('p.TrieuChung LIKE ?', chua(tc));
  const [rows] = await pool.query(
    `${CHON_PHIEU} ${dieuKien.length ? `WHERE ${dieuKien.join(' AND ')}` : ''}
     ORDER BY d.NgayKham DESC, p.MaPhieuKham DESC LIMIT ?`,
    [...giaTri, toiDa + 1],
  );
  return rows;
}

// Đơn thuốc của một hoặc nhiều phiếu khám
export async function layDonThuoc(dsMaPhieu, conn = pool) {
  if (dsMaPhieu.length === 0) return [];
  // Dùng query thay cho execute vì "IN (?)" nhận cả danh sách
  const [rows] = await conn.query(
    `SELECT c.*, t.TenThuoc, v.TenDVT, cd.TenCachDung
       FROM CT_DONTHUOC c
       JOIN THUOC t ON t.MaThuoc = c.MaThuoc
       JOIN DONVITINH v ON v.MaDVT = t.MaDVT
       JOIN CACHDUNG cd ON cd.MaCachDung = c.MaCachDung
      WHERE c.MaPhieuKham IN (?)
      ORDER BY c.MaPhieuKham, t.TenThuoc`,
    [dsMaPhieu],
  );
  return rows;
}
