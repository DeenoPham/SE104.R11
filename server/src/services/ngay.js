import { LoiNghiepVu } from '../loi.js';

// Ngày hôm nay theo giờ của máy chạy server, dạng 'YYYY-MM-DD'
export function homNay() {
  const d = new Date();
  const hai = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
}

export function laNgay(ngay) {
  const d = new Date(`${ngay}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(ngay) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(ngay);
}

// Cộng thêm số tháng. Tháng đến không có ngày đó thì lấy ngày cuối tháng: 31/08 + 6 tháng = 28/02
export function congThang(ngay, soThang) {
  const [nam, thang, d] = ngay.split('-').map(Number);
  const cuoiThang = new Date(Date.UTC(nam, thang + soThang, 0)).getUTCDate();
  return new Date(Date.UTC(nam, thang - 1 + soThang, Math.min(d, cuoiThang))).toISOString().slice(0, 10);
}

export const hienNgay = (ngay) => ngay.split('-').reverse().join('/');

export function kiemTraNgay(ngay) {
  if (!laNgay(ngay)) throw new LoiNghiepVu(400, 'Ngày khám không hợp lệ.', { fields: { NgayKham: 'Ngày không hợp lệ' } });
  return ngay;
}
