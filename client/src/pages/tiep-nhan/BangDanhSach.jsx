import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Chip, Empty } from '../../components/ui.jsx';
import { hienNgay } from '../../lib/ngay.js';

const TRANG_THAI = {
  cho_kham: ['n', 'Chờ khám'],
  cho_thanh_toan: ['w', 'Chờ thanh toán'],
  da_thanh_toan: ['ok', 'Đã thanh toán'],
};

export default function BangDanhSach({ ngay, duLieu, moiThem, onSua, onBo }) {
  const danhSach = duLieu?.danhSach ?? [];
  const mauDay = duLieu && danhSach.length >= duLieu.toiDa ? 'var(--err)' : undefined; // đủ người thì đổi sang đỏ

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="hd">
        <div>
          <h2>Danh sách khám ngày {hienNgay(ngay)}</h2>
          <div className="hint">Mỗi bệnh nhân chỉ có một lượt khám trong ngày</div>
        </div>
        <div className="row" style={{ gap: 20 }}>
          {duLieu && (
            <div style={{ width: 200 }}>
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 'var(--label)', marginBottom: 6 }}>
                <span className="muted">Đã tiếp nhận</span>
                <b className="num" style={{ color: mauDay }}>{danhSach.length} / {duLieu.toiDa}</b>
              </div>
              <div className="meter"><b style={{ width: `${Math.min(1, danhSach.length / duLieu.toiDa) * 100}%`, background: mauDay }} /></div>
            </div>
          )}
          <Link className="btn" to={`/tiep-nhan/in?ngay=${ngay}`}><Icon name="printer" />In danh sách</Link>
        </div>
      </div>

      {duLieu && danhSach.length === 0 && (
        <Empty icon="users" title="Chưa có bệnh nhân nào trong ngày này">
          Thêm bệnh nhân ở khung tiếp nhận, tối đa {duLieu.toiDa} người/ngày (QĐ1).
        </Empty>
      )}
      {danhSach.length > 0 && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th className="c">STT</th><th>Họ tên</th><th>Giới tính</th><th className="c">Năm sinh</th>
                <th>Địa chỉ</th><th>Trạng thái</th><th aria-label="Thao tác" />
              </tr>
            </thead>
            <tbody>
              {danhSach.map((b, i) => (
                <tr key={b.MaDSKham} className={b.MaDSKham === moiThem ? 'new' : ''}>
                  <td className="c num">{i + 1}</td>
                  <td><b>{b.HoTen}</b></td>
                  <td>{b.GioiTinh}</td>
                  <td className="c num">{b.NamSinh}</td>
                  <td className="muted">{b.DiaChi}</td>
                  <td><Chip kind={TRANG_THAI[b.TrangThai][0]}>{TRANG_THAI[b.TrangThai][1]}</Chip></td>
                  <td>
                    <div className="row" style={{ justifyContent: 'flex-end', gap: 6 }}>
                      <button className="btn sm ico" title="Sửa hồ sơ" aria-label={`Sửa hồ sơ ${b.HoTen}`} onClick={() => onSua(b)}>
                        <Icon name="edit" size={16} />
                      </button>
                      {b.TrangThai === 'cho_kham' && (
                        <button className="btn sm ico" title="Bỏ khỏi danh sách" aria-label={`Bỏ ${b.HoTen} khỏi danh sách`} onClick={() => onBo(b)}>
                          <Icon name="x" size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
