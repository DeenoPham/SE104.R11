// Bản in báo cáo tháng: ?loai=doanh-thu (BM5.1) hoặc ?loai=thuoc (BM5.2)
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TrangIn from '../../components/TrangIn.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/AuthContext.jsx';
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';
import { phanTram } from './DoanhThu.jsx';

export default function InBaoCao() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const thang = params.get('thang');
  const nam = params.get('nam');
  const laThuoc = params.get('loai') === 'thuoc';
  const [bc, setBc] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.xemBaoCao(thang, nam)
      .then((d) => (d.daLap ? setBc(d) : setLoi(`Chưa lập báo cáo tháng ${thang}/${nam}.`)))
      .catch((e) => setLoi(e.message));
  }, [thang, nam]);

  return (
    <TrangIn ten={laThuoc ? 'Báo cáo sử dụng thuốc (BM5.2)' : 'Báo cáo doanh thu (BM5.1)'} sanSang={Boolean(bc)} loi={loi}
      dong={`/bao-cao${laThuoc ? '/thuoc' : ''}?thang=${thang}&nam=${nam}`}>
      {bc && (
        <>
          <h1>{laThuoc ? 'BÁO CÁO SỬ DỤNG THUỐC THEO THÁNG' : 'BÁO CÁO DOANH THU THEO THÁNG'}</h1>
          <div className="sub">Tháng: <b>{bc.thang}/{bc.nam}</b></div>
          {laThuoc ? (
            <table>
              <thead><tr><th>STT</th><th>Tên thuốc</th><th>Đơn vị tính</th><th>Số lượng</th><th>Số lần dùng</th></tr></thead>
              <tbody>
                {bc.thuoc.map((t, i) => (
                  <tr key={t.MaThuoc}><td className="c">{i + 1}</td><td>{t.TenThuoc}</td><td>{t.TenDVT}</td><td className="r">{tien(t.SoLuong)}</td><td className="r">{tien(t.SoLanDung)}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table>
              <thead><tr><th>STT</th><th>Ngày</th><th>Số bệnh nhân</th><th>Doanh thu</th><th>Tỷ lệ</th></tr></thead>
              <tbody>
                {bc.chiTiet.map((c, i) => (
                  <tr key={c.Ngay}><td className="c">{i + 1}</td><td className="c">{hienNgay(c.Ngay)}</td><td className="r">{c.SoBenhNhan}</td><td className="r">{tien(c.DoanhThu)}</td><td className="r">{phanTram(c.TyLe)}</td></tr>
                ))}
                <tr><td colSpan={2} className="r"><b>Tổng</b></td><td className="r"><b>{bc.SoBenhNhan}</b></td><td className="r"><b>{tien(bc.TongDoanhThu)}</b></td><td className="r"><b>100%</b></td></tr>
              </tbody>
            </table>
          )}
          <div className="sign"><div><b>Người lập báo cáo</b><i>(Ký, ghi rõ họ tên)</i>{user.full_name}</div></div>
        </>
      )}
    </TrangIn>
  );
}
