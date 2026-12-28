const hai = (n) => String(n).padStart(2, '0');

// Hôm nay dạng '2026-12-14', đúng định dạng của <input type="date"> và của server
export function homNay() {
  const d = new Date();
  return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
}

// Cộng thêm số tháng. Tháng đến không có ngày đó thì lấy ngày cuối tháng: 31/08 + 6 tháng = 28/02
export function congThang(ngay, soThang) {
  const [nam, thang, d] = ngay.split('-').map(Number);
  const cuoiThang = new Date(Date.UTC(nam, thang + soThang, 0)).getUTCDate();
  return new Date(Date.UTC(nam, thang - 1 + soThang, Math.min(d, cuoiThang))).toISOString().slice(0, 10);
}

// '2026-12-14' → '14/12/2026'
export const hienNgay = (ngay) => ngay.split('-').reverse().join('/');
