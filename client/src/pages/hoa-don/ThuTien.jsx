import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';

export default function ThuTien({ hoaDon: h, onDong, onXong, onLoi }) {
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);

  async function thu() {
    setLoi('');
    setDangGui(true);
    try {
      onXong(await api.thuTien(h.MaPhieuKham, h.TongTien));
    } catch (e) {
      setLoi(e.message);
      setDangGui(false);
      onLoi(); // tải lại để thấy số tiền và trạng thái mới nhất
    }
  }

  return (
    <Modal title="Xác nhận thanh toán" sub={h.MaHoaDon ? `Hóa đơn HD-${h.MaHoaDon}` : 'Hóa đơn sẽ được lập khi xác nhận'} icon="receipt" onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button type="button" className="btn p" onClick={thu} disabled={dangGui || h.DaThanhToan}>
          <Icon name="check" />Xác nhận thanh toán {tien(h.TongTien)} đ
        </button>
      </>}>
      {loi && <div style={{ marginBottom: 14 }}><Note kind="w">{loi}</Note></div>}
      <div className="c" style={{ padding: '6px 0 18px' }}>
        <div className="muted">Số tiền {h.HoTen} cần thanh toán</div>
        <div className="num" style={{ fontFamily: 'var(--fh)', fontSize: 40, fontWeight: 700, color: 'var(--cta)' }}>{tien(h.TongTien)} đ</div>
      </div>
      <div className="grid" style={{ gap: 10, padding: 16, border: '1px solid var(--line)', borderRadius: 12, marginBottom: 14 }}>
        <div className="dong-tien"><span className="muted">Tiền khám</span><b className="num">{tien(h.TienKham)} đ</b></div>
        <div className="dong-tien"><span className="muted">Tiền thuốc ({h.DonThuoc.length} loại)</span><b className="num">{tien(h.TienThuoc)} đ</b></div>
      </div>
      <Note>Hóa đơn đã thanh toán không thể xóa hay sửa.</Note>
    </Modal>
  );
}
