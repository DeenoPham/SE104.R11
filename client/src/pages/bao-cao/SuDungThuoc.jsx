// Báo cáo sử dụng thuốc (BM5.2)
import { tien } from '../../lib/chu.js';
import KhungBaoCao from './KhungBaoCao.jsx';

export default function SuDungThuoc() {
  return (
    <KhungBaoCao loai="thuoc">
      {(bc) => (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="hd"><h2>BM5.2 · Báo cáo sử dụng thuốc tháng {bc.thang}/{bc.nam}</h2><span className="hint">Sắp xếp theo số lần dùng</span></div>
          {bc.thuoc.length === 0 ? <div className="bd muted c">Tháng này không có đơn thuốc nào.</div> : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr><th className="c">STT</th><th>Thuốc</th><th>Đơn vị tính</th><th className="r">Số lượng</th><th className="r">Số lần dùng</th></tr>
                </thead>
                <tbody>
                  {bc.thuoc.map((t, i) => (
                    <tr key={t.MaThuoc}>
                      <td className="c num">{i + 1}</td><td><b>{t.TenThuoc}</b></td><td>{t.TenDVT}</td><td className="r num">{tien(t.SoLuong)}</td>
                      <td className="r num"><b>{tien(t.SoLanDung)}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </KhungBaoCao>
  );
}
