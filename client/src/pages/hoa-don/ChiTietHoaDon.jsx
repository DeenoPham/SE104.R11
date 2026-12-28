import Icon from '../../components/Icon.jsx';
import { Chip, Note } from '../../components/ui.jsx';
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';

export default function ChiTietHoaDon({ hoaDon: h, onIn, onThu, onPhat }) {
  const coThuoc = h.DonThuoc.length > 0;
  return (
    <div className="paper">
      <div className="phieu">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="hint"><b style={{ color: 'var(--ink)', fontSize: 'var(--label)' }}>PHÒNG MẠCH UIT</b><br />Khu phố 6, P. Linh Trung, TP. Thủ Đức</div>
          <div className="r">
            <div className="row" style={{ gap: 8 }}>
              {h.DaThanhToan ? <Chip kind="ok">Đã thanh toán</Chip> : <Chip kind="w">Chưa thanh toán</Chip>}
              {coThuoc && h.DaPhatThuoc && <Chip kind="ok">Đã phát thuốc</Chip>}
            </div>
            <div className="hint" style={{ marginTop: 6 }}>Mã hóa đơn: <b style={{ color: 'var(--ink)' }}>{h.MaHoaDon ? `HD-${h.MaHoaDon}` : 'chưa lập'}</b></div>
          </div>
        </div>
        <h2 className="ttl" style={{ margin: '16px 0 20px' }}>HÓA ĐƠN THANH TOÁN</h2>
        <div className="info-grid">
          <div className="info-item"><span>Họ và tên</span><b>{h.HoTen}</b></div>
          <div className="info-item"><span>Ngày khám</span><b className="num">{hienNgay(h.NgayKham)}</b></div>
          <div className="info-item"><span>Chẩn đoán</span><b>{h.TenLoaiBenh}</b></div>
          <div className="info-item"><span>Người lập</span><b>{h.TenNguoiLap ?? '—'}</b></div>
        </div>

        {!coThuoc ? (
          <Note>Bác sĩ không kê thuốc cho lượt khám này nên không có tiền thuốc (QĐ4).</Note>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Thuốc</th><th>Cách dùng</th><th className="r">Số lượng</th><th className="r">Đơn giá</th><th className="r">Thành tiền</th></tr></thead>
              <tbody>
                {h.DonThuoc.map((t) => (
                  <tr key={t.MaThuoc}>
                    <td><b>{t.TenThuoc}</b></td><td className="muted">{t.TenCachDung}</td>
                    <td className="r num">{t.SoLuong} {t.TenDVT.toLowerCase()}</td>
                    <td className="r num">{tien(t.DonGia)}</td><td className="r num">{tien(t.SoLuong * t.DonGia)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="grid" style={{ marginLeft: 'auto', maxWidth: 360, marginTop: 18, gap: 10 }}>
          <div className="dong-tien"><span className="muted">Tiền khám</span><b className="num">{tien(h.TienKham)} đ</b></div>
          <div className="dong-tien"><span className="muted">Tiền thuốc</span><b className="num">{tien(h.TienThuoc)} đ</b></div>
          <div className="dash" />
          <div className="dong-tien"><b>Tổng cộng</b><b className="num" style={{ fontSize: 'var(--h2)', color: 'var(--cta)' }}>{tien(h.TongTien)} đ</b></div>
        </div>
      </div>

      <div className="mf" style={{ flexWrap: 'wrap' }}>
        <div className="row hint" style={{ gap: 8, marginRight: 'auto' }}>
          <Icon name={h.DaPhatThuoc && coThuoc ? 'check' : 'pill'} size={16} />
          {!coThuoc ? 'Không kê thuốc' : h.DaPhatThuoc ? 'Đã phát thuốc' : 'Thuốc: chưa phát'}
        </div>
        <button className="btn lg" onClick={onIn}><Icon name="printer" />{h.MaHoaDon ? 'In hóa đơn' : 'Lập và in'}</button>
        {!h.DaThanhToan && <button className="btn p lg" onClick={onThu}><Icon name="check" />Thu tiền</button>}
        {h.DaThanhToan && coThuoc && !h.DaPhatThuoc && <button className="btn p lg" onClick={onPhat}><Icon name="pill" />Phát thuốc</button>}
      </div>
    </div>
  );
}
