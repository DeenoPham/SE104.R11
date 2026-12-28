// Báo cáo doanh thu theo tháng (BM5.1)
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';
import KhungBaoCao from './KhungBaoCao.jsx';

export const phanTram = (so) => `${so.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

export default function DoanhThu() {
  return (
    <KhungBaoCao loai="doanh-thu">
      {(bc) => {
        const soNgay = bc.chiTiet.length;
        const trungBinh = soNgay ? Math.round(bc.TongDoanhThu / soNgay) : 0;
        const maxDT = Math.max(1, ...bc.chiTiet.map((c) => c.DoanhThu));
        const caoNhat = bc.chiTiet.reduce((m, c) => (!m || c.DoanhThu > m.DoanhThu ? c : m), null);
        const maxTyLe = Math.max(1, ...bc.chiTiet.map((c) => c.TyLe));

        return (
          <>
            <div className="stats">
              <div className="stat">
                <div className="k">Tổng doanh thu tháng {bc.thang}/{bc.nam}</div>
                <div className="v num" style={{ color: 'var(--cta)' }}>{tien(bc.TongDoanhThu)} đ</div>
                <div className="s">{soNgay} ngày phát sinh doanh thu</div>
              </div>
              <div className="stat">
                <div className="k">Tổng số lượt khám</div>
                <div className="v num">{tien(bc.SoBenhNhan)}</div>
                <div className="s">
                  {soNgay ? `Trung bình ${(bc.SoBenhNhan / soNgay).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} lượt / ngày có khám` : 'Chưa có lượt khám'}
                </div>
              </div>
              <div className="stat">
                <div className="k">Trung bình ngày có khám</div>
                <div className="v num">{tien(trungBinh)} đ</div>
                <div className="s">
                  {caoNhat ? `Cao nhất: ${hienNgay(caoNhat.Ngay)} (${tien(caoNhat.DoanhThu)} đ)` : '—'}
                </div>
              </div>
            </div>

            {soNgay > 1 && (
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="hd">
                  <h2>Biểu đồ doanh thu theo ngày</h2>
                  <span className="hint num">Đỉnh ngày: {tien(maxDT)} đ</span>
                </div>
                <div className="chart-wrap" style={{ overflowX: 'auto' }}>
                  <div style={{ minWidth: soNgay * 32 }}>
                    <div className="bar-chart" role="img" aria-label={`Biểu đồ doanh thu tháng ${bc.thang}/${bc.nam}`}>
                      {bc.chiTiet.map((c) => {
                        const pct = Math.max(3, Math.round((c.DoanhThu / maxDT) * 100));
                        const laDinh = caoNhat && c.Ngay === caoNhat.Ngay;
                        return (
                          <div key={c.Ngay} className={`bar-col ${laDinh ? 'peak' : ''}`}
                            title={`${hienNgay(c.Ngay)}: ${tien(c.DoanhThu)} đ · ${c.SoBenhNhan} bệnh nhân (${phanTram(c.TyLe)})`}>
                            <div className="bar-fill" style={{ height: `${pct}%` }} />
                          </div>
                        );
                      })}
                    </div>
                    <div className="bar-lbls">
                      {bc.chiTiet.map((c) => (
                        <div key={c.Ngay} className="bar-lbl">{hienNgay(c.Ngay).slice(0, 5)}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="hd">
                <h2>BM5.1 · Báo cáo doanh thu theo tháng</h2>
                <span className="hint">Đơn vị tính: đồng</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr><th className="c">STT</th><th>Ngày khám</th><th className="r">Số bệnh nhân</th><th className="r">Doanh thu (đ)</th><th className="r">Tỷ lệ</th></tr>
                  </thead>
                  <tbody>
                    {bc.chiTiet.map((c, i) => (
                      <tr key={c.Ngay}>
                        <td className="c num muted">{i + 1}</td>
                        <td className="num">{hienNgay(c.Ngay)}</td>
                        <td className="r num">{c.SoBenhNhan}</td>
                        <td className="r num"><b>{tien(c.DoanhThu)}</b></td>
                        <td className="r num">
                          <div className="share-cell">
                            <span className="share-track" aria-hidden="true">
                              <i style={{ width: `${Math.max(4, (c.TyLe / maxTyLe) * 100)}%` }} />
                            </span>
                            <span className="muted" style={{ minWidth: 54 }}>{phanTram(c.TyLe)}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        );
      }}
    </KhungBaoCao>
  );
}
