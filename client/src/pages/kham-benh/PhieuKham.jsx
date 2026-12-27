import { useId, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import TimThuoc from '../../components/TimThuoc.jsx';
import { MoTa, Note, Select } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';
import { hienNgay, homNay } from '../../lib/ngay.js';
import DonThuoc from './DonThuoc.jsx';

export default function PhieuKham({ benhNhan, danhMuc, phieu, onSua, onDaLuu, onLoi }) {
  const [loi, setLoi] = useState(null); // { message, fields }
  const [dangGui, setDangGui] = useState(false);
  const idTrieuChung = useId();

  // Sửa ô nào thì bỏ dấu đỏ của ô đó
  function sua(thayDoi, ...oDaSua) {
    onSua(thayDoi);
    if (!loi) return;
    const fields = { ...loi.fields };
    oDaSua.forEach((o) => delete fields[o]);
    const con = Object.keys(fields).length;
    setLoi(con ? { message: `Kiểm tra ${con} chỗ được đánh dấu đỏ.`, fields } : null);
  }

  async function luu(coIn) {
    setLoi(null);
    setDangGui(true);
    try {
      const kq = await api.lapPhieuKham({ ...phieu, MaDSKham: benhNhan.MaDSKham });
      await onDaLuu(kq, coIn);
    } catch (err) {
      setLoi(err);
      setDangGui(false);
      onLoi(); // tồn kho hoặc danh sách có thể vừa thay đổi, tải lại cho đúng
    }
  }

  const gia = (maThuoc) => danhMuc.thuoc.find((t) => t.MaThuoc === maThuoc)?.DonGiaBan ?? 0;
  const tienThuoc = phieu.DonThuoc.reduce((tong, t) => tong + gia(t.MaThuoc) * (Number(t.SoLuong) || 0), 0);

  return (
    <div className="paper">
      <div className="phieu" style={{ paddingBottom: 0 }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="hint"><b style={{ color: 'var(--ink)', fontSize: 'var(--label)' }}>PHÒNG MẠCH UIT</b><br />Khu phố 6, P. Linh Trung, TP. Thủ Đức</div>
          <div className="hint r">Mã lượt khám: <b className="code-id" style={{ color: 'var(--ink)' }}>#{benhNhan.MaDSKham}</b><br />Ngày khám: <b className="num" style={{ color: 'var(--ink)' }}>{hienNgay(homNay())}</b></div>
        </div>
        <h2 className="ttl" style={{ margin: '14px 0 18px' }}>PHIẾU KHÁM BỆNH & ĐƠN THUỐC</h2>

        <div className="bn-strip" aria-label="Thông tin bệnh nhân">
          <div><div className="k">Họ và tên</div><div className="v">{benhNhan.HoTen}</div></div>
          <div><div className="k">Giới tính</div><div className="v normal">{benhNhan.GioiTinh}</div></div>
          <div><div className="k">Năm sinh</div><div className="v normal num">{benhNhan.NamSinh} ({new Date().getFullYear() - benhNhan.NamSinh} tuổi)</div></div>
          <div><div className="k">Địa chỉ</div><div className="v normal">{benhNhan.DiaChi || '—'}</div></div>
        </div>
        <div className="hang" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <div className="f">
            <label htmlFor={idTrieuChung}>Triệu chứng</label>
            <textarea id={idTrieuChung} className={`in ${loi?.fields.TrieuChung ? 'err' : ''}`} rows={2} maxLength={1000}
              placeholder="Mô tả triệu chứng…" value={phieu.TrieuChung}
              onChange={(e) => sua({ TrieuChung: e.target.value }, 'TrieuChung')} />
            <MoTa error={loi?.fields.TrieuChung} />
          </div>
          <Select label="Loại bệnh dự đoán" required value={phieu.MaLoaiBenh} error={loi?.fields.MaLoaiBenh}
            options={danhMuc.loaiBenh.map((l) => ({ value: l.MaLoaiBenh, label: l.TenLoaiBenh }))}
            onChange={(e) => sua({ MaLoaiBenh: e.target.value }, 'MaLoaiBenh')} />
        </div>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap' }}>
          <h3 className="h3">Đơn thuốc</h3>
          <TimThuoc danhMuc={danhMuc} don={phieu.DonThuoc}
            onThem={(t) => sua({ DonThuoc: [...phieu.DonThuoc, { MaThuoc: t.MaThuoc, SoLuong: '', MaCachDung: '', NhaCungCap: t.NhaCungCap }] })} />
        </div>
      </div>

      <DonThuoc danhMuc={danhMuc} don={phieu.DonThuoc} loi={loi?.fields ?? {}} onSua={sua} />

      <div className="phieu" style={{ borderTop: '1px solid var(--line)' }}>
        {loi && <div style={{ marginBottom: 16 }}><Note kind="w"><b>Chưa lưu được phiếu khám:</b> {loi.message}</Note></div>}
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <div className="hint">Lưu xong, thuốc được trừ khỏi kho và phiếu không sửa lại được.</div>
          <div className="sp" />
          <div className="r" style={{ marginRight: 10 }}>
            <div className="hint">Tiền thuốc</div><div className="num total">{tien(tienThuoc)} đ</div>
          </div>
          <button type="button" className="btn lg" disabled={dangGui} onClick={() => luu(false)}><Icon name="save" />Lưu</button>
          <button type="button" className="btn p lg" disabled={dangGui} onClick={() => luu(true)}><Icon name="printer" />Lưu và in</button>
        </div>
      </div>
    </div>
  );
}
