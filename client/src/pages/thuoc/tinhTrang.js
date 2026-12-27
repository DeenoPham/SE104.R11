// Tình trạng của một thuốc, dùng cho nhãn trong bảng và bộ lọc
export const TINH_TRANG = {
  con_hang: ['ok', 'Còn hàng'],
  sap_het: ['warn', 'Sắp hết'],
  het_hang: ['b', 'Hết hàng'],
  ngung: ['n', 'Ngừng sử dụng'],
};

export function tinhTrang(t, nguongTonThap) {
  if (!t.is_active) return 'ngung';
  if (t.SoLuongTon === 0) return 'het_hang';
  return t.SoLuongTon <= nguongTonThap ? 'sap_het' : 'con_hang';
}
