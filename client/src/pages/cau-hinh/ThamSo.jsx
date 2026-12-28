import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, MoTa, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { tien } from '../../lib/chu.js';

const CAC_THAM_SO = [
  ['SoBenhNhanToiDa', 'Số bệnh nhân tối đa trong ngày', 'QĐ1', 'người'],
  ['TienKham', 'Tiền khám', 'QĐ4', 'đ'],
  ['TyLeGiaBan', 'Tỷ lệ tính đơn giá bán', 'QĐ4', '× giá nhập'],
  ['NguongTonThap', 'Ngưỡng cảnh báo tồn thấp', 'QĐ8', 'đơn vị'],
  ['SoLoaiBenhToiDa', 'Số loại bệnh tối đa', 'QĐ2', 'loại'],
  ['SoLoaiThuocToiDa', 'Số loại thuốc tối đa', 'QĐ2', 'loại'],
  ['SoDonViToiDa', 'Số đơn vị tính tối đa', 'QĐ2', 'đơn vị'],
  ['SoCachDungToiDa', 'Số cách dùng tối đa', 'QĐ2', 'cách'],
  ['HanDungToiThieu', 'Hạn sử dụng tối thiểu khi nhập', 'QĐ7', 'tháng'],
];

// Điều người dùng cần biết trước khi lưu từng thay đổi
const LUU_Y = {
  TienKham: 'Tiền khám mới áp dụng cho hóa đơn lập từ lúc lưu. Hóa đơn đã lập giữ nguyên.',
  TyLeGiaBan: 'Tỷ lệ mới áp dụng khi thêm thuốc hoặc nhập kho lần sau. Đơn giá bán hiện tại giữ nguyên.',
  HanDungToiThieu: 'Thời hạn mới áp dụng cho phiếu nhập lập từ lúc lưu. Phiếu nhập đã lưu giữ nguyên.',
};

export default function ThamSo({ hienTai, onXong }) {
  const [sua, setSua] = useState({}); // chỉ chứa các ô đã gõ vào
  const [loi, setLoi] = useState({});
  const [loiChung, setLoiChung] = useState('');
  const [xacNhan, setXacNhan] = useState(false);
  const [dangGui, setDangGui] = useState(false);

  const khac = (ten) => ten in sua && Number(String(sua[ten]).replace(',', '.') || NaN) !== hienTai[ten];
  // Hiện số cho dễ đọc; gõ sai thì hiện nguyên văn
  const hienMoi = (ten) => {
    const so = Number(String(sua[ten]).replace(',', '.') || NaN);
    return Number.isNaN(so) ? sua[ten] : tien(so);
  };
  const thayDoi = CAC_THAM_SO.filter(([ten]) => khac(ten));

  function huy() {
    setSua({});
    setLoi({});
    setLoiChung('');
  }

  async function luu() {
    setDangGui(true);
    try {
      await api.suaQuyDinh(Object.fromEntries(thayDoi.map(([ten]) => [ten, sua[ten]])));
      await onXong('Đã lưu quy định', thayDoi.map(([ten, nhan]) => `${nhan}: ${hienMoi(ten)}`).join(' · '));
      huy();
    } catch (e) {
      setLoi(e.fields);
      setLoiChung(e.message);
    }
    setDangGui(false);
    setXacNhan(false);
  }

  return (
    <div className="card">
      <div className="hd">
        <h2>Tham số quy định</h2>
        <div className="row">
          {thayDoi.length > 0 && <button className="btn sm" onClick={huy}>Hủy thay đổi</button>}
          <button className="btn p sm" disabled={thayDoi.length === 0} onClick={() => setXacNhan(true)}>
            <Icon name="save" size={16} />Lưu {thayDoi.length > 0 && thayDoi.length} thay đổi
          </button>
        </div>
      </div>
      {loiChung && <div className="bd" style={{ paddingBottom: 0 }}><Note kind="w"><b>Chưa lưu được:</b> {loiChung}</Note></div>}
      <div className="bd" style={{ padding: '4px 22px' }}>
        {CAC_THAM_SO.map(([ten, nhan, qd, donVi]) => (
          <div className="param" key={ten}>
            <label htmlFor={ten}>
              <span style={{ fontWeight: 500 }}>{nhan}</span>
              {qd && <div className="hint">{qd}</div>}
            </label>
            <div>
              <div className="row" style={{ gap: 8 }}>
                <input id={ten} className={`in num ${loi[ten] ? 'err' : khac(ten) ? 'chg' : ''}`} inputMode="decimal" autoComplete="off" aria-invalid={Boolean(loi[ten])}
                  value={sua[ten] ?? String(hienTai[ten]).replace('.', ',')}
                  onChange={(e) => { setSua({ ...sua, [ten]: e.target.value }); setLoi({ ...loi, [ten]: undefined }); }} />
                <span className="hint" style={{ width: 76 }}>{donVi}</span>
              </div>
              <MoTa error={loi[ten]} hint={khac(ten) && `Đang là ${tien(hienTai[ten])}`} />
            </div>
          </div>
        ))}
      </div>

      {xacNhan && (
        <Modal title={`Lưu ${thayDoi.length} thay đổi quy định?`} icon="cog" onClose={() => setXacNhan(false)}
          footer={<>
            <button type="button" className="btn" onClick={() => setXacNhan(false)}>Quay lại</button>
            <button type="button" className="btn p" disabled={dangGui} onClick={luu}><Icon name="save" />Lưu thay đổi</button>
          </>}>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Quy định</th><th className="r">Hiện tại</th><th className="r">Giá trị mới</th></tr></thead>
              <tbody>
                {thayDoi.map(([ten, nhan]) => (
                  <tr key={ten}><td><b>{nhan}</b></td><td className="r num">{tien(hienTai[ten])}</td><td className="r num"><b style={{ color: 'var(--cta)' }}>{hienMoi(ten)}</b></td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {thayDoi.filter(([ten]) => LUU_Y[ten]).map(([ten]) => <div key={ten} style={{ marginTop: 12 }}><Note>{LUU_Y[ten]}</Note></div>)}
        </Modal>
      )}
    </div>
  );
}
