import { Modal } from '../../components/ui.jsx';
import { hienNgay } from '../../lib/ngay.js';

// Xem một lần khám cũ. Chỉ để đọc, không ảnh hưởng phiếu đang viết.
export default function XemLanKham({ phieu: p, onDong }) {
  return (
    <Modal title={`Lần khám ngày ${hienNgay(p.NgayKham)}`} sub={`${p.HoTen} · Phiếu khám PK-${p.MaPhieuKham}`} icon="eye" rong onClose={onDong}
      footer={<button type="button" className="btn" onClick={onDong}>Đóng</button>}>
      <p style={{ marginBottom: 14 }}>
        Dự đoán loại bệnh: <b>{p.TenLoaiBenh}</b>{p.TrieuChung && ` · ${p.TrieuChung}`} · Bác sĩ {p.TenBacSi}
      </p>
      {p.DonThuoc.length === 0 ? <p className="muted">Lần khám này không kê thuốc.</p> : (
        <div style={{ overflowX: 'auto', border: '1px solid var(--line)' }}>
          <table>
            <thead><tr><th>Thuốc</th><th className="r">Số lượng</th><th>Cách dùng</th></tr></thead>
            <tbody>
              {p.DonThuoc.map((t) => (
                <tr key={t.MaThuoc}><td><b>{t.TenThuoc}</b></td><td className="r num">{t.SoLuong} {t.TenDVT.toLowerCase()}</td><td>{t.TenCachDung}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
