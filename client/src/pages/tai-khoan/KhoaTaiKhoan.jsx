import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';

// Xác nhận khóa hoặc mở khóa một tài khoản
export default function KhoaTaiKhoan({ tk, onDong, onXong }) {
  const khoa = tk.status === 'active';
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);

  async function gui() {
    setDangGui(true);
    try {
      onXong(await api.suaTaiKhoan(tk.id, { ...tk, status: khoa ? 'inactive' : 'active' }));
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <Modal title={`${khoa ? 'Khóa' : 'Mở khóa'} tài khoản ${tk.username}?`} icon={khoa ? 'lock' : 'unlock'} danger={khoa} onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button type="button" className={`btn ${khoa ? 'd' : 'p'}`} disabled={dangGui} onClick={gui}>
          <Icon name={khoa ? 'lock' : 'unlock'} />{khoa ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
        </button>
      </>}>
      {loi && <div style={{ marginBottom: 12 }}><Note kind="w">{loi}</Note></div>}
      {khoa ? (
        <>
          <p>{tk.full_name} sẽ <b>không đăng nhập được</b> nữa. Nếu đang dùng web thì bị thoát ra ngay.</p>
          <p className="muted" style={{ marginTop: 10 }}>Phiếu khám, hóa đơn do tài khoản này lập vẫn được giữ. Có thể mở khóa lại bất cứ lúc nào.</p>
        </>
      ) : <p>{tk.full_name} sẽ đăng nhập lại được bằng mật khẩu cũ.</p>}
    </Modal>
  );
}
