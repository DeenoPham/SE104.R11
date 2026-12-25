// Đọc cấu hình từ file server/.env
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });

const e = process.env;
const dbHost = e.DB_HOST || 'localhost';

export const env = {
  port: Number(e.PORT) || 3000,
  jwtSecret: e.JWT_SECRET,
  db: {
    host: dbHost,
    port: Number(e.DB_PORT) || 3306,
    user: e.DB_USER || 'root',
    password: e.DB_PASSWORD || '',
    database: e.DB_NAME || 'phong_mach',
    // MySQL 8 trở lên đòi khóa công khai khi đăng nhập bằng mật khẩu. Chỉ cho tự lấy khóa
    // khi MySQL nằm ngay trên máy này; MySQL ở máy khác thì phải dùng kết nối TLS.
    allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(dbHost),
  },
};
