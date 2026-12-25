import { Link } from 'react-router-dom';
import { Empty } from '../components/ui.jsx';

export default function KhongCoQuyen({ tenTrang }) {
  return (
    <div className="card" style={{ marginTop: 40 }}>
      <Empty icon="lock" title={`Bạn không có quyền vào trang ${tenTrang}`}>
        <p>Nếu cần thêm quyền, liên hệ quản trị viên.</p>
        <Link className="btn p" to="/" style={{ marginTop: 14 }}>Về trang chủ</Link>
      </Empty>
    </div>
  );
}
