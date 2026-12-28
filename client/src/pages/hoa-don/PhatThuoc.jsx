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
      <div className="tbl-wrap">
        <table>
          <thead><tr><th style={{ width: 44 }} className="c" aria-label="Đã lấy" /><th>Thuốc</th><th className="r">Số lượng</th><th>Cách dùng</th></tr></thead>
          <tbody>
            {h.DonThuoc.map((t) => {
              const chon = daLay.includes(t.MaThuoc);
              return (
                <tr key={t.MaThuoc} className={`check-row ${chon ? 'checked' : ''}`} onClick={() => doi(t.MaThuoc)}>
                  <td className="c" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" style={{ width: 18, height: 18, accentColor: 'var(--cta)', cursor: 'pointer' }} aria-label={`Đã lấy ${t.TenThuoc}`}
                      checked={chon} onChange={() => doi(t.MaThuoc)} />
                  </td>
                  <td><b>{t.TenThuoc}</b></td><td className="r num">{t.SoLuong} {t.TenDVT.toLowerCase()}</td><td>{t.TenCachDung}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
