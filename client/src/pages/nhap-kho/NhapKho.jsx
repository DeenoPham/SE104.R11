// Màn Nhập kho (BM7, QĐ7)
import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import TimThuoc from '../../components/TimThuoc.jsx';
import { Empty, Field, MoTa, Note, PageHead, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';
import { congThang, hienNgay, homNay } from '../../lib/ngay.js';
import XacNhanNhap from './XacNhanNhap.jsx';
import XemPhieuNhap from './XemPhieuNhap.jsx';

const laSoDuong = (gt) => Number.isInteger(Number(gt)) && Number(gt) > 0;

export default function NhapKho() {
  const [kho, setKho] = useState(null);
  const [ganDay, setGanDay] = useState([]);
  const [ngay, setNgay] = useState(homNay);
  const [nhaCungCap, setNhaCungCap] = useState('');
  const [ds, setDs] = useState([]); // [{ MaThuoc, SoLuongNhap, DonGiaNhap, HanSuDung }]
  const [loiO, setLoiO] = useState({});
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
  const dongMoi = (t) => ({ MaThuoc: t.MaThuoc, SoLuongNhap: '', DonGiaNhap: t.DonGiaNhap || '', HanSuDung: '' });
  const dong = ds.map((d) => ({ ...kho.danhSach.find((t) => t.MaThuoc === d.MaThuoc), ...d }));
  const tong = dong.reduce((t, d) => t + (Number(d.SoLuongNhap) || 0) * (Number(d.DonGiaNhap) || 0), 0);

  function suaO(ma, o, giaTri) {
    setDs(ds.map((d) => (d.MaThuoc === ma ? { ...d, [o]: giaTri } : d)));
    setLoiO({ ...loiO, [`${o}_${ma}`]: undefined });
  }

  function kiemTra() {
    const sai = {};
    const hanSomNhat = congThang(ngay, kho.hanDungToiThieu);
    if (!nhaCungCap.trim()) sai.NhaCungCap = 'Vui lòng nhập nhà cung cấp';
    for (const d of ds) {
      for (const o of ['SoLuongNhap', 'DonGiaNhap']) if (!laSoDuong(d[o])) sai[`${o}_${d.MaThuoc}`] = 'Phải lớn hơn 0';
      if (!d.HanSuDung) sai[`HanSuDung_${d.MaThuoc}`] = 'Chọn hạn sử dụng';
      else if (d.HanSuDung < hanSomNhat) sai[`HanSuDung_${d.MaThuoc}`] = `Từ ${hienNgay(hanSomNhat)} trở đi`;
    }
    setLoiO(sai);
    const soLoi = Object.keys(sai).length;
    setLoi(soLoi ? `Kiểm tra ${soLoi} chỗ được đánh dấu đỏ.` : '');
    if (!soLoi) setHopThoai('luu');
  }

  async function luu() {
    try {
      const kq = await api.lapPhieuNhap({ NgayNhap: ngay, NhaCungCap: nhaCungCap, ChiTiet: ds });
      setDs([]);
      setNhaCungCap('');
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
      <PageHead title="Nhập kho" sub="Lập phiếu nhập thuốc bổ sung vào kho" />
      {loi && <div style={{ marginBottom: 20 }}><Note kind="w">{loi}</Note></div>}
      {kho && (
        <div className="nhap">
          <div className="card">
            <div className="hd">
              <div><h2>Phiếu nhập thuốc</h2><div className="hint">Tồn kho tự cộng thêm ngay sau khi lưu</div></div>
            </div>
            <div className="nhap-dau">
              <Field label="Ngày nhập" required type="date" max={homNay()} value={ngay} error={loiO.NgayNhap}
                onChange={(e) => { if (e.target.value) { setNgay(e.target.value); setLoiO({ ...loiO, NgayNhap: undefined }); } }} />
              <Field label="Nhà cung cấp" required maxLength={255} autoComplete="off" value={nhaCungCap} error={loiO.NhaCungCap}
                onChange={(e) => { setNhaCungCap(e.target.value); setLoiO({ ...loiO, NhaCungCap: undefined }); }} />
            </div>

            <div className="nhap-bar">
              <TimThuoc danhMuc={danhMuc} don={ds} nhapKho onThem={(t) => setDs([...ds, dongMoi(t)])} />
              {ds.length > 0 && <span className="hint num">Đã chọn {ds.length} loại thuốc</span>}
            </div>

            {ds.length === 0 ? (
              <Empty icon="box" title="Phiếu nhập đang trống">Gõ tên thuốc ở ô tìm kiếm phía trên để thêm vào phiếu nhập.</Empty>
            ) : (
              <div className="don" style={{ borderTop: 0 }}>
                <table>
                  <thead>
                    <tr>
                      <th className="c">STT</th><th>Thuốc</th><th>Số lượng</th><th>Đơn giá nhập (đ)</th>
                      <th>Hạn sử dụng</th><th className="r">Thành tiền</th><th aria-label="Thao tác" />
                    </tr>
                  </thead>
                  <tbody>
                    {dong.map((d, i) => {
                      const coLoi = ['SoLuongNhap', 'DonGiaNhap', 'HanSuDung'].some((o) => loiO[`${o}_${d.MaThuoc}`]);
                      return (
                        <tr key={d.MaThuoc} className={coLoi ? 'has-err' : ''}>
                          <td className="c num muted">{i + 1}</td><td><b>{d.TenThuoc}</b><div className="hint num">{d.TenDVT} · Tồn: {tien(d.SoLuongTon)}</div></td>
                          {[['SoLuongNhap', 'Số lượng', 110], ['DonGiaNhap', 'Đơn giá', 130]].map(([o, nhan, rong]) => (
                            <td key={o}>
                              <input className={`in num r ${loiO[`${o}_${d.MaThuoc}`] ? 'err' : ''}`} style={{ width: rong }} type="number" min={1}
                                aria-label={`${nhan} ${d.TenThuoc}`} aria-invalid={Boolean(loiO[`${o}_${d.MaThuoc}`])} value={d[o]}
                                onChange={(e) => suaO(d.MaThuoc, o, e.target.value)} onWheel={(e) => e.currentTarget.blur()} />
                              <MoTa error={loiO[`${o}_${d.MaThuoc}`]} />
                            </td>
                          ))}
                          <td>
                            <input className={`in num ${loiO[`HanSuDung_${d.MaThuoc}`] ? 'err' : ''}`} style={{ width: 148 }} type="date" min={congThang(ngay, kho.hanDungToiThieu)}
                              aria-label={`Hạn sử dụng ${d.TenThuoc}`} aria-invalid={Boolean(loiO[`HanSuDung_${d.MaThuoc}`])} value={d.HanSuDung}
                              onChange={(e) => suaO(d.MaThuoc, 'HanSuDung', e.target.value)} />
                            <MoTa error={loiO[`HanSuDung_${d.MaThuoc}`]} />
                          </td>
                          <td className="r num"><b>{tien((Number(d.SoLuongNhap) || 0) * (Number(d.DonGiaNhap) || 0))}</b></td>
                          <td>
                            <button type="button" className="btn sm ico" title="Bỏ thuốc này" aria-label={`Bỏ ${d.TenThuoc}`}
                              onClick={() => setDs(ds.filter((x) => x.MaThuoc !== d.MaThuoc))}><Icon name="trash" size={16} /></button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="row" style={{ padding: '16px 20px', borderTop: '1px solid var(--line)', flexWrap: 'wrap', background: 'var(--bg)', borderRadius: '0 0 14px 14px' }}>
              <div className="hint">
                <div>Hạn sử dụng phải sau ngày nhập ít nhất {kho.hanDungToiThieu} tháng (QĐ7)</div>
                <div>Đơn giá bán cập nhật = đơn giá nhập × {tien(kho.tyLeGiaBan)} (QĐ4)</div>
              </div>
              <div className="sp" />
              <div className="r" style={{ marginRight: 12 }}><div className="hint">Tổng tiền</div><div className="num total" style={{ color: 'var(--cta)' }}>{tien(tong)} đ</div></div>
              <button className="btn p lg" disabled={ds.length === 0} onClick={kiemTra}><Icon name="save" size={18} />Lưu phiếu nhập</button>
            </div>
          </div>

          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="hd"><h2>Phiếu nhập gần đây</h2>{ganDay.length > 0 && <span className="chip n">{ganDay.length}</span>}</div>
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
      {hopThoai === 'luu' && <XacNhanNhap dong={dong} ngay={ngay} nhaCungCap={nhaCungCap.trim()} tong={tong} tyLe={kho.tyLeGiaBan} onDong={() => setHopThoai(null)} onLuu={luu} />}
      {typeof hopThoai === 'number' && <XemPhieuNhap ma={hopThoai} onDong={() => setHopThoai(null)} />}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
