// Màn Tiếp nhận & danh sách khám (BM1, QĐ1)
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Tabs from '../../components/Tabs.jsx';
import { Note, PageHead, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { homNay } from '../../lib/ngay.js';
import { TAB_BENH_NHAN } from '../../lib/quyen.js';
import BangDanhSach from './BangDanhSach.jsx';
import BoKhoiDanhSach from './BoKhoiDanhSach.jsx';
import FormTiepNhan from './FormTiepNhan.jsx';
import SuaHoSo from './SuaHoSo.jsx';

export default function TiepNhan() {
  // Ngày đang xem nằm trên thanh địa chỉ (?ngay=...), nên tải lại trang hay quay lại từ bản in vẫn đúng ngày
  const [params, setParams] = useSearchParams();
  const ngay = params.get('ngay') ?? homNay();
  const [duLieu, setDuLieu] = useState(null); // { ngay, toiDa, danhSach }
  const [loi, setLoi] = useState('');
  const [moiThem, setMoiThem] = useState(null); // mã lượt khám vừa thêm, để tô màu dòng
  const [hopThoai, setHopThoai] = useState(null); // { loai: 'sua' | 'bo', benhNhan }
  const [thongBao, setThongBao] = useState(null);

  const taiDanhSach = useCallback(async () => {
    try {
      setDuLieu(await api.layDanhSachKham(ngay));
      setLoi('');
    } catch (e) {
      setLoi(e.message);
    }
  }, [ngay]);

  useEffect(() => { taiDanhSach(); }, [taiDanhSach]);

  // Sau mỗi thao tác: đóng hộp thoại, báo thành công, tải lại danh sách
  function xong(title, message) {
    setHopThoai(null);
    setThongBao({ id: Date.now(), title, message });
    taiDanhSach();
  }

  // Vừa đổi ngày thì dữ liệu cũ chưa dùng được, chờ danh sách của ngày mới
  const hienTai = duLieu?.ngay === ngay ? duLieu : null;
  const dong = () => setHopThoai(null);

  return (
    <>
      <PageHead title="Bệnh nhân" sub="Tiếp nhận bệnh nhân và lập danh sách khám trong ngày" />
      <Tabs ds={TAB_BENH_NHAN} />

      {loi && <div style={{ marginBottom: 22 }}><Note kind="w">{loi}</Note></div>}
      <div className="reception">
        <FormTiepNhan ngay={ngay} onDoiNgay={(n) => setParams({ ngay: n }, { replace: true })} duLieu={hienTai}
          onDaThem={(bn) => {
            setMoiThem(bn.MaDSKham);
            xong('Đã thêm vào danh sách khám', `${bn.HoTen} · STT ${bn.SoThuTu} · còn ${bn.ConTrong} chỗ trống`);
          }} />
        <BangDanhSach ngay={ngay} duLieu={hienTai} moiThem={moiThem}
          onSua={(benhNhan) => setHopThoai({ loai: 'sua', benhNhan })}
          onBo={(benhNhan) => setHopThoai({ loai: 'bo', benhNhan })} />
      </div>

      {hopThoai?.loai === 'sua' && (
        <SuaHoSo benhNhan={hopThoai.benhNhan} onDong={dong} onXong={(bn) => xong('Đã lưu hồ sơ', bn.HoTen)} />
      )}
      {hopThoai?.loai === 'bo' && (
        <BoKhoiDanhSach benhNhan={hopThoai.benhNhan} ngay={ngay} onDong={dong}
          onXong={(bn) => xong('Đã bỏ khỏi danh sách khám', bn.HoTen)} />
      )}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
