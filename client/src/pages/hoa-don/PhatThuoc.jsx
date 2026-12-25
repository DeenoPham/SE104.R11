import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';

export default function PhatThuoc({ hoaDon: h, onDong, onXong }) {
  const [daLay, setDaLay] = useState([]); // mã các thuốc đã đối chiếu
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const du = daLay.length === h.DonThuoc.length;
  const doi = (ma) => setDaLay(daLay.includes(ma) ? daLay.filter((m) => m !== ma) : [...daLay, ma]);

  async function phat() {
    setDangGui(true);
    try {
      onXong(await api.phatThuoc(h.MaPhieuKham));
    } catch (e) {
      setLoi(e.message);
      setDangGui(false);
    }
  }

  return (
    <Modal title="Đối chiếu trước khi phát thuốc" sub={`${h.HoTen} · Phiếu khám PK-${h.MaPhieuKham}`} icon="pill" rong onClose={onDong}
      footer={<>
        <span className="hint" style={{ marginRight: 'auto' }}>{daLay.length}/{h.DonThuoc.length} thuốc đã đối chiếu</span>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button type="button" className="btn p" onClick={phat} disabled={!du || dangGui}><Icon name="pill" />Xác nhận đã phát</button>
      </>}>
      {loi && <div style={{ marginBottom: 14 }}><Note kind="w">{loi}</Note></div>}
      <p className="muted" style={{ marginBottom: 14 }}>Đánh dấu từng thuốc sau khi đã lấy đúng tên, đúng số lượng.</p>
      <div style={{ overflowX: 'auto', border: '1px solid var(--line)' }}>
        <table>
          <thead><tr><th aria-label="Đã lấy" /><th>Thuốc</th><th className="r">Số lượng</th><th>Cách dùng</th></tr></thead>
          <tbody>
            {h.DonThuoc.map((t) => (
              <tr key={t.MaThuoc}>
                <td>
                  <input type="checkbox" style={{ width: 20, height: 20, accentColor: 'var(--cta)' }} aria-label={`Đã lấy ${t.TenThuoc}`}
                    checked={daLay.includes(t.MaThuoc)} onChange={() => doi(t.MaThuoc)} />
                </td>
                <td><b>{t.TenThuoc}</b></td><td className="r num">{t.SoLuong} {t.TenDVT.toLowerCase()}</td><td>{t.TenCachDung}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
