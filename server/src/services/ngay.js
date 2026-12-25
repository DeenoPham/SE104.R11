import { LoiNghiepVu } from '../loi.js';

// Ngày hôm nay theo giờ của máy chạy server, dạng 'YYYY-MM-DD'
export function homNay() {
  const d = new Date();
  const hai = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
}

export function kiemTraNgay(ngay) {
  const d = new Date(`${ngay}T00:00:00Z`);
  const hopLe =
    /^\d{4}-\d{2}-\d{2}$/.test(ngay) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(ngay);
  if (!hopLe) throw new LoiNghiepVu(400, 'Ngày khám không hợp lệ.', { fields: { NgayKham: 'Ngày không hợp lệ' } });
  return ngay;
}
