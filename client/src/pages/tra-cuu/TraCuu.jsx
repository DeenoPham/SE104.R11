// Màn Tra cứu bệnh nhân (BM3)
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import Tabs from '../../components/Tabs.jsx';
import { Empty, Field, Note, PageHead, Select } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { hienNgay, homNay } from '../../lib/ngay.js';
import { TAB_BENH_NHAN } from '../../lib/quyen.js';
import HoSo from './HoSo.jsx';

const TRONG = { ten: '', tuNgay: '', denNgay: '', loaiBenh: '', trieuChung: '' };

export default function TraCuu() {
  // Điều kiện đang áp dụng nằm trên thanh địa chỉ, nên xem phiếu rồi quay lại vẫn còn kết quả
  const [params, setParams] = useSearchParams();
  const diaChi = params.toString();
  const [loc, setLoc] = useState({ ...TRONG, ...Object.fromEntries(params) });
  const [loaiBenh, setLoaiBenh] = useState([]);
  const [kq, setKq] = useState(null); // { danhSach, conNua }
  const [loi, setLoi] = useState('');
  const [hoSo, setHoSo] = useState(null);

  useEffect(() => { api.loaiBenh().then(setLoaiBenh).catch((e) => setLoi(e.message)); }, []);

  useEffect(() => {
    let conDung = true;
    setLoc({ ...TRONG, ...Object.fromEntries(new URLSearchParams(diaChi)) });
    api.traCuu(Object.fromEntries(new URLSearchParams(diaChi)))
      .then((d) => { if (conDung) { setKq(d); setLoi(''); } })
      .catch((e) => { if (conDung) { setKq(null); setLoi(e.message); } });
    return () => { conDung = false; };
  }, [diaChi]);

  const o = (ten) => ({ value: loc[ten], onChange: (e) => setLoc({ ...loc, [ten]: e.target.value }) });
  const tim = (e) => {
    e.preventDefault();
    setParams(Object.fromEntries(Object.entries(loc).filter(([, gt]) => gt.trim())));
  };

  return (
    <>
      <PageHead title="Bệnh nhân" sub="Tra cứu lịch sử khám theo họ tên, ngày khám, loại bệnh, triệu chứng" />
      <Tabs ds={TAB_BENH_NHAN} />
      <form className="card" style={{ marginBottom: 20 }} onSubmit={tim}>
        <div className="bd loc">
          <Field label="Họ tên" icon="search" {...o('ten')} />
          <Field label="Từ ngày" type="date" max={loc.denNgay || homNay()} {...o('tuNgay')} />
          <Field label="Đến ngày" type="date" max={homNay()} {...o('denNgay')} />
          <Select label="Loại bệnh" chuaChon="Tất cả" options={loaiBenh.map((l) => ({ value: l.MaLoaiBenh, label: l.TenLoaiBenh }))} {...o('loaiBenh')} />
          <Field label="Triệu chứng" placeholder="VD: sốt, ho" {...o('trieuChung')} />
          <button className="btn p" style={{ height: 42 }}><Icon name="search" size={18} />Tìm</button>
        </div>
      </form>

      {loi && <Note kind="w">{loi}</Note>}
      {kq?.danhSach.length === 0 && (
        <div className="card">
          <Empty icon="search" title="Không tìm thấy lượt khám nào">
            <p>{diaChi ? 'Thử bỏ bớt điều kiện lọc hoặc kiểm tra chính tả.' : 'Chưa có phiếu khám nào được lưu.'}</p>
            {diaChi && <button className="btn" style={{ marginTop: 14 }} onClick={() => setParams({})}><Icon name="x" />Xóa bộ lọc</button>}
          </Empty>
        </div>
      )}
      {kq?.danhSach.length > 0 && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="hd">
            <div>
              <h2>{diaChi ? 'Kết quả' : 'Khám gần đây'}: {kq.danhSach.length} lượt khám</h2>
              {kq.conNua && <div className="hint">Còn nhiều hơn. Thêm điều kiện lọc để thấy đủ.</div>}
            </div>
            <Link className="btn sm" to={`/tra-cuu/in?${diaChi}`}><Icon name="printer" size={16} />In</Link>
          </div>
          <div className="scroll">
            <table>
              <thead><tr><th className="c">STT</th><th>Họ tên</th><th>Ngày khám</th><th>Loại bệnh</th><th>Triệu chứng</th><th aria-label="Thao tác" /></tr></thead>
              <tbody>
                {kq.danhSach.map((p, i) => (
                  <tr key={p.MaPhieuKham}>
                    <td className="c num">{i + 1}</td><td><b>{p.HoTen}</b></td><td className="num">{hienNgay(p.NgayKham)}</td>
                    <td><span className="chip p">{p.TenLoaiBenh}</span></td><td className="muted">{p.TrieuChung}</td>
                    <td>
                      <div className="row" style={{ justifyContent: 'flex-end', gap: 6 }}>
                        <button className="btn sm" onClick={() => setHoSo(p)}><Icon name="user" size={16} />Hồ sơ</button>
                        <Link className="btn sm" to={`/tra-cuu/phieu/${p.MaPhieuKham}`}><Icon name="eye" size={16} />Phiếu khám</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {hoSo && <HoSo benhNhan={hoSo} onDong={() => setHoSo(null)} />}
    </>
  );
}
