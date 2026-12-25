// Kết nối MySQL dùng chung cho cả server
import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({
  ...env.db,
  charset: 'utf8mb4',
  dateStrings: true, // DATE trả về dạng '2026-12-14', tránh lệch ngày do múi giờ
  decimalNumbers: true,
});

// Mẫu cho LIKE: tìm chỗ nào có chứa từ khóa. Ký tự % và _ người dùng gõ được hiểu là chữ bình thường.
export const chua = (tuKhoa) => `%${tuKhoa.replace(/[\\%_]/g, '\\$&')}%`;

// Chạy nhiều câu lệnh như một khối: có lỗi ở giữa thì hủy hết.
// Dùng khi một thao tác phải ghi vào nhiều bảng.
export async function transaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
