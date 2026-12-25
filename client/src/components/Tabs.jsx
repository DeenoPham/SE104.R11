import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';

// Hàng tab chuyển giữa các trang. ds: [{ path, ten, quyen }], tab nào không có quyền thì ẩn.
// duoi: phần ?... giữ lại khi chuyển tab
export default function Tabs({ ds, duoi = '' }) {
  const { coQuyen } = useAuth();
  const { pathname } = useLocation();
  return (
    <div className="tabs">
      {ds.filter((t) => coQuyen(t.quyen)).map((t) => (
        <Link key={t.path} to={t.path + duoi} className={t.path === pathname ? 'on' : ''}>{t.ten}</Link>
      ))}
    </div>
  );
}
