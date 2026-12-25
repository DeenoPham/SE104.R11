// Bản in danh sách khám bệnh (BM1)
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TrangIn from '../../components/TrangIn.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/AuthContext.jsx';
import { hienNgay, homNay } from '../../lib/ngay.js';

export default function InDanhSach() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const ngay = params.get('ngay') ?? homNay();
  const [duLieu, setDuLieu] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.layDanhSachKham(ngay).then(setDuLieu).catch((e) => setLoi(e.message));
  }, [ngay]);

  return (
    <TrangIn ten="Danh sách khám bệnh (BM1)" dong={`/tiep-nhan?ngay=${ngay}`} sanSang={Boolean(duLieu)} loi={loi}>
      {duLieu && (
        <>
          <h1>DANH SÁCH KHÁM BỆNH</h1>
          <div className="sub">Ngày khám: <b>{hienNgay(ngay)}</b></div>
          <table>
            <thead><tr><th>STT</th><th>Họ tên</th><th>Giới tính</th><th>Năm sinh</th><th>Địa chỉ</th></tr></thead>
            <tbody>
              {duLieu.danhSach.map((b, i) => (
                <tr key={b.MaDSKham}>
                  <td className="c">{i + 1}</td><td>{b.HoTen}</td><td>{b.GioiTinh}</td><td className="c">{b.NamSinh}</td><td>{b.DiaChi}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ marginTop: 10 }}>Tổng số: <b>{duLieu.danhSach.length}</b> bệnh nhân (tối đa {duLieu.toiDa}).</p>
          <div className="sign"><div><b>Người lập danh sách</b><i>(Ký, ghi rõ họ tên)</i>{user.full_name}</div></div>
        </>
      )}
    </TrangIn>
  );
}
