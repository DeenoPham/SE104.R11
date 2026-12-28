// Bản in phiếu nhập thuốc (BM7)
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import TrangIn from '../../components/TrangIn.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';

export default function InPhieuNhap() {
  const { ma } = useParams();
  const [p, setP] = useState(null);
  const [loi, setLoi] = useState('');
  useEffect(() => { api.layPhieuNhap(ma).then(setP).catch((e) => setLoi(e.message)); }, [ma]);

  return (
    <TrangIn ten="Phiếu nhập thuốc (BM7)" dong="/nhap-kho" sanSang={Boolean(p)} loi={loi}>
      {p && (
        <>
          <h1>PHIẾU NHẬP THUỐC</h1>
          <div className="sub">Số: PN-{p.MaPhieuNhap}</div>
          <div className="kvp">
            <span>Ngày nhập:</span><b>{hienNgay(p.NgayNhap)}</b><span>Nhà cung cấp:</span><b>{p.NhaCungCap || '—'}</b>
          </div>
          <table>
            <thead><tr><th>STT</th><th>Thuốc</th><th>Số lượng</th><th>Đơn giá nhập</th><th>Hạn sử dụng</th><th>Thành tiền</th></tr></thead>
            <tbody>
              {p.ChiTiet.map((c, i) => (
                <tr key={c.MaThuoc}>
                  <td className="c">{i + 1}</td><td>{c.TenThuoc}</td><td className="r">{tien(c.SoLuongNhap)} {c.TenDVT.toLowerCase()}</td>
                  <td className="r">{tien(c.DonGiaNhap)}</td><td className="c">{c.HanSuDung ? hienNgay(c.HanSuDung) : '—'}</td><td className="r">{tien(c.SoLuongNhap * c.DonGiaNhap)}</td>
                </tr>
              ))}
              <tr><td colSpan={5} className="r"><b>Tổng tiền</b></td><td className="r"><b>{tien(p.TongTien)}</b></td></tr>
            </tbody>
          </table>
          <div className="sign">
            <div><b>Người giao hàng</b><i>(Ký, ghi rõ họ tên)</i></div>
            <div><b>Người lập phiếu</b><i>(Ký, ghi rõ họ tên)</i></div>
          </div>
        </>
      )}
    </TrangIn>
  );
}
