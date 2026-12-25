import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import HoSoFields from './HoSoFields.jsx';

export default function SuaHoSo({ benhNhan, onDong, onXong }) {
  const [hoSo, setHoSo] = useState(benhNhan);
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);

  async function luu(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      onXong(await api.suaBenhNhan(benhNhan.MaBenhNhan, hoSo));
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <Modal title="Sửa hồ sơ bệnh nhân" sub={`Mã bệnh nhân BN-${benhNhan.MaBenhNhan}`} icon="edit" onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="sua-ho-so" disabled={dangGui}><Icon name="save" />Lưu thay đổi</button>
      </>}>
      <form id="sua-ho-so" className="grid" style={{ gap: 16 }} onSubmit={luu} noValidate>
        {loi && <Note kind="w"><b>Chưa lưu được:</b> {loi.message}</Note>}
        <HoSoFields hoSo={hoSo} onDoi={setHoSo} loi={loi?.fields} />
        <Note>Thay đổi áp dụng cho hồ sơ bệnh nhân, mọi lượt khám cũ sẽ hiện thông tin mới.</Note>
      </form>
    </Modal>
  );
}
