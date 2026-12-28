import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';

export default function XemPhieuNhap({ ma, onDong }) {
  const [p, setP] = useState(null);
  const [loi, setLoi] = useState('');
  useEffect(() => { api.layPhieuNhap(ma).then(setP).catch((e) => setLoi(e.message)); }, [ma]);

  return (
    <Modal title={`Phiếu nhập PN-${ma}`} sub={p && `${p.SoLoai} loại thuốc`} phai onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Đóng</button>
        <Link className="btn p" to={`/nhap-kho/in/${ma}`}><Icon name="printer" />In phiếu nhập</Link>
      </>}>
      {loi && <Note kind="w">{loi}</Note>}
      {p && (
        <>
          <div className="info-grid">
            <div className="info-item ca-hang"><span>Ngày nhập</span><b className="num">{hienNgay(p.NgayNhap)}</b></div>
            <div className="info-item ca-hang"><span>Nhà cung cấp</span><b>{p.NhaCungCap || '—'}</b></div>
          </div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Thuốc</th><th className="r">Số lượng</th><th className="r">Đơn giá nhập</th><th className="r">Thành tiền</th></tr></thead>
              <tbody>
                {p.ChiTiet.map((c) => (
                  <tr key={c.MaThuoc}>
                    <td><b>{c.TenThuoc}</b><div className="hint num">Hạn sử dụng: {c.HanSuDung ? hienNgay(c.HanSuDung) : '—'}</div></td><td className="r num">{tien(c.SoLuongNhap)} {c.TenDVT.toLowerCase()}</td>
                    <td className="r num">{tien(c.DonGiaNhap)}</td><td className="r num">{tien(c.SoLuongNhap * c.DonGiaNhap)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="dong-tien" style={{ margin: '18px 0' }}><span className="muted">Tổng tiền</span><b className="total num">{tien(p.TongTien)} đ</b></div>
          <Note>Phiếu nhập đã lưu không sửa được vì đã cộng vào tồn kho.</Note>
        </>
      )}
    </Modal>
  );
}
