import express from 'express';
import { pool } from './config/db.js';
import { env } from './config/env.js';
import { xuLyLoi } from './middleware/xuLyLoi.js';
import { api } from './routes/index.js';

if (!env.jwtSecret) {
  console.error('Thiếu JWT_SECRET trong server/.env. Xem hướng dẫn trong server/.env.example');
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use('/api', api);
app.use(xuLyLoi);

// Chỉ nhận kết nối từ máy này. Muốn máy khác truy cập thì bỏ '127.0.0.1'.
app.listen(env.port, '127.0.0.1', async (err) => {
  if (err) {
    console.error(`Không mở được cổng ${env.port}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Server chạy tại http://localhost:${env.port}`);
  try {
    await pool.query('SELECT 1 FROM THAMSO LIMIT 1');
    console.log('Đã kết nối MySQL');
  } catch (e) {
    console.error(`Chưa dùng được MySQL: ${e.message || e.code}`);
    console.error('Kiểm tra MySQL đã bật, mật khẩu trong server/.env, và đã chạy "npm run db:setup".');
  }
});
