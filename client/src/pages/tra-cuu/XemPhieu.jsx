// Xem lại một phiếu khám đã lưu, kèm hóa đơn
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Chip, Note, PageHead } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';

export default function XemPhieu() {
  const { ma } = useParams();
  const navigate = useNavigate();
  const [p, setP] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.layHoaDon(ma).then(setP).catch((e) => setLoi(e.message));
  }, [ma]);

  return (
    <>
      <PageHead title={`Phiếu khám PK-${ma}`} sub={p && `${p.HoTen} · khám ngày ${hienNgay(p.NgayKham)}`}>
        <button className="btn" onClick={() => (window.history.state?.idx ? navigate(-1) : navigate('/tra-cuu'))}>Quay lại</button>
        {p && <Link className="btn p" to={`/kham-benh/in/${ma}`} state={{ tu: `/tra-cuu/phieu/${ma}` }}><Icon name="printer" />In phiếu</Link>}
      </PageHead>
      {loi && <Note kind="w">{loi}</Note>}
      {p && (
        <div className="hai-cot">
          <div className="card">
            <div className="hd"><h2>Hóa đơn {p.MaHoaDon && `HD-${p.MaHoaDon}`}</h2>{p.DaThanhToan ? <Chip kind="ok">Đã thanh toán</Chip> : <Chip kind="w">Chưa thanh toán</Chip>}</div>
            <div className="bd grid" style={{ gap: 10 }}>
              <div className="dong-tien"><span className="muted">Tiền khám</span><b className="num">{tien(p.TienKham)} đ</b></div>
              <div className="dong-tien"><span className="muted">Tiền thuốc</span><b className="num">{tien(p.TienThuoc)} đ</b></div>
              <div className="dash" />
              <div className="dong-tien"><b>Tổng</b><b className="total num" style={{ color: 'var(--cta)' }}>{tien(p.TongTien)} đ</b></div>
              <div className="hint">{p.TenNguoiLap ? `Người lập: ${p.TenNguoiLap}` : 'Chưa lập hóa đơn, số tiền là tạm tính.'}</div>
            </div>
          </div>
          <div className="paper phieu">
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div className="hint"><b style={{ color: 'var(--ink)', fontSize: 'var(--label)' }}>PHÒNG MẠCH UIT</b><br />Khu phố 6, P. Linh Trung, TP. Thủ Đức</div>
              {p.DonThuoc.length > 0 && (p.DaPhatThuoc ? <Chip kind="ok">Đã phát thuốc</Chip> : <Chip kind="n">Chưa phát thuốc</Chip>)}
            </div>
            <h2 className="ttl" style={{ margin: '16px 0 20px' }}>PHIẾU KHÁM BỆNH</h2>
            <div className="info-grid">
              <div className="info-item"><span>Họ và tên</span><b>{p.HoTen}</b></div>
              <div className="info-item"><span>Giới tính / Năm sinh</span><b className="num">{p.GioiTinh} · {p.NamSinh}</b></div>
              <div className="info-item"><span>Bác sĩ khám</span><b>{p.TenBacSi}</b></div>
              <div className="info-item"><span>Dự đoán loại bệnh</span><b>{p.TenLoaiBenh}</b></div>
              <div className="info-item" style={{ gridColumn: '1 / -1', justifyContent: 'flex-start', gap: 16 }}>
                <span>Triệu chứng</span>
                <span style={{ textAlign: 'left', whiteSpace: 'pre-wrap', color: 'var(--ink)' }}>{p.TrieuChung || '—'}</span>
              </div>
            </div>
            {p.DonThuoc.length === 0 ? <Note>Lần khám này không kê thuốc.</Note> : (
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr><th className="c">STT</th><th>Thuốc</th><th>Đơn vị</th><th className="r">Số lượng</th><th>Cách dùng</th><th className="r">Đơn giá lúc kê</th><th className="r">Thành tiền</th></tr>
                  </thead>
                  <tbody>
                    {p.DonThuoc.map((t, i) => (
                      <tr key={t.MaThuoc}>
                        <td className="c num">{i + 1}</td><td><b>{t.TenThuoc}</b></td><td>{t.TenDVT}</td><td className="r num">{t.SoLuong}</td>
                        <td>{t.TenCachDung}</td><td className="r num">{tien(t.DonGia)}</td><td className="r num">{tien(t.SoLuong * t.DonGia)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
