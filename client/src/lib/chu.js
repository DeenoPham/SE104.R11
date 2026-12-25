// 15000 → '15.000'
export const tien = (so) => Number(so).toLocaleString('vi-VN');

// 'Đau Đầu' → 'dau dau', để tìm không cần gõ dấu
export const boDau = (chu) =>
  chu.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();

// 93000 → 'Chín mươi ba nghìn đồng', để in "Bằng chữ" trên hóa đơn
const CHU_SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const HANG = ['', 'nghìn', 'triệu', 'tỷ'];

// Đọc một nhóm ba chữ số. coHangTruoc: phía trước còn số nên phải đọc đủ "không trăm lẻ..."
function docBaSo(n, coHangTruoc) {
  const tram = Math.floor(n / 100);
  const chuc = Math.floor((n % 100) / 10);
  const donVi = n % 10;
  const tu = [];
  if (tram || coHangTruoc) tu.push(CHU_SO[tram], 'trăm');
  if (chuc > 1) tu.push(CHU_SO[chuc], 'mươi');
  else if (chuc === 1) tu.push('mười');
  else if (donVi && tu.length) tu.push('lẻ');
  if (donVi === 1 && chuc > 1) tu.push('mốt');
  else if (donVi === 5 && chuc > 0) tu.push('lăm');
  else if (donVi) tu.push(CHU_SO[donVi]);
  return tu;
}

export function tienBangChu(so) {
  const n = Math.round(so);
  if (n === 0) return 'Không đồng';
  const tu = [];
  for (let i = HANG.length - 1; i >= 0; i--) {
    const nhom = Math.floor(n / 1000 ** i) % 1000;
    if (nhom) tu.push(...docBaSo(nhom, tu.length > 0), HANG[i]);
  }
  const cau = [...tu.filter(Boolean), 'đồng'].join(' ');
  return cau[0].toUpperCase() + cau.slice(1);
}
