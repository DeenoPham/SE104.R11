// Khung chung: thanh menu trên cùng, nội dung từng trang hiện ở <Outlet />
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import { CHUC_NANG, MENU, TEN_NHOM } from '../lib/quyen.js';
import DoiMatKhau from './DoiMatKhau.jsx';
import Icon from './Icon.jsx';

export default function Layout() {
  const { user, dangXuat, coQuyen } = useAuth();
  const { pathname } = useLocation();
  const [doiMatKhau, setDoiMatKhau] = useState(false);
  const duocVao = (path) => coQuyen(CHUC_NANG.find((c) => c.path === path).quyen);

  return (
    <>
      <header className="top">
        <div className="top-in">
          <Link className="brand" to="/" style={{ textDecoration: 'none' }}>
            <img className="logo" src="/logo.png" alt="" />
            <div><b>Phòng mạch UIT</b><span>Quản lý phòng mạch tư</span></div>
          </Link>
          <nav aria-label="Điều hướng chính">
            <Link to="/" className={pathname === '/' ? 'on' : ''}><Icon name="home" size={18} />Trang chủ</Link>
            {MENU.map(({ ten, icon, paths }) => {
              const path = paths.find(duocVao);
              return path && (
                <Link key={ten} to={path} className={paths.some((p) => `${pathname}/`.startsWith(`${p}/`)) ? 'on' : ''}><Icon name={icon} size={18} />{ten}</Link>
              );
            })}
          </nav>
          <div className="me">
            <div className="user-pill">
              <div className="av">{user.full_name.split(' ').pop()[0]}</div>
              <div><div className="n">{user.full_name}</div><div className="r">{TEN_NHOM[user.TenNhom] ?? user.TenNhom}</div></div>
            </div>
            <button className="icon-btn" title="Đổi mật khẩu" aria-label="Đổi mật khẩu" onClick={() => setDoiMatKhau(true)}><Icon name="key" size={18} /></button>
            <button className="icon-btn" title="Đăng xuất" aria-label="Đăng xuất" onClick={dangXuat}><Icon name="logout" size={18} /></button>
          </div>
        </div>
      </header>
      <main><Outlet /></main>
      {doiMatKhau && <DoiMatKhau onDong={() => setDoiMatKhau(false)} />}
    </>
  );
}
