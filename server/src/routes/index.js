// Danh sách địa chỉ API. Mỗi dòng: địa chỉ → quyền cần có → hàm nghiệp vụ trong services/
import { Router } from 'express';
import { QUYEN } from '../config/quyen.js';
import { canQuyen, dangNhap } from '../middleware/auth.js';
import * as baoCao from '../services/baoCao.service.js';
import * as benhNhan from '../services/benhNhan.service.js';
import * as dsKham from '../services/danhSachKham.service.js';
import * as hoaDon from '../services/hoaDon.service.js';
import { homNay, kiemTraNgay } from '../services/ngay.js';
import * as phanQuyen from '../services/phanQuyen.service.js';
import * as phieuKham from '../services/phieuKham.service.js';
import * as phieuNhap from '../services/phieuNhap.service.js';
import * as quyDinh from '../services/quyDinh.service.js';
import * as taiKhoan from '../services/taiKhoan.service.js';
import * as thuoc from '../services/thuoc.service.js';

export const api = Router();
const ngayHoi = (req) => kiemTraNgay(String(req.query.ngay ?? homNay()));

// --- Không cần đăng nhập ---
api.post('/dang-nhap', async (req, res) => {
  res.json(await taiKhoan.dangNhap(req.body?.username, req.body?.password));
});

// --- Từ đây trở xuống đều phải đăng nhập ---
api.use(dangNhap);

api.get('/toi', (req, res) => res.json(taiKhoan.thongTin(req.user)));
api.post('/doi-mat-khau', async (req, res) => {
  await phanQuyen.tuDoiMatKhau(req.user, req.body ?? {});
  res.status(204).end();
});

// Bệnh nhân
api.get('/benh-nhan', canQuyen(QUYEN.TIEP_NHAN, QUYEN.TRA_CUU_BN), async (req, res) => {
  res.json(await benhNhan.tim(req.query.ten, ngayHoi(req)));
});
api.put('/benh-nhan/:ma', canQuyen(QUYEN.TIEP_NHAN), async (req, res) => {
  res.json(await benhNhan.sua(Number(req.params.ma) || 0, req.body ?? {}));
});

// Danh sách khám
api.get('/danh-sach-kham', canQuyen(QUYEN.TIEP_NHAN, QUYEN.DS_KHAM, QUYEN.KHAM), async (req, res) => {
  res.json(await dsKham.layTheoNgay(ngayHoi(req)));
});
api.post('/danh-sach-kham', canQuyen(QUYEN.TIEP_NHAN, QUYEN.DS_KHAM), async (req, res) => {
  res.status(201).json(await dsKham.them(req.body ?? {}));
});
api.delete('/danh-sach-kham/:ma', canQuyen(QUYEN.TIEP_NHAN, QUYEN.DS_KHAM), async (req, res) => {
  await dsKham.xoa(Number(req.params.ma) || 0);
  res.status(204).end();
});

// Khám bệnh và kê đơn
api.get('/danh-muc-kham', canQuyen(QUYEN.KHAM), async (req, res) => {
  res.json(await phieuKham.layDanhMuc());
});
api.get('/benh-nhan/:ma/lich-su', canQuyen(QUYEN.KHAM, QUYEN.TRA_CUU_BN), async (req, res) => {
  res.json(await phieuKham.lichSu(Number(req.params.ma) || 0));
});
api.get('/phieu-kham', canQuyen(QUYEN.TRA_CUU_BN), async (req, res) => {
  res.json(await phieuKham.traCuu(req.query));
});
api.get('/loai-benh', canQuyen(QUYEN.TRA_CUU_BN), async (req, res) => {
  res.json(await phieuKham.layLoaiBenh());
});
api.post('/phieu-kham', canQuyen(QUYEN.KHAM), async (req, res) => {
  res.status(201).json(await phieuKham.lap(req.user.id, req.body ?? {}));
});
api.get('/phieu-kham/:ma', canQuyen(QUYEN.KHAM, QUYEN.TRA_CUU_BN), async (req, res) => {
  res.json(await phieuKham.layTheoMa(Number(req.params.ma) || 0));
});

