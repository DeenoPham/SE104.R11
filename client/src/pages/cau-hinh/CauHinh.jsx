// Màn Quy định & danh mục
import { useCallback, useEffect, useState } from 'react';
import Tabs from '../../components/Tabs.jsx';
import { Note, PageHead, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { TAB_CAU_HINH } from '../../lib/quyen.js';
import DanhMuc from './DanhMuc.jsx';
import ThamSo from './ThamSo.jsx';

const CAC_DANH_MUC = [
  { loai: 'loai-benh', ten: 'Loại bệnh', thamSo: 'SoLoaiBenhToiDa', noiDung: 'phiếu khám' },
  { loai: 'cach-dung', ten: 'Cách dùng', thamSo: 'SoCachDungToiDa', noiDung: 'đơn thuốc' },
  { loai: 'don-vi-tinh', ten: 'Đơn vị tính', thamSo: 'SoDonViToiDa', noiDung: 'loại thuốc' },
];

export default function CauHinh() {
  const [duLieu, setDuLieu] = useState(null); // { thamSo, danhMuc }
  const [loi, setLoi] = useState('');
  const [thongBao, setThongBao] = useState(null);

  const tai = useCallback(() => api.layQuyDinh().then((d) => { setDuLieu(d); setLoi(''); }).catch((e) => setLoi(e.message)), []);
  useEffect(() => { tai(); }, [tai]);

  function xong(title, message) {
    setThongBao({ id: Date.now(), title, message });
    return tai();
  }

  return (
    <>
      <PageHead title="Cấu hình" sub="Quy định của phòng mạch và các danh mục dùng chung" />
      <Tabs ds={TAB_CAU_HINH} />
      {loi && <div style={{ marginBottom: 22 }}><Note kind="w">{loi}</Note></div>}
      {duLieu && (
        <div className="cau-hinh">
          <ThamSo hienTai={duLieu.thamSo} onXong={xong} />
          <div className="danh-muc">
            {CAC_DANH_MUC.map((dm) => (
              <DanhMuc key={dm.loai} dm={dm} ds={duLieu.danhMuc[dm.loai]} toiDa={duLieu.thamSo[dm.thamSo]} onXong={xong} />
            ))}
            <Note>Danh mục đã đủ số lượng thì nút <b>Thêm</b> bị khóa. Muốn thêm, tăng quy định tương ứng trước. Mục đang được sử dụng thì không xóa được.</Note>
          </div>
        </div>
      )}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
