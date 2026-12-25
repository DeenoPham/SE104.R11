// Bản in phiếu khám bệnh (BM2)
import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import TrangIn from '../../components/TrangIn.jsx';
import { api } from '../../lib/api.js';
import { hienNgay } from '../../lib/ngay.js';

export default function InPhieuKham() {
  const { ma } = useParams();
  const { state } = useLocation(); // { tu }: trang đã mở bản in, để nút Đóng quay về đó
  const [p, setP] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.layPhieuKham(ma).then(setP).catch((e) => setLoi(e.message));
  }, [ma]);

  return (
    <TrangIn ten="Phiếu khám bệnh (BM2)" dong={state?.tu ?? '/kham-benh'} a5 sanSang={Boolean(p)} loi={loi}>
      {p && (
        <>
          <h1>PHIẾU KHÁM BỆNH</h1>
          <div className="sub">Mã phiếu: PK-{p.MaPhieuKham}</div>
          <div className="kvp">
            <span>Họ tên:</span><b>{p.HoTen}</b><span>Ngày khám:</span><b>{hienNgay(p.NgayKham)}</b>
            <span>Giới tính:</span><span>{p.GioiTinh}</span><span>Năm sinh:</span><span>{p.NamSinh}</span>
          </div>
          <div className="kvp" style={{ gridTemplateColumns: 'auto 1fr' }}>
            <span>Triệu chứng:</span><span style={{ whiteSpace: 'pre-wrap' }}>{p.TrieuChung}</span>
            <span>Dự đoán loại bệnh:</span><b>{p.TenLoaiBenh}</b>
          </div>
          {p.DonThuoc.length === 0 ? <p style={{ marginTop: 12 }}>Không kê thuốc.</p> : (
            <table>
              <thead><tr><th>STT</th><th>Thuốc</th><th>Đơn vị</th><th>Số lượng</th><th>Cách dùng</th></tr></thead>
              <tbody>
                {p.DonThuoc.map((t, i) => (
                  <tr key={t.MaThuoc}>
                    <td className="c">{i + 1}</td><td>{t.TenThuoc}</td><td>{t.TenDVT}</td><td className="c">{t.SoLuong}</td><td>{t.TenCachDung}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="sign"><div><b>Bác sĩ khám</b><i>(Ký, ghi rõ họ tên)</i>{p.TenBacSi}</div></div>
        </>
      )}
    </TrangIn>
  );
}
