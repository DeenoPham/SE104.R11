import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { LoiNghiepVu } from '../loi.js';
import * as taiKhoanRepo from '../repositories/taiKhoan.repo.js';

// Bắt buộc đăng nhập. Đọc lại tài khoản từ database ở mỗi yêu cầu,
// nên khóa tài khoản hoặc đổi quyền có hiệu lực ngay.
export async function dangNhap(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  let id;
  try {
    id = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }).id;
  } catch {
    throw new LoiNghiepVu(401, 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }
  const user = await taiKhoanRepo.timTheoId(id);
  if (!user || user.status !== 'active') {
    throw new LoiNghiepVu(401, 'Tài khoản không còn hoạt động, liên hệ quản trị viên.');
  }
  req.user = { ...user, quyen: await taiKhoanRepo.layQuyen(user.MaNhom) };
  next();
}

// Chỉ cho qua nếu có ít nhất một trong các quyền được liệt kê
export const canQuyen = (...dsQuyen) => (req, res, next) => {
  if (!dsQuyen.some((q) => req.user.quyen.includes(q))) {
    throw new LoiNghiepVu(403, 'Bạn không có quyền dùng chức năng này.');
  }
  next();
};
