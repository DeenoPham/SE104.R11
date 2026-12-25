import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { LoiNghiepVu } from '../loi.js';
import * as taiKhoanRepo from '../repositories/taiKhoan.repo.js';

export async function dangNhap(username, password) {
  const user = await taiKhoanRepo.timTheoUsername(String(username ?? '').trim());
  const dung = user && (await bcrypt.compare(String(password ?? ''), user.password));
  // Không nói rõ sai tên hay sai mật khẩu, để người lạ không dò được tên đăng nhập
  if (!dung) throw new LoiNghiepVu(401, 'Tên đăng nhập hoặc mật khẩu không đúng.', { code: 'SAI_MAT_KHAU' });
  if (user.status !== 'active') {
    throw new LoiNghiepVu(403, `Tài khoản ${user.username} đã bị khóa.`, { code: 'BI_KHOA' });
  }
  return {
    token: jwt.sign({ id: user.id }, env.jwtSecret, { expiresIn: '8h' }),
    user: thongTin({ ...user, quyen: await taiKhoanRepo.layQuyen(user.MaNhom) }),
  };
}

// Phần thông tin gửi về trình duyệt (không có mật khẩu băm)
export const thongTin = ({ id, username, full_name, TenNhom, quyen }) => ({ id, username, full_name, TenNhom, quyen });
