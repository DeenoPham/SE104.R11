import { useId, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import TimThuoc from '../../components/TimThuoc.jsx';
import { Field, MoTa, Note, Select } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { hienNgay, homNay } from '../../lib/ngay.js';
import DonThuoc from './DonThuoc.jsx';

// Phiếu khám bệnh theo mẫu BM2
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

  return (
    <div className="paper">
      <div className="phieu" style={{ paddingBottom: 0 }}>
        <h2 className="ttl" style={{ marginBottom: 18 }}>PHIẾU KHÁM BỆNH</h2>

        <div className="hang" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Field label="Họ tên" readOnly value={benhNhan.HoTen} />
          <Field label="Ngày khám" readOnly value={hienNgay(homNay())} />
        </div>
        <div className="hang" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="f">
            <label htmlFor={idTrieuChung}>Triệu chứng</label>
            <textarea id={idTrieuChung} className={`in ${loi?.fields.TrieuChung ? 'err' : ''}`} rows={2} maxLength={1000}
              placeholder="Mô tả triệu chứng…" value={phieu.TrieuChung}
              onChange={(e) => sua({ TrieuChung: e.target.value }, 'TrieuChung')} />
            <MoTa error={loi?.fields.TrieuChung} />
          </div>
          <Select label="Dự đoán loại bệnh" required value={phieu.MaLoaiBenh} error={loi?.fields.MaLoaiBenh}
            options={danhMuc.loaiBenh.map((l) => ({ value: l.MaLoaiBenh, label: l.TenLoaiBenh }))}
            onChange={(e) => sua({ MaLoaiBenh: e.target.value }, 'MaLoaiBenh')} />
        </div>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap' }}>
          <h3 className="h3">Đơn thuốc</h3>
          <TimThuoc danhMuc={danhMuc} don={phieu.DonThuoc}
            onThem={(t) => sua({ DonThuoc: [...phieu.DonThuoc, { MaThuoc: t.MaThuoc, SoLuong: '', MaCachDung: '' }] })} />
        </div>
      </div>

      <DonThuoc danhMuc={danhMuc} don={phieu.DonThuoc} loi={loi?.fields ?? {}} onSua={sua} />

      <div className="phieu" style={{ borderTop: '1px solid var(--line)' }}>
        {loi && <div style={{ marginBottom: 16 }}><Note kind="w"><b>Chưa lưu được phiếu khám:</b> {loi.message}</Note></div>}
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <div className="hint">Lưu xong, thuốc được trừ khỏi kho và phiếu không sửa lại được.</div>
          <div className="sp" />
          <button type="button" className="btn lg" disabled={dangGui} onClick={() => luu(false)}><Icon name="save" />Lưu</button>
          <button type="button" className="btn p lg" disabled={dangGui} onClick={() => luu(true)}><Icon name="printer" />Lưu và in</button>
        </div>
      </div>
    </div>
  );
}
