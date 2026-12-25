import { useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { api } from '../../lib/api.js';
import { hienNgay } from '../../lib/ngay.js';
import XemLanKham from './XemLanKham.jsx';

export default function LichSuKham({ benhNhan }) {
  const [lichSu, setLichSu] = useState(null);
  const [loi, setLoi] = useState('');
  const [dangXem, setDangXem] = useState(null); // lần khám đang mở trong hộp thoại

  useEffect(() => {
    let conDung = true; // chuyển sang bệnh nhân khác thì bỏ kết quả cũ
    api.lichSuKham(benhNhan.MaBenhNhan)
      .then((kq) => conDung && setLichSu(kq))
      .catch((e) => conDung && setLoi(e.message));
    return () => { conDung = false; };
  }, [benhNhan.MaBenhNhan]);

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="hd"><h2>Lịch sử khám</h2></div>
      {loi && <div className="bd hint">{loi}</div>}
      {lichSu?.length === 0 && <div className="bd hint c">Lần khám đầu tiên</div>}
      {lichSu?.length > 0 && (
        <>
          <div className="side-list" style={{ maxHeight: 360, overflowY: 'auto' }}>
            {lichSu.map((p) => (
              <button key={p.MaPhieuKham} onClick={() => setDangXem(p)}>
                <div className="sp">
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <b className="num">{hienNgay(p.NgayKham)}</b><span className="chip p">{p.TenLoaiBenh}</span>
                  </div>
                  <div className="hint">{[p.TrieuChung, p.DonThuoc.length ? `${p.DonThuoc.length} loại thuốc` : 'Không kê thuốc'].filter(Boolean).join(' · ')}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="hint row" style={{ padding: '12px 18px', gap: 8 }}><Icon name="eye" size={16} />Bấm vào một lần khám để xem chi tiết</div>
        </>
      )}
      {dangXem && <XemLanKham phieu={dangXem} onDong={() => setDangXem(null)} />}
    </div>
  );
}
