import { useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Chip, Field } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';

// Ô tìm bệnh nhân cũ, gõ tên thì hiện gợi ý bên dưới
export default function TimBenhNhan({ ngay, onChon }) {
  const [ten, setTen] = useState('');
  const [ketQua, setKetQua] = useState(null); // null = không hiện gợi ý
  const [loi, setLoi] = useState('');

  useEffect(() => {
    if (!ten.trim()) {
      setKetQua(null);
      return;
    }
    let conDung = true; // gõ tiếp thì bỏ kết quả của lần gõ trước
    const hen = setTimeout(() => {
      api.timBenhNhan(ten.trim(), ngay)
        .then((kq) => { if (conDung) { setKetQua(kq); setLoi(''); } })
        .catch((e) => { if (conDung) { setKetQua(null); setLoi(e.message); } });
    }, 250); // đợi ngừng gõ 0,25 giây mới hỏi server
    return () => { conDung = false; clearTimeout(hen); };
  }, [ten, ngay]);

  function chon({ MaBenhNhan, HoTen, GioiTinh, NamSinh, DiaChi }) {
    onChon({ MaBenhNhan, HoTen, GioiTinh, NamSinh, DiaChi });
    setTen('');
  }

  return (
    <div style={{ position: 'relative' }}
      onKeyDown={(e) => e.key === 'Escape' && setKetQua(null)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setKetQua(null)}>
      <Field label="Tìm bệnh nhân cũ" icon="search" placeholder="Nhập họ tên để dùng lại hồ sơ đã có" autoComplete="off"
        value={ten} onChange={(e) => setTen(e.target.value)} error={loi}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        hint="Nếu không có, điền thông tin bên dưới để tạo hồ sơ mới." />
      {ketQua && (
        <div className="dd" style={{ top: 74 }}>
          {ketQua.map((b) => (
            <button key={b.MaBenhNhan} type="button" disabled={b.DaCoTrongNgay} onClick={() => chon(b)}>
              <div className="av" style={{ width: 36, height: 36, fontSize: 14 }}>{b.HoTen.split(' ').pop()[0]}</div>
              <div className="sp"><b>{b.HoTen}</b><div className="hint">{[b.GioiTinh, b.NamSinh, b.DiaChi].filter(Boolean).join(' · ')}</div></div>
              {b.DaCoTrongNgay ? <Chip kind="n">Đã có trong DS</Chip> : <span className="hint">{b.SoLanKham} lần khám</span>}
            </button>
          ))}
          <div className="ddf"><Icon name="userplus" size={16} />Không thấy? Điền thông tin bên dưới để tạo hồ sơ mới</div>
        </div>
      )}
    </div>
  );
}
