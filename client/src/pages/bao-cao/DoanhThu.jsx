// Báo cáo doanh thu theo tháng (BM5.1)
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';
import KhungBaoCao from './KhungBaoCao.jsx';

export const phanTram = (so) => `${so.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

export default function DoanhThu() {
  return (
    <KhungBaoCao loai="doanh-thu">
      {(bc) => (
        <>
          <div className="stats">
            <div className="stat"><div className="k">Tổng doanh thu tháng {bc.thang}/{bc.nam}</div><div className="v num" style={{ color: 'var(--cta)' }}>{tien(bc.TongDoanhThu)} đ</div></div>
            <div className="stat"><div className="k">Tổng số bệnh nhân</div><div className="v num">{bc.SoBenhNhan}</div></div>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="hd"><h2>BM5.1 · Báo cáo doanh thu theo tháng</h2></div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th className="c">STT</th><th>Ngày</th><th className="r">Số bệnh nhân</th><th className="r">Doanh thu</th><th className="r">Tỷ lệ</th></tr></thead>
                <tbody>
                  {bc.chiTiet.map((c, i) => (
                    <tr key={c.Ngay}>
                      <td className="c num muted">{i + 1}</td><td className="num">{hienNgay(c.Ngay)}</td><td className="r num">{c.SoBenhNhan}</td>
                      <td className="r num"><b>{tien(c.DoanhThu)}</b></td><td className="r num muted">{phanTram(c.TyLe)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </KhungBaoCao>
  );
}
