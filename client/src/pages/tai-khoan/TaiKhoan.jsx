// Màn Tài khoản & phân quyền
import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import Tabs from '../../components/Tabs.jsx';
import { Chip, Note, PageHead, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/AuthContext.jsx';
import { TAB_CAU_HINH, TEN_NHOM } from '../../lib/quyen.js';
import KhoaTaiKhoan from './KhoaTaiKhoan.jsx';
import PhanQuyen from './PhanQuyen.jsx';
import SuaTaiKhoan from './SuaTaiKhoan.jsx';
import ThemTaiKhoan from './ThemTaiKhoan.jsx';

export default function TaiKhoan() {
  const { user } = useAuth();
  const laAdmin = user.TenNhom === 'admin';
  const [duLieu, setDuLieu] = useState(null); // { taiKhoan, nhom }
  const [hopThoai, setHopThoai] = useState(null); // { loai: 'them' | 'sua' | 'khoa', tk }
  const [loi, setLoi] = useState('');
  const [thongBao, setThongBao] = useState(null);

  const tai = useCallback(() => api.dsTaiKhoan().then((d) => { setDuLieu(d); setLoi(''); }).catch((e) => setLoi(e.message)), []);
  useEffect(() => { tai(); }, [tai]);

  const dong = () => setHopThoai(null);
  function xong(title, message) {
    dong();
    setThongBao({ id: Date.now(), title, message });
    return tai();
  }
  // Người không phải quản trị viên thì không sửa được tài khoản quản trị viên
  const suaDuoc = (tk) => laAdmin || tk.TenNhom !== 'admin';
  const nhomChonDuoc = duLieu?.nhom.filter((n) => laAdmin || n.TenNhom !== 'admin') ?? [];

  return (
    <>
      <PageHead title="Cấu hình" sub="Tài khoản đăng nhập và quyền của từng nhóm" />
      <Tabs ds={TAB_CAU_HINH} />
      {loi && <div style={{ marginBottom: 22 }}><Note kind="w">{loi}</Note></div>}
      {duLieu && (
        <div className="tai-khoan">
          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="hd">
              <h2>Tài khoản</h2>
              <button className="btn p sm" onClick={() => setHopThoai({ loai: 'them' })}><Icon name="plus" size={16} />Thêm tài khoản</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Nhóm</th><th>Trạng thái</th><th aria-label="Thao tác" /></tr></thead>
                <tbody>
                  {duLieu.taiKhoan.map((tk) => (
                    <tr key={tk.id}>
                      <td><b>{tk.username}</b></td><td>{tk.full_name}</td><td><span className="chip p">{TEN_NHOM[tk.TenNhom] ?? tk.TenNhom}</span></td>
                      <td>{tk.status === 'active' ? <Chip kind="ok">Hoạt động</Chip> : <Chip kind="n">Đã khóa</Chip>}</td>
                      <td>
                        <div className="row" style={{ justifyContent: 'flex-end', gap: 6, flexWrap: 'nowrap' }}>
                          {suaDuoc(tk) && (
                            <button className="btn sm ico" title="Sửa" aria-label={`Sửa ${tk.username}`} onClick={() => setHopThoai({ loai: 'sua', tk })}><Icon name="edit" size={16} /></button>
                          )}
                          {suaDuoc(tk) && tk.id !== user.id && (
                            <button className="btn sm" aria-label={`${tk.status === 'active' ? 'Khóa' : 'Mở khóa'} ${tk.username}`} onClick={() => setHopThoai({ loai: 'khoa', tk })}>
                              <Icon name={tk.status === 'active' ? 'lock' : 'unlock'} size={16} />{tk.status === 'active' ? 'Khóa' : 'Mở khóa'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <PhanQuyen nhom={duLieu.nhom} suaDuoc={laAdmin} onXong={xong} />
        </div>
      )}
      {hopThoai?.loai === 'them' && (
        <ThemTaiKhoan nhom={nhomChonDuoc} onDong={dong} onXong={(tk) => xong('Đã tạo tài khoản', `${tk.username} · ${tk.full_name}`)} />
      )}
      {hopThoai?.loai === 'sua' && (
        <SuaTaiKhoan tk={hopThoai.tk} laMinh={hopThoai.tk.id === user.id} nhom={nhomChonDuoc} onDong={dong}
          onXong={(tk) => xong('Đã lưu tài khoản', tk.username)} />
      )}
      {hopThoai?.loai === 'khoa' && (
        <KhoaTaiKhoan tk={hopThoai.tk} onDong={dong}
          onXong={(tk) => xong(tk.status === 'active' ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản', tk.username)} />
      )}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
