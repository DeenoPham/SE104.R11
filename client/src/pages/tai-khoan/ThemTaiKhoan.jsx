import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Field, Modal, Note, Select } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { TEN_NHOM } from '../../lib/quyen.js';

export default function ThemTaiKhoan({ nhom, onDong, onXong }) {
  const [tk, setTk] = useState({ username: '', full_name: '', password: '', nhapLai: '', MaNhom: '' });
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);
  const o = (ten) => ({ value: tk[ten], error: loi?.fields[ten], onChange: (e) => setTk({ ...tk, [ten]: e.target.value }) });
  const chon = nhom.find((n) => n.MaNhom === Number(tk.MaNhom));

  async function gui(e) {
    e.preventDefault();
    if (tk.password !== tk.nhapLai) {
      setLoi({ message: 'Kiểm tra lại mật khẩu.', fields: { nhapLai: 'Mật khẩu nhập lại không khớp' } });
      return;
    }
    setLoi(null);
    setDangGui(true);
    try {
      onXong(await api.themTaiKhoan(tk));
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <Modal title="Thêm tài khoản" icon="userplus" rong onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="them-tai-khoan" disabled={dangGui}><Icon name="userplus" />Tạo tài khoản</button>
      </>}>
      <form id="them-tai-khoan" className="grid" style={{ gap: 16 }} onSubmit={gui} noValidate>
        {loi && <Note kind="w"><b>Chưa tạo được tài khoản:</b> {loi.message}</Note>}
        <div className="hai-o">
          <Field label="Tên đăng nhập" required autoComplete="off" placeholder="VD: bacsi.lan" hint="Viết liền, không dấu" {...o('username')} />
          <Field label="Họ tên" required autoComplete="off" {...o('full_name')} />
        </div>
        <div className="hai-o">
          <Field label="Mật khẩu" required type="password" autoComplete="new-password" hint="Tối thiểu 8 ký tự" {...o('password')} />
          <Field label="Nhập lại mật khẩu" required type="password" autoComplete="new-password" {...o('nhapLai')} />
        </div>
        <Select label="Nhóm người dùng" required options={nhom.map((n) => ({ value: n.MaNhom, label: TEN_NHOM[n.TenNhom] ?? n.TenNhom }))}
          hint={chon && `Được dùng: ${chon.quyen.join(', ') || 'chưa có chức năng nào'}`} {...o('MaNhom')} />
      </form>
    </Modal>
  );
}
