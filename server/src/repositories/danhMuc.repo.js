import { pool } from '../config/db.js';

export async function layLoaiBenh(conn = pool) {
  const [rows] = await conn.execute('SELECT * FROM LOAIBENH ORDER BY TenLoaiBenh');
  return rows;
}

export async function layCachDung(conn = pool) {
  const [rows] = await conn.execute('SELECT * FROM CACHDUNG ORDER BY MaCachDung');
  return rows;
}

export async function layDonViTinh(conn = pool) {
  const [rows] = await conn.execute('SELECT * FROM DONVITINH ORDER BY MaDVT');
  return rows;
}

// ===== Thêm, sửa, xóa: ba danh mục có cấu trúc giống nhau nên dùng chung =====
// dm lấy từ DANH_MUC trong quyDinh.service.js, không bao giờ lấy từ người dùng gửi lên.

export async function layKemSoLanDung(dm) {
  const [rows] = await pool.execute(
    `SELECT m.${dm.khoa} AS Ma, m.${dm.ten} AS Ten,
            (SELECT COUNT(*) FROM ${dm.bangDung} d WHERE d.${dm.khoa} = m.${dm.khoa}) AS SoLanDung
       FROM ${dm.bang} m ORDER BY m.${dm.khoa}`,
  );
  return rows;
}

export async function dem(dm, conn) {
  const [rows] = await conn.execute(`SELECT COUNT(*) AS n FROM ${dm.bang}`);
  return rows[0].n;
}

export async function them(dm, ten, conn) {
  const [kq] = await conn.execute(`INSERT INTO ${dm.bang} (${dm.ten}) VALUES (?)`, [ten]);
  return kq.insertId;
}

export async function sua(dm, ma, ten) {
  const [kq] = await pool.execute(`UPDATE ${dm.bang} SET ${dm.ten} = ? WHERE ${dm.khoa} = ?`, [ten, ma]);
  return kq.affectedRows > 0;
}

export async function xoa(dm, ma) {
  const [kq] = await pool.execute(`DELETE FROM ${dm.bang} WHERE ${dm.khoa} = ?`, [ma]);
  return kq.affectedRows > 0;
}
