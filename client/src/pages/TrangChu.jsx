import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { PageHead } from '../components/ui.jsx';
import { useAuth } from '../lib/AuthContext.jsx';
import { CHUC_NANG, TEN_NHOM } from '../lib/quyen.js';

export default function TrangChu() {
  const { user, coQuyen } = useAuth();
  const gio = new Date().getHours();
  const buoi = gio < 11 ? 'sáng' : gio < 14 ? 'trưa' : gio < 18 ? 'chiều' : 'tối';
  const ngay = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <>
      <PageHead title={`Chào buổi ${buoi}, ${user.full_name.split(' ').pop()}`}
        sub={<>{ngay} · Bạn đang dùng quyền <b>{TEN_NHOM[user.TenNhom] ?? user.TenNhom}</b></>} />
      <div className="tiles">
        {CHUC_NANG.filter((c) => coQuyen(c.quyen)).map((c) => (
          <Link key={c.path} className="tile" to={c.path}>
            <div className="ic"><Icon name={c.icon} size={32} /></div>
            <div><b>{c.ten}</b><span>{c.moTa}</span></div>
          </Link>
        ))}
      </div>
    </>
  );
}
