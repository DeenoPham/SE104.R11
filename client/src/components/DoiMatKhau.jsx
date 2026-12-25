import { useState } from 'react';
import { api } from '../lib/api.js';
import { Field, Modal, Note } from './ui.jsx';

// Người đang đăng nhập tự đổi mật khẩu của mình
export default function DoiMatKhau({ onDong }) {
  const [o, setO] = useState({ cu: '', moi: '', nhapLai: '' });
  const [loi, setLoi] = useState(null);
  const [xong, setXong] = useState(false);
  const [dangGui, setDangGui] = useState(false);
  const nhap = (ten) => ({ type: 'password', value: o[ten], onChange: (e) => setO({ ...o, [ten]: e.target.value }) });

  async function gui(e) {
    e.preventDefault();
    if (o.moi !== o.nhapLai) {
      setLoi({ fields: { nhapLai: 'Mật khẩu nhập lại không khớp' } });
      return;
    }
    setLoi(null);
    setDangGui(true);
    try {
      await api.doiMatKhau(o.cu, o.moi);
      setXong(true);
    } catch (err) {
      setLoi(err);
    }
    setDangGui(false);
  }

  return (
    <Modal title="Đổi mật khẩu" icon="key" onClose={onDong}
      footer={xong ? <button type="button" className="btn p" onClick={onDong}>Đóng</button> : <>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="doi-mat-khau" disabled={dangGui}>Đổi mật khẩu</button>
      </>}>
      {xong ? <Note icon="check">Đã đổi mật khẩu. Lần đăng nhập sau dùng mật khẩu mới.</Note> : (
        <form id="doi-mat-khau" className="grid" style={{ gap: 16 }} onSubmit={gui} noValidate>
          {loi?.message && <Note kind="w">{loi.message}</Note>}
          <Field label="Mật khẩu hiện tại" autoComplete="current-password" error={loi?.fields.matKhauCu} {...nhap('cu')} />
          <Field label="Mật khẩu mới" autoComplete="new-password" hint="Tối thiểu 8 ký tự" error={loi?.fields.matKhauMoi} {...nhap('moi')} />
          <Field label="Nhập lại mật khẩu mới" autoComplete="new-password" error={loi?.fields.nhapLai} {...nhap('nhapLai')} />
        </form>
      )}
    </Modal>
  );
}
