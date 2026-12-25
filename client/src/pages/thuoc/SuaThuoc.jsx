import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Field, Modal, Note, Select, Switch } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';

export default function SuaThuoc({ thuoc: cu, donViTinh, onDong, onXong }) {
  const [thuoc, setThuoc] = useState(cu);
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);
  const o = (ten) => ({ value: thuoc[ten], error: loi?.fields[ten], onChange: (e) => setThuoc({ ...thuoc, [ten]: e.target.value }) });

  async function gui(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      onXong(await api.suaThuoc(cu.MaThuoc, thuoc));
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <Modal title={`Sửa thuốc · ${cu.TenThuoc}`} sub={`Mã T${String(cu.MaThuoc).padStart(3, '0')}`} icon="edit" onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="sua-thuoc" disabled={dangGui}><Icon name="save" />Lưu thay đổi</button>
      </>}>
      <form id="sua-thuoc" className="grid" style={{ gap: 16 }} onSubmit={gui} noValidate>
        {loi && <Note kind="w"><b>Chưa lưu được:</b> {loi.message}</Note>}
        <Field label="Tên thuốc" required {...o('TenThuoc')} />
        <div className="hai-o">
          <Select label="Đơn vị tính" required options={donViTinh.map((d) => ({ value: d.MaDVT, label: d.TenDVT }))} {...o('MaDVT')} />
          <Field label="Tồn kho" readOnly value={tien(cu.SoLuongTon)} hint="Chỉ đổi qua phiếu nhập và đơn thuốc" />
        </div>
        <div className="hai-o">
          <Field label="Đơn giá bán hiện tại (đ)" readOnly value={tien(cu.DonGiaBan)} />
          <Field label="Đơn giá bán mới (đ)" required type="number" min={1} {...o('DonGiaBan')} />
        </div>
        <Note>Đơn thuốc đã kê giữ nguyên đơn giá lúc kê. Giá mới chỉ áp dụng cho đơn kê từ bây giờ, và sẽ được tính lại khi nhập thêm thuốc này.</Note>
        <Switch label="Đang sử dụng" hint="Tắt để ngừng kê thuốc này. Dữ liệu cũ vẫn giữ, không xóa."
          checked={thuoc.is_active} onChange={(v) => setThuoc({ ...thuoc, is_active: v })} />
      </form>
    </Modal>
  );
}
