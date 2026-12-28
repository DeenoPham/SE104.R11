import { useState } from 'react';
import { Field, Note } from '../components/ui.jsx';
import { useAuth } from '../lib/AuthContext.jsx';

const QUY_TRINH = [
  ['01', 'Tiếp nhận & danh sách khám', 'Tra cứu hồ sơ cũ, kiểm tra giới hạn khám trong ngày (BM1)', 'QĐ1'],
  ['02', 'Khám bệnh & kê đơn thuốc', 'Ghi triệu chứng, chẩn đoán loại bệnh và trừ tồn kho tự động (BM2)', 'QĐ2'],
  ['03', 'Hóa đơn & phát thuốc', 'Tổng hợp tiền khám, tiền thuốc và đối chiếu trước khi giao (BM4)', 'QĐ4'],
];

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
      await dangNhap(username, password);
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <div className="login">
      <div className="l">
        <div className="brand">
          <img className="logo" src="/logo.png" alt="" />
          <div>
            <b style={{ fontSize: 18 }}>Phòng mạch UIT</b>
            <span style={{ color: 'rgba(231,246,243,.75)' }}>Hệ thống quản lý phòng mạch tư</span>
          </div>
        </div>

        <div className="login-hero">
          <h2>Tiếp nhận, khám, kê đơn và thu tiền trên một luồng thống nhất</h2>
          <p>
            Bác sĩ, quản lý và nhân viên tiếp nhận – kho thuốc làm việc trên cùng dữ liệu thời gian thực, phân quyền đúng vai trò.
          </p>

          <div className="login-preview" aria-label="Quy trình nghiệp vụ phòng mạch">
            <div className="login-preview-hd">
              <span>Luồng vận hành trong ngày</span>
              <span style={{ fontFamily: 'var(--mono)' }}>BM1 → BM2 → BM4</span>
            </div>
            {QUY_TRINH.map(([so, ten, moTa, qd]) => (
              <div key={so} className="login-step">
                <div className="num-badge">{so}</div>
                <div>
                  <b>{ten}</b>
                  <span>{moTa}</span>
                </div>
                <div className="st">{qd}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ color: 'rgba(231,246,243,.65)', fontSize: 'var(--cap)' }}>
          SE104 · Nhập môn Công nghệ phần mềm · Trường ĐH Công nghệ Thông tin
        </div>
      </div>

      <div className="rt">
        <form className="login-card" onSubmit={gui}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 24, fontWeight: 600 }}>Đăng nhập hệ thống</h1>
            <p className="muted" style={{ marginTop: 6, fontSize: 'var(--label)' }}>
              Sử dụng tài khoản nội bộ do quản trị viên phòng mạch cấp
            </p>
          </div>

          <div className="grid" style={{ gap: 16 }}>
            {loi && (
              <Note kind="w" icon={loi.code === 'BI_KHOA' ? 'lock' : 'alert'}>
                <b>{loi.message}</b>
                {loi.code === 'SAI_MAT_KHAU' && ' Kiểm tra lại, chú ý chữ hoa/thường.'}
                {loi.code === 'BI_KHOA' && ' Liên hệ quản trị viên để mở khóa.'}
              </Note>
            )}
            <Field label="Tên đăng nhập" icon="user" placeholder="VD: admin, bacsi.vinh" autoComplete="username" autoFocus
              value={username} onChange={(e) => setUsername(e.target.value)} />
            <Field label="Mật khẩu" icon="lock" type="password" placeholder="Nhập mật khẩu" autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="btn p lg" style={{ justifyContent: 'center', marginTop: 4 }} disabled={dangGui || !username || !password}>
              {dangGui ? 'Đang đăng nhập…' : 'Đăng nhập'}
            </button>
            <p className="hint" style={{ textAlign: 'center', marginTop: 2 }}>
              Quên mật khẩu? Liên hệ quản trị viên để đặt lại
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
