import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Field, Modal, Note, Select } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';

export default function ThemThuoc({ tenBanDau, duLieu, onDong, onXong }) {
  const [thuoc, setThuoc] = useState({ TenThuoc: tenBanDau, MaDVT: duLieu.donViTinh[0]?.MaDVT ?? '', DonGia: '' });
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);
  const o = (ten) => ({ value: thuoc[ten], error: loi?.fields[ten], onChange: (e) => setThuoc({ ...thuoc, [ten]: e.target.value }) });

  async function gui(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      onXong(await api.themThuoc(thuoc));
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <Modal title="Thêm thuốc mới" icon="pill" onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="them-thuoc" disabled={dangGui}><Icon name="plus" />Thêm thuốc</button>
      </>}>
      <form id="them-thuoc" className="grid" style={{ gap: 16 }} onSubmit={gui} noValidate>
        {loi && <Note kind="w"><b>Chưa thêm được:</b> {loi.message}</Note>}
        <Field label="Tên thuốc" required placeholder="VD: Cefuroxime 500mg" {...o('TenThuoc')} />
        <div className="hai-o">
          <Select label="Đơn vị tính" required options={duLieu.donViTinh.map((d) => ({ value: d.MaDVT, label: d.TenDVT }))} {...o('MaDVT')} />
          <Field label="Đơn giá (đ)" required type="number" min={1} {...o('DonGia')} />
        </div>
        <Field label="Tồn kho ban đầu" readOnly value="0" hint="Tăng khi lập phiếu nhập" />
      </form>
    </Modal>
  );
}
