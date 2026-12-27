import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Field, Modal, Note } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { QUYEN, TEN_NHOM } from '../../lib/quyen.js';

const CHUC_NANG = Object.values(QUYEN);
const batTat = (ds, q) => (ds.includes(q) ? ds.filter((x) => x !== q) : [...ds, q]);
const giongNhau = (a, b) => a.length === b.length && a.every((q) => b.includes(q));

// Bảng đánh dấu: nhóm nào được dùng chức năng nào
export default function PhanQuyen({ nhom, suaDuoc, onXong }) {
  const [sua, setSua] = useState({}); // { MaNhom: [quyền] }, chỉ chứa nhóm đã bấm vào
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [themNhom, setThemNhom] = useState(false);

  const quyenCua = (n) => sua[n.MaNhom] ?? n.quyen;
  const thayDoi = nhom.filter((n) => !giongNhau(quyenCua(n), n.quyen));

  async function luu() {
    setLoi('');
    setDangGui(true);
    try {
      await api.luuPhanQuyen(thayDoi.map((n) => ({ MaNhom: n.MaNhom, quyen: quyenCua(n) })));
      await onXong('Đã lưu phân quyền', thayDoi.map((n) => TEN_NHOM[n.TenNhom] ?? n.TenNhom).join(', '));
      setSua({});
    } catch (e) {
      setLoi(e.message);
    }
    setDangGui(false);
  }

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="hd">
        <div><h2>Phân quyền theo nhóm</h2><div className="hint">{suaDuoc ? 'Đánh dấu để cho nhóm dùng chức năng' : 'Chỉ quản trị viên được thay đổi'}</div></div>
        {suaDuoc && <button className="btn sm" onClick={() => setThemNhom(true)}><Icon name="plus" size={16} />Thêm nhóm</button>}
      </div>
      {loi && <div className="bd"><Note kind="w">{loi}</Note></div>}
      <div style={{ overflowX: 'auto' }}>
        <table className="perm">
          <thead>
            <tr>
              <th>Chức năng</th>
              {nhom.map((n) => (
                <th key={n.MaNhom} className={n.TenNhom === 'admin' ? 'col-lock' : ''}>{TEN_NHOM[n.TenNhom] ?? n.TenNhom}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CHUC_NANG.map((q) => (
              <tr key={q}>
                <td>{q}</td>
                {nhom.map((n) => (
                  <td key={n.MaNhom} className={n.TenNhom === 'admin' ? 'col-lock' : ''}>
                    <input type="checkbox" aria-label={`${TEN_NHOM[n.TenNhom] ?? n.TenNhom}: ${q}`} checked={quyenCua(n).includes(q)}
                      disabled={!suaDuoc || n.TenNhom === 'admin'} onChange={() => setSua({ ...sua, [n.MaNhom]: batTat(quyenCua(n), q) })} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row" style={{ padding: '14px 22px', borderTop: '1px solid var(--line)', flexWrap: 'wrap' }}>
        <span className="hint">Quản trị viên luôn có toàn quyền. Thay đổi có hiệu lực ngay; người đang dùng tải lại trang để thấy menu mới.</span>
        <div className="sp" />
        {thayDoi.length > 0 && <button className="btn sm" onClick={() => setSua({})}>Hủy thay đổi</button>}
        {suaDuoc && <button className="btn p sm" disabled={thayDoi.length === 0 || dangGui} onClick={luu}><Icon name="save" size={16} />Lưu phân quyền</button>}
      </div>
      {themNhom && (
        <ThemNhom onDong={() => setThemNhom(false)} onXong={(n) => { setThemNhom(false); onXong('Đã tạo nhóm người dùng', n.TenNhom); }} />
      )}
    </div>
  );
}

function ThemNhom({ onDong, onXong }) {
  const [ten, setTen] = useState('');
  const [quyen, setQuyen] = useState([]);
  const [loi, setLoi] = useState(null);
  const [dangGui, setDangGui] = useState(false);

  async function gui(e) {
    e.preventDefault();
    setLoi(null);
    setDangGui(true);
    try {
      onXong(await api.themNhom({ TenNhom: ten, quyen }));
    } catch (err) {
      setLoi(err);
      setDangGui(false);
    }
  }

  return (
    <Modal title="Thêm nhóm người dùng" icon="shield" rong onClose={onDong}
      footer={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button className="btn p" form="them-nhom" disabled={dangGui}><Icon name="plus" />Tạo nhóm</button>
      </>}>
      <form id="them-nhom" className="grid" style={{ gap: 16 }} onSubmit={gui} noValidate>
        {loi && !loi.fields.TenNhom && <Note kind="w">{loi.message}</Note>}
        <Field label="Tên nhóm" required autoFocus placeholder="VD: Thu ngân" value={ten} error={loi?.fields.TenNhom} onChange={(e) => setTen(e.target.value)} />
        <fieldset className="khung" style={{ minWidth: 0 }}>
          <legend style={{ padding: '0 6px', fontWeight: 500, fontSize: 'var(--label)' }}>Chức năng được dùng</legend>
          <div className="ds-quyen">
            {CHUC_NANG.map((q) => (
              <label key={q}><input type="checkbox" checked={quyen.includes(q)} onChange={() => setQuyen(batTat(quyen, q))} />{q}</label>
            ))}
          </div>
        </fieldset>
        <p className="hint">Có thể chỉnh lại trong bảng phân quyền sau khi tạo. Nhóm đã tạo không xóa được.</p>
      </form>
    </Modal>
  );
}
