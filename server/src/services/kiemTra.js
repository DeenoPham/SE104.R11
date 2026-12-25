// Các hàm kiểm tra dữ liệu nhập dùng chung
import { LoiNghiepVu } from '../loi.js';

// Bỏ khoảng trắng thừa: '  Cảm   cúm ' → 'Cảm cúm'
export const gon = (gt) => String(gt ?? '').trim().replace(/\s+/g, ' ');

// Trả về số nguyên nằm trong khoảng cho phép, sai thì trả về null
export function soNguyen(gt, tu, den) {
  const so = typeof gt === 'string' && !gt.trim() ? NaN : Number(gt ?? NaN);
  return Number.isInteger(so) && so >= tu && so <= den ? so : null;
}

// Có lỗi nào trong fields thì dừng lại và báo
export function dungNeuCoLoi(fields) {
  const soLoi = Object.keys(fields).length;
  if (soLoi) throw new LoiNghiepVu(400, `Kiểm tra ${soLoi} chỗ được đánh dấu đỏ.`, { fields });
}
