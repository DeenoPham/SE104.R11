import { useState } from 'react';
import Icon from './Icon.jsx';
import { Chip } from './ui.jsx';
import { boDau, tien } from '../lib/chu.js';

// Ô tìm thuốc, dùng khi kê đơn và khi nhập kho (nhapKho: cho chọn cả thuốc đã hết, hiện giá nhập).
// Cả danh mục chỉ khoảng 30 thuốc (QĐ2) nên lọc luôn trên trình duyệt. Enter: thêm thuốc đầu tiên.
export default function TimThuoc({ danhMuc, don, onThem, nhapKho = false }) {
  const [ten, setTen] = useState('');
  const tim = boDau(ten.trim());
  const ketQua = tim ? danhMuc.thuoc.filter((t) => boDau(t.TenThuoc).includes(tim)).slice(0, 6) : [];
  const daCo = (t) => don.some((d) => d.MaThuoc === t.MaThuoc);
  const themDuoc = (t) => (nhapKho || t.SoLuongTon > 0) && !daCo(t);

  function them(t) {
    onThem(t);
    setTen('');
  }
  function phim(e) {
    if (e.key === 'Escape') setTen('');
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault();
      const dau = ketQua.find(themDuoc);
      if (dau) them(dau);
    }
  }

  return (
    <div className="srch" style={{ width: 380, maxWidth: '100%' }} onKeyDown={phim}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setTen('')}>
      <Icon name="search" />
      <input className="in" aria-label={`Tìm thuốc để thêm vào ${nhapKho ? 'phiếu nhập' : 'đơn'}`} placeholder="Gõ tên thuốc để thêm…" autoComplete="off"
        value={ten} onChange={(e) => setTen(e.target.value)} />
      {tim && (
        <div className="dd" style={{ minWidth: 0 }}>
          {ketQua.map((t) => (
            <button key={t.MaThuoc} type="button" disabled={!themDuoc(t)} onClick={() => them(t)}>
              <div className="sp"><b>{t.TenThuoc}</b><div className="hint">{t.TenDVT} · {tien(nhapKho ? t.DonGiaNhap : t.DonGiaBan)} đ</div></div>
              {daCo(t) ? <Chip kind="n">{nhapKho ? 'Đã có' : 'Đã có trong đơn'}</Chip>
                : t.SoLuongTon === 0 ? <Chip kind="b">Hết thuốc</Chip>
                  : t.SoLuongTon <= danhMuc.nguongTonThap ? <Chip kind="warn">Còn {t.SoLuongTon}</Chip>
                    : <span className="hint num">Tồn {t.SoLuongTon}</span>}
            </button>
          ))}
          <div className="ddf">{ketQua.length ? 'Nhấn Enter để thêm thuốc đầu tiên' : 'Không có thuốc này trong danh mục đang sử dụng'}</div>
        </div>
      )}
    </div>
  );
}
