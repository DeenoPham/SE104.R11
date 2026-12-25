// Khai báo đường dẫn → trang
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { useAuth } from './lib/AuthContext.jsx';
import { QUYEN } from './lib/quyen.js';
import DangNhap from './pages/DangNhap.jsx';
import KhongCoQuyen from './pages/KhongCoQuyen.jsx';
import TrangChu from './pages/TrangChu.jsx';
import DoanhThu from './pages/bao-cao/DoanhThu.jsx';
import InBaoCao from './pages/bao-cao/InBaoCao.jsx';
import SuDungThuoc from './pages/bao-cao/SuDungThuoc.jsx';
import CauHinh from './pages/cau-hinh/CauHinh.jsx';
import HoaDon from './pages/hoa-don/HoaDon.jsx';
import InHoaDon from './pages/hoa-don/InHoaDon.jsx';
import InPhieuKham from './pages/kham-benh/InPhieuKham.jsx';
import KhamBenh from './pages/kham-benh/KhamBenh.jsx';
import InPhieuNhap from './pages/nhap-kho/InPhieuNhap.jsx';
import NhapKho from './pages/nhap-kho/NhapKho.jsx';
import TaiKhoan from './pages/tai-khoan/TaiKhoan.jsx';
import InThuoc from './pages/thuoc/InThuoc.jsx';
import Thuoc from './pages/thuoc/Thuoc.jsx';
import InDanhSach from './pages/tiep-nhan/InDanhSach.jsx';
import TiepNhan from './pages/tiep-nhan/TiepNhan.jsx';
import InTraCuu from './pages/tra-cuu/InTraCuu.jsx';
import TraCuu from './pages/tra-cuu/TraCuu.jsx';
import XemPhieu from './pages/tra-cuu/XemPhieu.jsx';

// Chặn trang nếu người dùng không có quyền (hoac: một quyền khác cũng được vào). Server cũng kiểm tra lại, đây chỉ là phần hiển thị.
function CanQuyen({ quyen, hoac, children }) {
  const { coQuyen } = useAuth();
  return coQuyen(quyen) || coQuyen(hoac) ? children : <KhongCoQuyen tenTrang={quyen} />;
}

export default function App() {
  const { user } = useAuth();
  if (!user) return <DangNhap />;

  return (
    <Routes>
      <Route path="/tiep-nhan/in" element={<CanQuyen quyen={QUYEN.TIEP_NHAN}><InDanhSach /></CanQuyen>} />
      <Route path="/kham-benh/in/:ma" element={<CanQuyen quyen={QUYEN.KHAM} hoac={QUYEN.TRA_CUU_BN}><InPhieuKham /></CanQuyen>} />
      <Route path="/hoa-don/in/:ma" element={<CanQuyen quyen={QUYEN.HOA_DON}><InHoaDon /></CanQuyen>} />
      <Route path="/tra-cuu/in" element={<CanQuyen quyen={QUYEN.TRA_CUU_BN}><InTraCuu /></CanQuyen>} />
      <Route path="/thuoc/in" element={<CanQuyen quyen={QUYEN.TRA_CUU_THUOC}><InThuoc /></CanQuyen>} />
      <Route path="/nhap-kho/in/:ma" element={<CanQuyen quyen={QUYEN.NHAP_THUOC}><InPhieuNhap /></CanQuyen>} />
      <Route path="/bao-cao/in" element={<CanQuyen quyen={QUYEN.BAO_CAO}><InBaoCao /></CanQuyen>} />
      <Route element={<Layout />}>
        <Route index element={<TrangChu />} />
        <Route path="/tiep-nhan" element={<CanQuyen quyen={QUYEN.TIEP_NHAN}><TiepNhan /></CanQuyen>} />
        <Route path="/kham-benh" element={<CanQuyen quyen={QUYEN.KHAM}><KhamBenh /></CanQuyen>} />
        <Route path="/hoa-don" element={<CanQuyen quyen={QUYEN.HOA_DON}><HoaDon /></CanQuyen>} />
        <Route path="/tra-cuu" element={<CanQuyen quyen={QUYEN.TRA_CUU_BN}><TraCuu /></CanQuyen>} />
        <Route path="/tra-cuu/phieu/:ma" element={<CanQuyen quyen={QUYEN.TRA_CUU_BN}><XemPhieu /></CanQuyen>} />
        <Route path="/thuoc" element={<CanQuyen quyen={QUYEN.TRA_CUU_THUOC}><Thuoc /></CanQuyen>} />
        <Route path="/nhap-kho" element={<CanQuyen quyen={QUYEN.NHAP_THUOC}><NhapKho /></CanQuyen>} />
        <Route path="/bao-cao" element={<CanQuyen quyen={QUYEN.BAO_CAO}><DoanhThu /></CanQuyen>} />
        <Route path="/bao-cao/thuoc" element={<CanQuyen quyen={QUYEN.BAO_CAO}><SuDungThuoc /></CanQuyen>} />
        <Route path="/cau-hinh" element={<CanQuyen quyen={QUYEN.QUY_DINH}><CauHinh /></CanQuyen>} />
        <Route path="/tai-khoan" element={<CanQuyen quyen={QUYEN.TAI_KHOAN}><TaiKhoan /></CanQuyen>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
