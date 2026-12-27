// Báo cáo sử dụng thuốc (BM5.2)
import { tien } from '../../lib/chu.js';
import KhungBaoCao from './KhungBaoCao.jsx';

export default function SuDungThuoc() {
  return (
    <KhungBaoCao loai="thuoc">
      {(bc) => {
        const soLoai = bc.thuoc.length;
        const tongLan = bc.thuoc.reduce((t, x) => t + x.SoLanDung, 0);
        const nhieuNhat = bc.thuoc[0];
        const maxLan = Math.max(1, nhieuNhat?.SoLanDung ?? 1);

        return (
          <>
            {soLoai > 0 && (
              <div className="stats">
                <div className="stat">
                  <div className="k">Số loại thuốc đã kê</div>
                  <div className="v num" style={{ color: 'var(--cta)' }}>{soLoai}</div>
                  <div className="s">Có xuất hiện trong đơn thuốc tháng {bc.thang}/{bc.nam}</div>
                </div>
                <div className="stat">
                  <div className="k">Tổng số lượt kê thuốc</div>
                  <div className="v num">{tien(tongLan)}</div>
                  <div className="s">Tính trên các hóa đơn đã thanh toán</div>
                </div>
                <div className="stat">
                  <div className="k">Thuốc kê nhiều nhất</div>
                  <div className="v" style={{ fontSize: 20, marginTop: 10 }}>{nhieuNhat.TenThuoc}</div>
                  <div className="s num">{tien(nhieuNhat.SoLanDung)} lần · {tien(nhieuNhat.SoLuong)} {nhieuNhat.TenDVT.toLowerCase()}</div>
                </div>
              </div>
            )}

            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="hd">
                <h2>BM5.2 · Báo cáo sử dụng thuốc tháng {bc.thang}/{bc.nam}</h2>
                <span className="hint">Sắp xếp giảm dần theo số lần dùng</span>
              </div>
              {soLoai === 0 ? <div className="bd muted c">Tháng này không có đơn thuốc nào.</div> : (
                <div style={{ overflowX: 'auto' }}>
                  <table>
                    <thead>
                      <tr><th className="c">STT</th><th>Tên thuốc</th><th>Đơn vị tính</th><th className="r">Tổng số lượng</th><th className="r">Số lần dùng</th></tr>
                    </thead>
                    <tbody>
                      {bc.thuoc.map((t, i) => (
                        <tr key={t.MaThuoc}>
                          <td className="c num muted">{i + 1}</td>
                          <td><b>{t.TenThuoc}</b></td>
                          <td>{t.TenDVT}</td>
                          <td className="r num">{tien(t.SoLuong)}</td>
                          <td className="r num">
                            <div className="share-cell">
                              <span className="share-track" aria-hidden="true">
                                <i style={{ width: `${Math.max(5, (t.SoLanDung / maxLan) * 100)}%` }} />
                              </span>
                              <b style={{ minWidth: 36 }}>{tien(t.SoLanDung)}</b>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        );
      }}
    </KhungBaoCao>
  );
}
