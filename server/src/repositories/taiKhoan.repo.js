import { pool } from '../config/db.js';

const COT = 'u.id, u.username, u.full_name, u.status, u.MaNhom, n.TenNhom';

// Kèm mật khẩu băm, chỉ dùng khi đăng nhập
export async function timTheoUsername(username) {
  const [rows] = await pool.execute(
    `SELECT ${COT}, u.password FROM USERS u JOIN NHOMNGUOIDUNG n ON n.MaNhom = u.MaNhom WHERE u.username = ?`,
    [username],
  );
  return rows[0];
}

export async function timTheoId(id) {
  const [rows] = await pool.execute(
    `SELECT ${COT} FROM USERS u JOIN NHOMNGUOIDUNG n ON n.MaNhom = u.MaNhom WHERE u.id = ?`,
    [id],
  );
  return rows[0];
}

export async function layQuyen(maNhom) {
  const [rows] = await pool.execute(
    `SELECT c.TenChucNang FROM PHANQUYEN p JOIN CHUCNANG c ON c.MaChucNang = p.MaChucNang WHERE p.MaNhom = ?`,
    [maNhom],
  );
  return rows.map((r) => r.TenChucNang);
}

// ===== Quản lý tài khoản và nhóm =====
export async function layTatCa() {
  const [rows] = await pool.execute(`SELECT ${COT} FROM USERS u JOIN NHOMNGUOIDUNG n ON n.MaNhom = u.MaNhom ORDER BY u.id`);
  return rows;
}

export async function them({ username, matKhauBam, full_name, MaNhom }) {
  const [kq] = await pool.execute(
    'INSERT INTO USERS (username, password, full_name, MaNhom) VALUES (?, ?, ?, ?)',
    [username, matKhauBam, full_name, MaNhom],
  );
  return kq.insertId;
}

export async function sua(id, { full_name, MaNhom, status }) {
  await pool.execute('UPDATE USERS SET full_name = ?, MaNhom = ?, status = ? WHERE id = ?', [full_name, MaNhom, status, id]);
}

export async function doiMatKhau(id, matKhauBam) {
  await pool.execute('UPDATE USERS SET password = ? WHERE id = ?', [matKhauBam, id]);
}

export async function layNhom() {
  const [nhom] = await pool.execute('SELECT * FROM NHOMNGUOIDUNG ORDER BY MaNhom');
  const [quyen] = await pool.execute('SELECT p.MaNhom, c.TenChucNang FROM PHANQUYEN p JOIN CHUCNANG c ON c.MaChucNang = p.MaChucNang');
  return nhom.map((n) => ({ ...n, quyen: quyen.filter((q) => q.MaNhom === n.MaNhom).map((q) => q.TenChucNang) }));
}

export async function themNhom(tenNhom, conn) {
  const [kq] = await conn.execute('INSERT INTO NHOMNGUOIDUNG (TenNhom) VALUES (?)', [tenNhom]);
  return kq.insertId;
}

// Thay toàn bộ quyền của một nhóm
export async function datQuyen(maNhom, dsQuyen, conn) {
  await conn.execute('DELETE FROM PHANQUYEN WHERE MaNhom = ?', [maNhom]);
  for (const ten of dsQuyen) {
    await conn.execute('INSERT INTO PHANQUYEN (MaNhom, MaChucNang) SELECT ?, MaChucNang FROM CHUCNANG WHERE TenChucNang = ?', [maNhom, ten]);
  }
}
