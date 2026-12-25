// Bản in hóa đơn thanh toán (BM4)
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import TrangIn from '../../components/TrangIn.jsx';
import { api } from '../../lib/api.js';
import { tien, tienBangChu } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';

export default function InHoaDon() {
  const { ma } = useParams();
  const [h, setH] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.layHoaDon(ma)
      .then((kq) => (kq.MaHoaDon ? setH(kq) : setLoi('Phiếu khám này chưa lập hóa đơn.')))
      .catch((e) => setLoi(e.message));
  }, [ma]);

  return (
    <TrangIn ten="Hóa đơn thanh toán (BM4)" dong={h ? `/hoa-don?ngay=${h.NgayKham}&phieu=${ma}` : '/hoa-don'} a5 sanSang={Boolean(h)} loi={loi}>
      {h && (
        <>
          <h1>HÓA ĐƠN THANH TOÁN</h1>
          <div className="sub">Số: HD-{h.MaHoaDon} · {h.DaThanhToan ? 'Đã thanh toán' : 'Chưa thanh toán'}</div>
          <div className="kvp">
            <span>Họ và tên:</span><b>{h.HoTen}</b><span>Ngày khám:</span><b>{hienNgay(h.NgayKham)}</b>
          </div>
          {h.DonThuoc.length > 0 && (
            <table>
              <thead><tr><th>Thuốc</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
              <tbody>
                {h.DonThuoc.map((t) => (
                  <tr key={t.MaThuoc}>
                    <td>{t.TenThuoc}</td><td className="c">{t.SoLuong}</td><td className="r">{tien(t.DonGia)}</td><td className="r">{tien(t.SoLuong * t.DonGia)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <table style={{ marginTop: 14 }}>
            <tbody>
              <tr><td>Tiền khám</td><td className="r">{tien(h.TienKham)} đ</td></tr>
              <tr><td>Tiền thuốc</td><td className="r">{tien(h.TienThuoc)} đ</td></tr>
              <tr><td><b>Tổng cộng</b></td><td className="r"><b>{tien(h.TongTien)} đ</b></td></tr>
            </tbody>
          </table>
          <p style={{ marginTop: 8, fontStyle: 'italic', fontSize: 12 }}>Bằng chữ: {tienBangChu(h.TongTien)}.</p>
          <div className="sign">
            <div><b>Người nộp tiền</b><i>(Ký, ghi rõ họ tên)</i>{h.HoTen}</div>
            <div><b>Người lập</b><i>(Ký, ghi rõ họ tên)</i>{h.TenNguoiLap}</div>
          </div>
        </>
      )}
    </TrangIn>
  );
}
