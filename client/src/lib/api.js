// Mọi lời gọi tới server đều đi qua đây
import axios from 'axios';

const KHOA_TOKEN = 'phong-mach-token';

export const token = {
  lay: () => localStorage.getItem(KHOA_TOKEN),
  luu: (t) => localStorage.setItem(KHOA_TOKEN, t),
  xoa: () => localStorage.removeItem(KHOA_TOKEN),
};

const http = axios.create({ baseURL: '/api' });

http.interceptors.request.use((config) => {
  const t = token.lay();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

// Lỗi trả về luôn có dạng { status, message, code, fields } để các màn dùng thống nhất
http.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const { status, data } = err.response ?? {};
    if (status === 401 && token.lay()) {
      token.xoa();
      window.dispatchEvent(new Event('het-phien')); // AuthContext nghe sự kiện này để về trang đăng nhập
    }
    return Promise.reject({
      status,
      message: data?.message ?? 'Không kết nối được máy chủ. Kiểm tra server đã chạy chưa.',
      code: data?.code,
      fields: data?.fields ?? {},
    });
  },
);

export const api = {
  dangNhap: (username, password) => http.post('/dang-nhap', { username, password }),
  doiMatKhau: (matKhauCu, matKhauMoi) => http.post('/doi-mat-khau', { matKhauCu, matKhauMoi }),
  toi: () => http.get('/toi'),

  timBenhNhan: (ten, ngay) => http.get('/benh-nhan', { params: { ten, ngay } }),
  suaBenhNhan: (ma, hoSo) => http.put(`/benh-nhan/${ma}`, hoSo),

  layDanhSachKham: (ngay) => http.get('/danh-sach-kham', { params: { ngay } }),
  themVaoDanhSach: (duLieu) => http.post('/danh-sach-kham', duLieu),
  boKhoiDanhSach: (ma) => http.delete(`/danh-sach-kham/${ma}`),

  danhMucKham: () => http.get('/danh-muc-kham'),
  lichSuKham: (maBenhNhan) => http.get(`/benh-nhan/${maBenhNhan}/lich-su`),
  traCuu: (dieuKien) => http.get('/phieu-kham', { params: dieuKien }),
  loaiBenh: () => http.get('/loai-benh'),
  lapPhieuKham: (phieu) => http.post('/phieu-kham', phieu),
  layPhieuKham: (ma) => http.get(`/phieu-kham/${ma}`),

  dsThuoc: () => http.get('/thuoc'),
  themThuoc: (thuoc) => http.post('/thuoc', thuoc),
  suaThuoc: (ma, thuoc) => http.put(`/thuoc/${ma}`, thuoc),

  dsPhieuNhap: () => http.get('/phieu-nhap'),
  layPhieuNhap: (ma) => http.get(`/phieu-nhap/${ma}`),
  lapPhieuNhap: (phieu) => http.post('/phieu-nhap', phieu),

  xemBaoCao: (thang, nam) => http.get('/bao-cao', { params: { thang, nam } }),
  lapBaoCao: (thang, nam) => http.post('/bao-cao', { thang, nam }),

  layQuyDinh: () => http.get('/quy-dinh'),
  suaQuyDinh: (thamSo) => http.put('/quy-dinh', thamSo),
  // loai: 'loai-benh', 'cach-dung' hoặc 'don-vi-tinh'
  themMuc: (loai, Ten) => http.post(`/danh-muc/${loai}`, { Ten }),
  suaMuc: (loai, ma, Ten) => http.put(`/danh-muc/${loai}/${ma}`, { Ten }),
  xoaMuc: (loai, ma) => http.delete(`/danh-muc/${loai}/${ma}`),

  dsTaiKhoan: () => http.get('/tai-khoan'),
  themTaiKhoan: (tk) => http.post('/tai-khoan', tk),
  suaTaiKhoan: (id, tk) => http.put(`/tai-khoan/${id}`, tk),
  themNhom: (nhom) => http.post('/nhom', nhom),
  luuPhanQuyen: (nhom) => http.put('/phan-quyen', { nhom }),

  // ma ở đây là mã phiếu khám
  dsHoaDon: (ngay) => http.get('/hoa-don', { params: { ngay } }),
  layHoaDon: (ma) => http.get(`/hoa-don/${ma}`),
  lapHoaDon: (ma) => http.post(`/hoa-don/${ma}`),
  thuTien: (ma, TongTien) => http.post(`/hoa-don/${ma}/thu-tien`, { TongTien }),
  phatThuoc: (ma) => http.post(`/hoa-don/${ma}/phat-thuoc`),
};
