import { pool } from '../config/db.js';

// Đọc một tham số quy định dạng số, ví dụ SoBenhNhanToiDa.
// khoa = true: giữ dòng này đến hết transaction, để hai người thêm cùng lúc phải xếp hàng.
export async function laySo(ten, { conn = pool, khoa = false } = {}) {
  const [rows] = await conn.execute(
    `SELECT GiaTri FROM THAMSO WHERE TenThamSo = ?${khoa ? ' FOR UPDATE' : ''}`,
    [ten],
  );
  if (!rows[0]) throw new Error(`Thiếu tham số ${ten} trong bảng THAMSO`);
  return Number(rows[0].GiaTri);
}

export async function layTatCa(conn = pool) {
  const [rows] = await conn.execute('SELECT * FROM THAMSO');
  return Object.fromEntries(rows.map((r) => [r.TenThamSo, Number(r.GiaTri)]));
}

export async function sua(ten, giaTri, conn) {
  await conn.execute('UPDATE THAMSO SET GiaTri = ? WHERE TenThamSo = ?', [String(giaTri), ten]);
}
