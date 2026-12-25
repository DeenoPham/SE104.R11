// Màn Nhập kho (BM7, QĐ7)
import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import TimThuoc from '../../components/TimThuoc.jsx';
import { Empty, Field, MoTa, Note, PageHead, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';
import { hienNgay, homNay } from '../../lib/ngay.js';
import XacNhanNhap from './XacNhanNhap.jsx';
import XemPhieuNhap from './XemPhieuNhap.jsx';

const laSoDuong = (gt) => Number.isInteger(Number(gt)) && Number(gt) > 0;

export default function NhapKho() {
  const [kho, setKho] = useState(null);
  const [ganDay, setGanDay] = useState([]);
  const [ngay, setNgay] = useState(homNay);
  const [ds, setDs] = useState([]); // [{ MaThuoc, SoLuongNhap, DonGiaNhap }]
  const [loiO, setLoiO] = useState({}); // lỗi từng ô, ví dụ { SoLuongNhap_3: 'Phải lớn hơn 0' }
  const [loi, setLoi] = useState('');
  const [hopThoai, setHopThoai] = useState(null); // 'luu' hoặc mã phiếu nhập đang xem
  const [thongBao, setThongBao] = useState(null);

  const tai = useCallback(async () => {
    try {
      const [thuoc, phieu] = await Promise.all([api.dsThuoc(), api.dsPhieuNhap()]);
      setKho(thuoc);
      setGanDay(phieu);
    } catch (e) {
      setLoi(e.message);
    }
  }, []);
  useEffect(() => { tai(); }, [tai]);

  const danhMuc = kho && { ...kho, thuoc: kho.danhSach.filter((t) => t.is_active) };
  const dongMoi = (t) => ({ MaThuoc: t.MaThuoc, SoLuongNhap: '', DonGiaNhap: t.DonGiaNhap || '' });
  // Ghép thông tin thuốc vào từng dòng để hiển thị
  const dong = ds.map((d) => ({ ...kho.danhSach.find((t) => t.MaThuoc === d.MaThuoc), ...d }));
  const tong = dong.reduce((t, d) => t + (Number(d.SoLuongNhap) || 0) * (Number(d.DonGiaNhap) || 0), 0);

  function suaO(ma, o, giaTri) {
    setDs(ds.map((d) => (d.MaThuoc === ma ? { ...d, [o]: giaTri } : d)));
    setLoiO({ ...loiO, [`${o}_${ma}`]: undefined });
  }

  function kiemTra() {
    const sai = {};
    for (const d of ds) {
      for (const o of ['SoLuongNhap', 'DonGiaNhap']) if (!laSoDuong(d[o])) sai[`${o}_${d.MaThuoc}`] = 'Phải lớn hơn 0';
    }
    setLoiO(sai);
    const soLoi = Object.keys(sai).length;
    setLoi(soLoi ? `Kiểm tra ${soLoi} chỗ được đánh dấu đỏ.` : '');
    if (!soLoi) setHopThoai('luu');
  }

  async function luu() {
    try {
      const kq = await api.lapPhieuNhap({ NgayNhap: ngay, ChiTiet: ds });
      setDs([]);
      setNgay(homNay());
      setThongBao({ id: kq.MaPhieuNhap, title: `Đã lưu phiếu nhập PN-${kq.MaPhieuNhap}`, message: `${kq.SoLoai} loại thuốc · ${tien(kq.TongTien)} đ. Tồn kho đã được cộng thêm.` });
    } catch (e) {
      setLoi(e.message);
      setLoiO(e.fields);
    }
    setHopThoai(null);
    tai();
  }

  return (
    <>
      <PageHead title="Nhập kho" sub="Lập phiếu nhập thuốc vào kho" />
      {loi && <div style={{ marginBottom: 22 }}><Note kind="w">{loi}</Note></div>}
      {kho && (
        <div className="nhap">
          <div className="card">
            <div className="hd">
              <div><h2>Phiếu nhập mới</h2><div className="hint">Tồn kho tự cộng thêm khi lưu</div></div>
              <Field label="Ngày nhập" type="date" max={homNay()} value={ngay} error={loiO.NgayNhap}
                onChange={(e) => { if (e.target.value) { setNgay(e.target.value); setLoiO({ ...loiO, NgayNhap: undefined }); } }} />
            </div>
            {ds.length === 0 ? (
              <Empty icon="box" title="Phiếu nhập đang trống">Gõ tên thuốc cần nhập ở ô bên dưới để thêm.</Empty>
            ) : (
              <div className="don" style={{ borderTop: 0 }}>
                <table>
                  <thead>
                    <tr>
                      <th className="c">#</th><th>Thuốc</th><th>ĐVT</th><th className="r">Tồn hiện tại</th><th>Số lượng nhập</th>
                      <th>Đơn giá nhập</th><th className="r">Thành tiền</th><th aria-label="Thao tác" />
                    </tr>
                  </thead>
                  <tbody>
                    {dong.map((d, i) => (
                      <tr key={d.MaThuoc}>
                        <td className="c num">{i + 1}</td><td><b>{d.TenThuoc}</b></td><td>{d.TenDVT}</td><td className="r num muted">{tien(d.SoLuongTon)}</td>
                        {[['SoLuongNhap', 'Số lượng', 110], ['DonGiaNhap', 'Đơn giá', 130]].map(([o, nhan, rong]) => (
                          <td key={o}>
                            <input className={`in num r ${loiO[`${o}_${d.MaThuoc}`] ? 'err' : ''}`} style={{ width: rong }} type="number" min={1}
                              aria-label={`${nhan} ${d.TenThuoc}`} aria-invalid={Boolean(loiO[`${o}_${d.MaThuoc}`])} value={d[o]}
                              onChange={(e) => suaO(d.MaThuoc, o, e.target.value)} onWheel={(e) => e.currentTarget.blur()} />
                            <MoTa error={loiO[`${o}_${d.MaThuoc}`]} />
                          </td>
                        ))}
                        <td className="r num"><b>{tien((Number(d.SoLuongNhap) || 0) * (Number(d.DonGiaNhap) || 0))}</b></td>
                        <td>
                          <button type="button" className="btn sm ico" title="Bỏ thuốc này" aria-label={`Bỏ ${d.TenThuoc}`}
                            onClick={() => setDs(ds.filter((x) => x.MaThuoc !== d.MaThuoc))}><Icon name="trash" size={16} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="row" style={{ padding: '14px 22px', flexWrap: 'wrap' }}>
              <TimThuoc danhMuc={danhMuc} don={ds} nhapKho onThem={(t) => setDs([...ds, dongMoi(t)])} />
            </div>
            <div className="row" style={{ padding: '18px 22px', borderTop: '1px solid var(--line)', flexWrap: 'wrap' }}>
              <span className="hint">Đơn giá bán sẽ cập nhật = đơn giá nhập × {tien(kho.tyLeGiaBan)} (QĐ4)</span>
              <div className="sp" />
              <div className="r" style={{ marginRight: 12 }}><div className="hint">Tổng tiền nhập</div><div className="num total">{tien(tong)} đ</div></div>
              <button className="btn p lg" disabled={ds.length === 0} onClick={kiemTra}><Icon name="save" />Lưu phiếu nhập</button>
            </div>
          </div>

          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="hd"><h2>Phiếu nhập gần đây</h2></div>
            {ganDay.length === 0 && <div className="bd hint c">Chưa có phiếu nhập nào</div>}
            <div className="side-list">
              {ganDay.map((p) => (
                <button key={p.MaPhieuNhap} onClick={() => setHopThoai(p.MaPhieuNhap)}>
                  <div className="sp"><b>PN-{p.MaPhieuNhap}</b><div className="hint">{hienNgay(p.NgayNhap)} · {p.SoLoai} loại thuốc</div></div>
                  <b className="num">{tien(p.TongTien)} đ</b>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {hopThoai === 'luu' && <XacNhanNhap dong={dong} ngay={ngay} tong={tong} tyLe={kho.tyLeGiaBan} onDong={() => setHopThoai(null)} onLuu={luu} />}
      {typeof hopThoai === 'number' && <XemPhieuNhap ma={hopThoai} onDong={() => setHopThoai(null)} />}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
