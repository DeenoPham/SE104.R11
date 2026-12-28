import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal } from '../../components/ui.jsx';
import { tien } from '../../lib/chu.js';
import { hienNgay } from '../../lib/ngay.js';

// Xem lại tồn kho và giá bán sẽ thay đổi thế nào trước khi lưu
export default function XacNhanNhap({ dong, ngay, nhaCungCap, tong, tyLe, onDong, onLuu }) {
  const [dangGui, setDangGui] = useState(false);
  return (
    <Modal title="Lưu phiếu nhập?" sub={`Ngày nhập ${hienNgay(ngay)} · ${nhaCungCap} · ${dong.length} loại thuốc`} icon="box" rong onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Quay lại sửa</button>
        <button type="button" className="btn p" disabled={dangGui} onClick={() => { setDangGui(true); onLuu(); }}><Icon name="save" />Lưu phiếu nhập</button>
      </>}>
      <p className="muted" style={{ marginBottom: 14 }}>Phiếu nhập đã lưu không sửa được. Kiểm tra lại tồn kho và giá bán mới:</p>
      <div className="tbl-wrap">
        <table>
          <thead><tr><th>Thuốc</th><th className="r">Tồn hiện tại</th><th className="r">Nhập thêm</th><th className="r">Tồn mới</th><th className="r">Giá bán mới</th></tr></thead>
          <tbody>
            {dong.map((d) => {
              const giaMoi = Math.round(d.DonGiaNhap * tyLe);
              return (
                <tr key={d.MaThuoc}>
                  <td><b>{d.TenThuoc}</b><div className="hint num">Hạn sử dụng: {hienNgay(d.HanSuDung)}</div></td><td className="r num">{tien(d.SoLuongTon)}</td>
                  <td className="r num" style={{ color: 'var(--ok)' }}>+{tien(d.SoLuongNhap)}</td>
                  <td className="r num"><b>{tien(d.SoLuongTon + Number(d.SoLuongNhap))}</b></td>
                  <td className="r num">{tien(giaMoi)}{giaMoi !== d.DonGiaBan && <span className="hint"> (cũ {tien(d.DonGiaBan)})</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="dong-tien" style={{ marginTop: 16 }}><span className="muted">Tổng tiền</span><b className="total num" style={{ color: 'var(--cta)' }}>{tien(tong)} đ</b></div>
    </Modal>
  );
}
