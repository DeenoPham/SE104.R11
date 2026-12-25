import { useState } from 'react';
import { Field, Note } from '../components/ui.jsx';
import { useAuth } from '../lib/AuthContext.jsx';

export default function DangNhap() {
  const { dangNhap } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);

  async function gui(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      await dangNhap(username, password); // thành công thì App tự chuyển sang trang chủ
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <div className="login">
      <div className="l">
        <div className="brand">
          <div className="logo">UIT</div>
          <div><b style={{ fontSize: 20 }}>Phòng mạch UIT</b><span style={{ color: 'var(--pastel)' }}>Quản lý phòng mạch tư</span></div>
        </div>
        <div>
          <h2 style={{ fontSize: 40, lineHeight: 1.25, maxWidth: 620 }}>Tiếp nhận, khám, kê đơn và thu tiền trên một màn hình.</h2>
          <p style={{ marginTop: 16, color: 'var(--soft)', fontSize: 18, maxWidth: 560 }}>
            Bác sĩ, quản lý và nhân viên tiếp nhận – kho thuốc dùng chung một hệ thống, mỗi người chỉ thấy đúng chức năng của mình.
          </p>
        </div>
        <div style={{ color: 'var(--pastel)', fontSize: 'var(--cap)' }}>SE104 · Nhập môn Công nghệ phần mềm</div>
      </div>
      <div className="rt">
        <form style={{ width: '100%', maxWidth: 420 }} onSubmit={gui}>
          <h1 style={{ fontSize: 'var(--h1)' }}>Đăng nhập</h1>
          <p className="muted" style={{ margin: '6px 0 28px' }}>Dùng tài khoản do quản trị viên cấp.</p>
          <div className="grid" style={{ gap: 18 }}>
            {loi && (
              <Note kind="w" icon={loi.code === 'BI_KHOA' ? 'lock' : 'alert'}>
                <b>{loi.message}</b>
                {loi.code === 'SAI_MAT_KHAU' && ' Kiểm tra lại, chú ý chữ hoa/thường.'}
                {loi.code === 'BI_KHOA' && ' Liên hệ quản trị viên để mở khóa.'}
              </Note>
            )}
            <Field label="Tên đăng nhập" icon="user" autoComplete="username" autoFocus
              value={username} onChange={(e) => setUsername(e.target.value)} />
            <Field label="Mật khẩu" icon="lock" type="password" autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="btn p lg" style={{ justifyContent: 'center', marginTop: 6 }} disabled={dangGui || !username || !password}>
              {dangGui ? 'Đang đăng nhập…' : 'Đăng nhập'}
            </button>
            <p className="hint" style={{ textAlign: 'center' }}>Quên mật khẩu? Liên hệ quản trị viên để đặt lại.</p>
          </div>
        </form>
      </div>
    </div>
  );
}
