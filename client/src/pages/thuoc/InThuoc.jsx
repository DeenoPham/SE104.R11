// Bản in danh sách thuốc đang sử dụng (BM8)
import { useEffect, useState } from 'react';
import TrangIn from '../../components/TrangIn.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';

export default function InThuoc() {
  const [ds, setDs] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.dsThuoc().then((d) => setDs(d.danhSach.filter((t) => t.is_active))).catch((e) => setLoi(e.message));
  }, []);

  return (
    <TrangIn ten="Danh sách thuốc (BM8)" dong="/thuoc" sanSang={Boolean(ds)} loi={loi}>
      {ds && (
        <>
          <h1>DANH SÁCH THUỐC</h1>
          <table>
            <thead><tr><th>STT</th><th>Tên thuốc</th><th>Đơn vị tính</th><th>Đơn giá nhập</th><th>Đơn giá bán</th><th>Số lượng tồn</th></tr></thead>
            <tbody>
              {ds.map((t, i) => (
                <tr key={t.MaThuoc}>
                  <td className="c">{i + 1}</td><td>{t.TenThuoc}</td><td>{t.TenDVT}</td><td className="r">{tien(t.DonGiaNhap)}</td><td className="r">{tien(t.DonGiaBan)}</td><td className="r">{tien(t.SoLuongTon)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </TrangIn>
  );
}
