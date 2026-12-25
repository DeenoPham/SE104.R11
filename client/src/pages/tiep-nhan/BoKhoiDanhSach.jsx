import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { hienNgay } from '../../lib/ngay.js';

export default function BoKhoiDanhSach({ benhNhan, ngay, onDong, onXong }) {
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);

  async function bo() {
    setDangGui(true);
    try {
      await api.boKhoiDanhSach(benhNhan.MaDSKham);
      onXong(benhNhan);
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <Modal title={`Bỏ ${benhNhan.HoTen} khỏi danh sách khám?`} icon="alert" danger onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Không, giữ lại</button>
        <button type="button" className="btn d" onClick={bo} disabled={dangGui}><Icon name="x" />Bỏ khỏi danh sách</button>
      </>}>
      {loi && <div style={{ marginBottom: 12 }}><Note kind="w">{loi}</Note></div>}
      <p>Bệnh nhân sẽ bị xóa khỏi danh sách khám ngày {hienNgay(ngay)}. Hồ sơ bệnh nhân vẫn được giữ để lần sau tìm lại.</p>
    </Modal>
  );
}
