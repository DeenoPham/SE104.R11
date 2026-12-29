// Tên các chức năng, phải trùng với server/src/config/quyen.js
export const QUYEN = {
  TIEP_NHAN: 'Tiếp nhận & lập danh sách khám',
  KHAM: 'Lập phiếu khám & đơn thuốc',
  TRA_CUU_BN: 'Tra cứu bệnh nhân',
  HOA_DON: 'Lập hóa đơn & phát thuốc',
  TRA_CUU_THUOC: 'Tra cứu thuốc',
  NHAP_THUOC: 'Lập phiếu nhập thuốc',
  BAO_CAO: 'Báo cáo tháng',
  QUY_DINH: 'Thay đổi quy định',
  TAI_KHOAN: 'Quản lý tài khoản',
};

// Tên hiện trên web của các nhóm có sẵn. Nếu đổi ở đây, đổi cả TEN_CO_SAN trong server/src/services/phanQuyen.service.js
export const TEN_NHOM = {
  admin: 'Quản trị viên',
  manager: 'Quản lý',
  doctor: 'Bác sĩ',
  pharmacy_reception: 'Nhân viên tiếp nhận',
};

// Các chức năng của web: dùng cho menu, ô ở trang chủ và đường dẫn.
// Thêm màn mới thì thêm cả Route trong App.jsx.
export const CHUC_NANG = [
  { path: '/tiep-nhan', quyen: QUYEN.TIEP_NHAN, icon: 'userplus', ten: 'Tiếp nhận bệnh nhân', moTa: 'Thêm vào danh sách khám hôm nay' },
  { path: '/kham-benh', quyen: QUYEN.KHAM, icon: 'steth', ten: 'Khám bệnh & kê đơn', moTa: 'Lập phiếu khám, đơn thuốc' },
  { path: '/tra-cuu', quyen: QUYEN.TRA_CUU_BN, icon: 'search', ten: 'Tra cứu bệnh nhân', moTa: 'Lịch sử khám theo tên, ngày, bệnh' },
  { path: '/hoa-don', quyen: QUYEN.HOA_DON, icon: 'receipt', ten: 'Hóa đơn & phát thuốc', moTa: 'Thanh toán tiền khám, tiền thuốc' },
  { path: '/thuoc', quyen: QUYEN.TRA_CUU_THUOC, icon: 'pill', ten: 'Tra cứu thuốc', moTa: 'Tồn kho, đơn giá bán' },
  { path: '/nhap-kho', quyen: QUYEN.NHAP_THUOC, icon: 'box', ten: 'Nhập kho', moTa: 'Lập phiếu nhập thuốc' },
  { path: '/bao-cao', quyen: QUYEN.BAO_CAO, icon: 'chart', ten: 'Báo cáo tháng', moTa: 'Doanh thu, sử dụng thuốc' },
  { path: '/cau-hinh', quyen: QUYEN.QUY_DINH, icon: 'cog', ten: 'Quy định & danh mục', moTa: 'Tiền khám, loại bệnh, cách dùng…' },
  { path: '/tai-khoan', quyen: QUYEN.TAI_KHOAN, icon: 'shield', ten: 'Tài khoản & phân quyền', moTa: 'Nhóm người dùng, chức năng' },
];

// Menu trên cùng. Một mục có thể gồm nhiều trang; bấm vào sẽ mở trang đầu tiên người dùng có quyền.
export const MENU = [
  { ten: 'Bệnh nhân', icon: 'users', paths: ['/tiep-nhan', '/tra-cuu'] },
  { ten: 'Khám bệnh', icon: 'steth', paths: ['/kham-benh'] },
  { ten: 'Hóa đơn', icon: 'receipt', paths: ['/hoa-don'] },
  { ten: 'Thuốc', icon: 'pill', paths: ['/thuoc'] },
  { ten: 'Nhập kho', icon: 'box', paths: ['/nhap-kho'] },
  { ten: 'Báo cáo', icon: 'chart', paths: ['/bao-cao'] },
  { ten: 'Cấu hình', icon: 'cog', paths: ['/cau-hinh', '/tai-khoan'] },
];

// Các tab nằm trong cùng một mục menu
export const TAB_BENH_NHAN = [
  { path: '/tiep-nhan', ten: 'Tiếp nhận & danh sách khám', quyen: QUYEN.TIEP_NHAN },
  { path: '/tra-cuu', ten: 'Tra cứu bệnh nhân', quyen: QUYEN.TRA_CUU_BN },
];
export const TAB_BAO_CAO = [
  { path: '/bao-cao', ten: 'Doanh thu theo tháng (BM5.1)', quyen: QUYEN.BAO_CAO },
  { path: '/bao-cao/thuoc', ten: 'Sử dụng thuốc (BM5.2)', quyen: QUYEN.BAO_CAO },
];
export const TAB_CAU_HINH = [
  { path: '/cau-hinh', ten: 'Quy định & danh mục', quyen: QUYEN.QUY_DINH },
  { path: '/tai-khoan', ten: 'Tài khoản & phân quyền', quyen: QUYEN.TAI_KHOAN },
];
