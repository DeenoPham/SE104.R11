// Màn Tra cứu thuốc (BM8). Quản trị viên còn thêm thuốc và đổi đơn giá (QĐ2, QĐ4)
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Chip, Empty, Field, Note, PageHead, Select, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/AuthContext.jsx';
import { boDau, tien } from '../../lib/chu.js';
import { QUYEN } from '../../lib/quyen.js';
import SuaThuoc from './SuaThuoc.jsx';
import ThemThuoc from './ThemThuoc.jsx';
import { TINH_TRANG, tinhTrang } from './tinhTrang.js';

export default function Thuoc() {
  const duocSua = useAuth().coQuyen(QUYEN.QUY_DINH);
  const [duLieu, setDuLieu] = useState(null);
  const [ten, setTen] = useState('');
  const [donVi, setDonVi] = useState('');
  const [hopThoai, setHopThoai] = useState(null); // { loai: 'them', ten } hoặc { loai: 'sua', thuoc }
  const [loi, setLoi] = useState('');
  const [thongBao, setThongBao] = useState(null);

  const tai = useCallback(() => api.dsThuoc().then((d) => { setDuLieu(d); setLoi(''); }).catch((e) => setLoi(e.message)), []);
  useEffect(() => { tai(); }, [tai]);

  function xong(title, message) {
    setHopThoai(null);
    setThongBao({ id: Date.now(), title, message });
    tai();
  }

  const ds = duLieu?.danhSach ?? [];
  const dangDung = ds.filter((t) => t.is_active).length;
  const hienRa = ds.filter((t) => boDau(t.TenThuoc).includes(boDau(ten.trim()))
    && (!donVi || t.MaDVT === Number(donVi)));
  const moThem = (tenMoi = '') => setHopThoai({ loai: 'them', ten: tenMoi });

  return (
    <>
      <PageHead title="Tra cứu thuốc" sub={duLieu && `${dangDung}/${duLieu.soLoaiThuocToiDa} loại thuốc đang sử dụng`}>
        <Link className="btn" to="/thuoc/in"><Icon name="printer" />In danh sách</Link>
        {duocSua && <button className="btn p" onClick={() => moThem()} disabled={!duLieu}><Icon name="plus" />Thêm thuốc</button>}
      </PageHead>
      {loi && <div style={{ marginBottom: 22 }}><Note kind="w">{loi}</Note></div>}
      {duLieu && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="bd loc hai">
              <Field label="Tên thuốc" icon="search" value={ten} onChange={(e) => setTen(e.target.value)} />
              <Select label="Đơn vị tính" chuaChon="Tất cả" value={donVi} onChange={(e) => setDonVi(e.target.value)}
                options={duLieu.donViTinh.map((d) => ({ value: d.MaDVT, label: d.TenDVT }))} />
            </div>
          </div>

          {hienRa.length === 0 ? (
            <div className="card">
              <Empty icon="pill" title="Không tìm thấy thuốc nào">
                <p>Thử đổi tên hoặc bỏ bớt điều kiện lọc.</p>
                {duocSua && ten.trim() && (
                  <button className="btn p" style={{ marginTop: 14 }} onClick={() => moThem(ten.trim())}><Icon name="plus" />Thêm thuốc “{ten.trim()}”</button>
                )}
              </Empty>
            </div>
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th className="c">STT</th><th>Tên thuốc</th><th>Đơn vị tính</th><th className="r">Đơn giá nhập</th>
                      <th className="r">Đơn giá bán</th><th className="r">Số lượng tồn</th><th>Tình trạng</th>{duocSua && <th aria-label="Thao tác" />}
                    </tr>
                  </thead>
                  <tbody>
                    {hienRa.map((t, i) => {
                      const [kind, nhan] = TINH_TRANG[tinhTrang(t, duLieu.nguongTonThap)];
                      const mauTon = kind === 'b' ? 'var(--err)' : kind === 'warn' ? 'var(--warn)' : undefined;
                      return (
                        <tr key={t.MaThuoc} className={t.is_active ? '' : 'mo'}>
                          <td className="c num muted">{i + 1}</td><td><b>{t.TenThuoc}</b></td><td>{t.TenDVT}</td>
                          <td className="r num muted">{tien(t.DonGiaNhap)}</td><td className="r num"><b>{tien(t.DonGiaBan)}</b></td>
                          <td className="r num"><b style={{ color: mauTon }}>{tien(t.SoLuongTon)}</b></td>
                          <td><Chip kind={kind}>{nhan}</Chip></td>
                          {duocSua && (
                            <td className="r">
                              <button className="btn sm" aria-label={`Sửa ${t.TenThuoc}`} onClick={() => setHopThoai({ loai: 'sua', thuoc: t })}><Icon name="edit" size={16} />Sửa</button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
      {hopThoai?.loai === 'them' && (
        <ThemThuoc tenBanDau={hopThoai.ten} duLieu={duLieu} soDangDung={dangDung} onDong={() => setHopThoai(null)}
          onXong={(t) => { setTen(''); xong('Đã thêm thuốc', `${t.TenThuoc} · tồn kho 0, lập phiếu nhập để có hàng.`); }} />
      )}
      {hopThoai?.loai === 'sua' && (
        <SuaThuoc thuoc={hopThoai.thuoc} donViTinh={duLieu.donViTinh} onDong={() => setHopThoai(null)}
          onXong={(t) => xong('Đã lưu thay đổi', t.TenThuoc)} />
      )}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
