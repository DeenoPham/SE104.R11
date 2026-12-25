// Bản in danh sách bệnh nhân (BM3), dùng đúng điều kiện đang lọc
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TrangIn from '../../components/TrangIn.jsx';
import { api } from '../../lib/api.js';
import { hienNgay } from '../../lib/ngay.js';

export default function InTraCuu() {
  const [params] = useSearchParams();
  const diaChi = params.toString();
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.traCuu(Object.fromEntries(new URLSearchParams(diaChi))).then(setKq).catch((e) => setLoi(e.message));
  }, [diaChi]);

  const tu = params.get('tuNgay');
  const den = params.get('denNgay');
  const khoang = [tu && `từ ${hienNgay(tu)}`, den && `đến ${hienNgay(den)}`].filter(Boolean).join(' ');
  return (
    <TrangIn ten="Danh sách bệnh nhân (BM3)" dong={`/tra-cuu?${diaChi}`} sanSang={Boolean(kq)} loi={loi}>
      {kq && (
        <>
          <h1>DANH SÁCH BỆNH NHÂN</h1>
          {khoang && <div className="sub">Khám {khoang}</div>}
          <table>
            <thead><tr><th>STT</th><th>Họ tên</th><th>Ngày khám</th><th>Loại bệnh</th><th>Triệu chứng</th></tr></thead>
            <tbody>
              {kq.danhSach.map((p, i) => (
                <tr key={p.MaPhieuKham}>
                  <td className="c">{i + 1}</td><td>{p.HoTen}</td><td className="c">{hienNgay(p.NgayKham)}</td><td>{p.TenLoaiBenh}</td><td>{p.TrieuChung}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ marginTop: 10 }}>Tổng số: <b>{kq.danhSach.length}</b> lượt khám{kq.conNua && ' (chỉ in các lượt gần nhất)'}.</p>
        </>
      )}
    </TrangIn>
  );
}
