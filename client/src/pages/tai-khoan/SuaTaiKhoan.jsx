import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Field, Modal, Note, Select, Switch } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { TEN_NHOM } from '../../lib/quyen.js';

export default function SuaTaiKhoan({ tk: cu, laMinh, nhom, onDong, onXong }) {
  const [tk, setTk] = useState({ ...cu, password: '' });
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);
  const o = (ten) => ({ value: tk[ten], error: loi?.fields[ten], onChange: (e) => setTk({ ...tk, [ten]: e.target.value }) });

  async function gui(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      onXong(await api.suaTaiKhoan(cu.id, tk));
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <Modal title={`Sửa tài khoản ${cu.username}`} icon="edit" onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="sua-tai-khoan" disabled={dangGui}><Icon name="save" />Lưu thay đổi</button>
      </>}>
      <form id="sua-tai-khoan" className="grid" style={{ gap: 16 }} onSubmit={gui} noValidate>
        {loi && <Note kind="w"><b>Chưa lưu được:</b> {loi.message}</Note>}
        <Field label="Họ tên" required {...o('full_name')} />
        <Select label="Nhóm người dùng" required disabled={laMinh} options={nhom.map((n) => ({ value: n.MaNhom, label: TEN_NHOM[n.TenNhom] ?? n.TenNhom }))}
          hint={laMinh && 'Không thể tự đổi nhóm của chính mình'} {...o('MaNhom')} />
        <Field label="Đặt lại mật khẩu" type="password" autoComplete="new-password" hint="Để trống nếu giữ mật khẩu cũ. Tối thiểu 8 ký tự; người dùng tự đổi lại sau khi đăng nhập." {...o('password')} />
        <Switch label="Đang hoạt động" hint={laMinh ? 'Không thể tự khóa chính mình' : 'Tắt để khóa tài khoản, không cho đăng nhập'} disabled={laMinh}
          checked={tk.status === 'active'} onChange={(v) => setTk({ ...tk, status: v ? 'active' : 'inactive' })} />
      </form>
    </Modal>
  );
}
