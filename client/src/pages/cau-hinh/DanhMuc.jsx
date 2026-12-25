import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Field, Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';

// Một danh mục (loại bệnh, cách dùng, đơn vị tính): xem, thêm, đổi tên, xóa
export default function DanhMuc({ dm, ds, toiDa, onXong }) {
  const [hopThoai, setHopThoai] = useState(null); // { loai: 'them' | 'sua' | 'xoa', muc }
  const nhan = dm.ten.toLowerCase();
  const dong = () => setHopThoai(null);
  const xong = (title, message) => { dong(); onXong(title, message); };

  return (
    <div className="card">
      <div className="hd">
        <div><h2>{dm.ten}</h2><div className="hint">{ds.length}/{toiDa} mục</div></div>
        <button className="btn sm" aria-label={`Thêm ${nhan}`} disabled={ds.length >= toiDa} onClick={() => setHopThoai({ loai: 'them' })}><Icon name="plus" size={16} />Thêm</button>
      </div>
      <div className="bd" style={{ padding: '6px 22px' }}>
        <ul className="cat">
          {ds.map((m) => (
            <li key={m.Ma}>
              <span>{m.Ten}</span>
              <span className="row" style={{ gap: 6, flex: 'none' }}>
                <button className="btn sm ico" title="Đổi tên" aria-label={`Đổi tên ${m.Ten}`} onClick={() => setHopThoai({ loai: 'sua', muc: m })}><Icon name="edit" size={16} /></button>
                <button className="btn sm ico" title="Xóa" aria-label={`Xóa ${m.Ten}`} onClick={() => setHopThoai({ loai: 'xoa', muc: m })}><Icon name="trash" size={16} /></button>
              </span>
            </li>
          ))}
        </ul>
      </div>
      {(hopThoai?.loai === 'them' || hopThoai?.loai === 'sua') && (
        <NhapTen dm={dm} nhan={nhan} muc={hopThoai.muc} onDong={dong}
          onXong={(ten) => xong(hopThoai.muc ? `Đã đổi tên ${nhan}` : `Đã thêm ${nhan}`, ten)} />
      )}
      {hopThoai?.loai === 'xoa' && (
        <XoaMuc dm={dm} nhan={nhan} muc={hopThoai.muc} onDong={dong}
          onDoiTen={() => setHopThoai({ loai: 'sua', muc: hopThoai.muc })} onXong={() => xong(`Đã xóa ${nhan}`, hopThoai.muc.Ten)} />
      )}
    </div>
  );
}

function NhapTen({ dm, nhan, muc, onDong, onXong }) {
  const [ten, setTen] = useState(muc?.Ten ?? '');
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);

  async function gui(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      const kq = muc ? await api.suaMuc(dm.loai, muc.Ma, ten) : await api.themMuc(dm.loai, ten);
      onXong(kq.Ten);
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <Modal title={muc ? `Đổi tên ${nhan}` : `Thêm ${nhan}`} icon={muc ? 'edit' : 'plus'} onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="nhap-ten" disabled={dangGui}>{muc ? 'Lưu' : 'Thêm'}</button>
      </>}>
      <form id="nhap-ten" className="grid" style={{ gap: 16 }} onSubmit={gui} noValidate>
        {loi && !loi.fields.Ten && <Note kind="w">{loi.message}</Note>}
        <Field label={`Tên ${nhan}`} required autoFocus value={ten} error={loi?.fields.Ten} onChange={(e) => setTen(e.target.value)} />
        {muc?.SoLanDung > 0 && <Note>Tên mới sẽ hiện ở cả {muc.SoLanDung} {dm.noiDung} đang dùng mục này.</Note>}
      </form>
    </Modal>
  );
}

function XoaMuc({ dm, nhan, muc, onDong, onDoiTen, onXong }) {
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);

  async function xoa() {
    setDangGui(true);
    try {
      await api.xoaMuc(dm.loai, muc.Ma);
      onXong();
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  if (muc.SoLanDung > 0) {
    return (
      <Modal title={`Không thể xóa “${muc.Ten}”`} icon="alert" danger onClose={onDong}
        footer={<>
          <button type="button" className="btn" onClick={onDong}>Đóng</button>
          <button type="button" className="btn p" onClick={onDoiTen}><Icon name="edit" />Đổi tên</button>
        </>}>
        <p>Mục này đang được dùng trong <b>{muc.SoLanDung} {dm.noiDung}</b>. Bạn có thể đổi tên thay vì xóa.</p>
      </Modal>
    );
  }
  return (
    <Modal title={`Xóa ${nhan} “${muc.Ten}”?`} icon="alert" danger onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Không, giữ lại</button>
        <button type="button" className="btn d" disabled={dangGui} onClick={xoa}><Icon name="trash" />Xóa</button>
      </>}>
      {loi && <div style={{ marginBottom: 12 }}><Note kind="w">{loi}</Note></div>}
      <p>Mục này chưa được dùng ở đâu nên xóa được. Không khôi phục lại được sau khi xóa.</p>
    </Modal>
  );
}
