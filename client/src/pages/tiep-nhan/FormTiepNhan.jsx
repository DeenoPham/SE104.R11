import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Chip, Field, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { homNay } from '../../lib/ngay.js';
import HoSoFields, { HO_SO_TRONG } from './HoSoFields.jsx';
import TimBenhNhan from './TimBenhNhan.jsx';

export default function FormTiepNhan({ ngay, onDoiNgay, duLieu, onDaThem }) {
  const [hoSo, setHoSo] = useState(HO_SO_TRONG);
  const [loi, setLoi] = useState(null); // { message, fields }
  const [dangGui, setDangGui] = useState(false);
  const hoSoCu = Boolean(hoSo.MaBenhNhan); // đang dùng lại hồ sơ có sẵn
  const du = Boolean(duLieu) && duLieu.danhSach.length >= duLieu.toiDa;

  function dat(hoSoMoi) {
    setHoSo(hoSoMoi);
    setLoi(null);
  }

  async function gui(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      const bn = await api.themVaoDanhSach({ ...hoSo, NgayKham: ngay });
      setHoSo(HO_SO_TRONG);
      onDaThem(bn);
    } catch (err) {
      setLoi(err);
    } finally {
      setDangGui(false);
    }
  }

  return (
    <form className="card" onSubmit={gui} noValidate>
      <div className="hd"><h2>Tiếp nhận bệnh nhân</h2>{hoSoCu && <Chip kind="p">Hồ sơ cũ · BN-{hoSo.MaBenhNhan}</Chip>}</div>
      <div className="bd grid" style={{ gap: 16 }}>
        {du && <Note kind="w"><b>Đã đủ {duLieu.toiDa}/{duLieu.toiDa} bệnh nhân trong ngày (QĐ1).</b> Không thể thêm bệnh nhân.</Note>}
        {loi && !du && <Note kind="w"><b>Chưa thể thêm:</b> {loi.message}</Note>}

        <TimBenhNhan ngay={ngay} onChon={dat} />
        {hoSoCu && (
          <button type="button" className="btn sm" style={{ justifySelf: 'start' }} onClick={() => dat(HO_SO_TRONG)}>
            <Icon name="x" size={16} />Bỏ chọn, nhập hồ sơ mới
          </button>
        )}
        <div className="dash" />

        <HoSoFields hoSo={hoSo} onDoi={setHoSo} loi={loi?.fields} chiDoc={hoSoCu} />
        <Field label="Ngày khám" required type="date" min={homNay()} value={ngay} error={loi?.fields.NgayKham}
          onChange={(e) => { if (e.target.value) { onDoiNgay(e.target.value); setLoi(null); } }} />
        <button className="btn p lg" style={{ justifyContent: 'center' }} disabled={du || dangGui}>
          <Icon name="plus" />{dangGui ? 'Đang thêm…' : 'Thêm vào danh sách khám'}
        </button>
      </div>
    </form>
  );
}
