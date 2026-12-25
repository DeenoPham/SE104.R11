import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Field, Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';

// Hồ sơ và toàn bộ các lần khám của một bệnh nhân
export default function HoSo({ benhNhan: b, onDong }) {
  const [lichSu, setLichSu] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.lichSuKham(b.MaBenhNhan).then(setLichSu).catch((e) => setLoi(e.message));
  }, [b.MaBenhNhan]);

  const tienThuoc = (p) => p.DonThuoc.reduce((tong, t) => tong + t.SoLuong * t.DonGia, 0);
  return (
    <Modal title={b.HoTen} sub={`Mã bệnh nhân BN-${b.MaBenhNhan}${lichSu ? ` · ${lichSu.length} lần khám` : ''}`} phai onClose={onDong}
      footer={<button type="button" className="btn" onClick={onDong}>Đóng</button>}>
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
        <Field label="Giới tính" readOnly value={b.GioiTinh} />
        <Field label="Năm sinh" readOnly value={`${b.NamSinh} (${new Date().getFullYear() - b.NamSinh} tuổi)`} />
        <div style={{ gridColumn: '1 / -1' }}><Field label="Địa chỉ" readOnly value={b.DiaChi ?? ''} /></div>
      </div>
      <h3 className="h3" style={{ marginBottom: 14 }}>Lịch sử khám</h3>
      {loi && <Note kind="w">{loi}</Note>}
      <div className="tl">
        {lichSu?.map((p) => (
          <div key={p.MaPhieuKham} className={`it ${p.MaPhieuKham === b.MaPhieuKham ? 'on' : ''}`}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b className="num">{hienNgay(p.NgayKham)}</b><span className="chip p">{p.TenLoaiBenh}</span>
            </div>
            <div className="muted" style={{ margin: '4px 0 8px' }}>{p.TrieuChung}</div>
            <div className="row hint" style={{ justifyContent: 'space-between' }}>
              <span>{p.DonThuoc.length ? `${p.DonThuoc.length} loại thuốc · ${tien(tienThuoc(p))} đ` : 'Không kê thuốc'}</span>
              <Link to={`/tra-cuu/phieu/${p.MaPhieuKham}`} style={{ color: 'var(--cta)', fontWeight: 500 }}>Xem phiếu →</Link>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