// Hóa đơn và phát thuốc. :ma là mã phiếu khám, vì phiếu mới khám xong chưa có hóa đơn
api.get('/hoa-don', canQuyen(QUYEN.HOA_DON), async (req, res) => {
  res.json(await hoaDon.layTheoNgay(ngayHoi(req)));
});
api.get('/hoa-don/:ma', canQuyen(QUYEN.HOA_DON, QUYEN.TRA_CUU_BN), async (req, res) => {
  res.json(await hoaDon.layTheoPhieu(Number(req.params.ma) || 0));
});
api.post('/hoa-don/:ma', canQuyen(QUYEN.HOA_DON), async (req, res) => {
  res.json(await hoaDon.lap(Number(req.params.ma) || 0, req.user.id));
});
api.post('/hoa-don/:ma/thu-tien', canQuyen(QUYEN.HOA_DON), async (req, res) => {
  res.json(await hoaDon.thuTien(Number(req.params.ma) || 0, req.user.id, req.body?.TongTien));
});
api.post('/hoa-don/:ma/phat-thuoc', canQuyen(QUYEN.HOA_DON), async (req, res) => {
  res.json(await hoaDon.phatThuoc(Number(req.params.ma) || 0));
});

// Thuốc. Ai có quyền tra cứu đều xem được, chỉ người được thay đổi quy định mới thêm/sửa (QĐ2, QĐ4)
api.get('/thuoc', canQuyen(QUYEN.TRA_CUU_THUOC, QUYEN.NHAP_THUOC), async (req, res) => {
  res.json(await thuoc.layTatCa());
});
api.post('/thuoc', canQuyen(QUYEN.QUY_DINH), async (req, res) => {
  res.status(201).json(await thuoc.them(req.body ?? {}));
});
api.put('/thuoc/:ma', canQuyen(QUYEN.QUY_DINH), async (req, res) => {
  res.json(await thuoc.sua(Number(req.params.ma) || 0, req.body ?? {}));
});

// Nhập kho
api.get('/phieu-nhap', canQuyen(QUYEN.NHAP_THUOC), async (req, res) => {
  res.json(await phieuNhap.layGanDay());
});
api.get('/phieu-nhap/:ma', canQuyen(QUYEN.NHAP_THUOC), async (req, res) => {
  res.json(await phieuNhap.layTheoMa(Number(req.params.ma) || 0));
});
api.post('/phieu-nhap', canQuyen(QUYEN.NHAP_THUOC), async (req, res) => {
  res.status(201).json(await phieuNhap.lap(req.body ?? {}));
});

// Báo cáo tháng
api.get('/bao-cao', canQuyen(QUYEN.BAO_CAO), async (req, res) => {
  res.json(await baoCao.xem(req.query));
});
api.post('/bao-cao', canQuyen(QUYEN.BAO_CAO), async (req, res) => {
  res.json(await baoCao.lap(req.body ?? {}));
});

// Quy định và danh mục. :loai là loai-benh, cach-dung hoặc don-vi-tinh
api.get('/quy-dinh', canQuyen(QUYEN.QUY_DINH), async (req, res) => {
  res.json(await quyDinh.layTatCa());
});
api.put('/quy-dinh', canQuyen(QUYEN.QUY_DINH), async (req, res) => {
  res.json(await quyDinh.suaThamSo(req.body ?? {}));
});
api.post('/danh-muc/:loai', canQuyen(QUYEN.QUY_DINH), async (req, res) => {
  res.status(201).json(await quyDinh.themMuc(req.params.loai, req.body?.Ten));
});
api.put('/danh-muc/:loai/:ma', canQuyen(QUYEN.QUY_DINH), async (req, res) => {
  res.json(await quyDinh.suaMuc(req.params.loai, Number(req.params.ma) || 0, req.body?.Ten));
});
api.delete('/danh-muc/:loai/:ma', canQuyen(QUYEN.QUY_DINH), async (req, res) => {
  await quyDinh.xoaMuc(req.params.loai, Number(req.params.ma) || 0);
  res.status(204).end();
});

// Tài khoản và phân quyền
api.get('/tai-khoan', canQuyen(QUYEN.TAI_KHOAN), async (req, res) => {
  res.json(await phanQuyen.layTatCa());
});
api.post('/tai-khoan', canQuyen(QUYEN.TAI_KHOAN), async (req, res) => {
  res.status(201).json(await phanQuyen.themTaiKhoan(req.user, req.body ?? {}));
});
api.put('/tai-khoan/:id', canQuyen(QUYEN.TAI_KHOAN), async (req, res) => {
  res.json(await phanQuyen.suaTaiKhoan(req.user, Number(req.params.id) || 0, req.body ?? {}));
});
api.post('/nhom', canQuyen(QUYEN.TAI_KHOAN), async (req, res) => {
  res.status(201).json(await phanQuyen.themNhom(req.user, req.body ?? {}));
});
api.put('/phan-quyen', canQuyen(QUYEN.TAI_KHOAN), async (req, res) => {
  res.json(await phanQuyen.luuPhanQuyen(req.user, req.body?.nhom));
});

api.use((req, res) => res.status(404).json({ message: 'Không có địa chỉ API này.' }));
