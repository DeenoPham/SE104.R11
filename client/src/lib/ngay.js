const hai = (n) => String(n).padStart(2, '0');

// Hôm nay dạng '2026-12-14', đúng định dạng của <input type="date"> và của server
export function homNay() {
  const d = new Date();
  return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
}

// '2026-12-14' → '14/12/2026'
export const hienNgay = (ngay) => ngay.split('-').reverse().join('/');
