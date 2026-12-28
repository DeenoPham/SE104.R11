// Màn Hóa đơn & phát thuốc (BM4, QĐ4)
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Chip, Empty, Field, Note, PageHead, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { boDau, tien } from '../../lib/chu.js';
import { hienNgay, homNay } from '../../lib/ngay.js';
import ChiTietHoaDon from './ChiTietHoaDon.jsx';
import PhatThuoc from './PhatThuoc.jsx';
import ThuTien from './ThuTien.jsx';

const choPhat = (h) => h.DaThanhToan && h.DonThuoc.length > 0 && !h.DaPhatThuoc;

export default function HoaDon() {
  const navigate = useNavigate();
  // Ngày và phiếu đang xem nằm trên thanh địa chỉ, nên quay lại từ bản in vẫn đúng chỗ cũ
  const [params, setParams] = useSearchParams();
  const ngay = params.get('ngay') ?? homNay();
  const maChon = Number(params.get('phieu'));
  const [duLieu, setDuLieu] = useState(null); // { ngay, danhSach }
  const [tim, setTim] = useState('');
  const [hopThoai, setHopThoai] = useState(null); // 'thu' | 'phat'
  const [loi, setLoi] = useState('');
  const [thongBao, setThongBao] = useState(null);

  const taiDanhSach = useCallback(async () => {
    try {
      setDuLieu(await api.dsHoaDon(ngay));
      setLoi('');
    } catch (e) {
      setLoi(e.message);
    }
  }, [ngay]);

  // Cứ 15 giây tải lại, để thấy bệnh nhân bác sĩ vừa khám xong
  useEffect(() => {
    taiDanhSach();
    const hen = setInterval(taiDanhSach, 15000);
    return () => clearInterval(hen);
  }, [taiDanhSach]);

  const danhSach = duLieu?.ngay === ngay ? duLieu.danhSach : null;
  // Chưa chọn ai thì mở người đầu tiên còn việc phải làm
  const chon = danhSach?.find((h) => h.MaPhieuKham === maChon)
    ?? danhSach?.find((h) => !h.DaThanhToan || choPhat(h))
    ?? danhSach?.[0];

  const tuKhoa = boDau(tim.trim());
  const hienRa = (danhSach ?? []).filter((h) => boDau(`${h.HoTen} HD-${h.MaHoaDon ?? ''}`).includes(tuKhoa));

  const mo = (ma) => setParams({ ngay, phieu: ma }, { replace: true });
  function moHopThoai(loai) {
    mo(chon.MaPhieuKham); // giữ nguyên người này kể cả khi danh sách được tải lại
    setHopThoai(loai);
  }

  function xong(title, message) {
    setHopThoai(null);
    setThongBao({ id: Date.now(), title, message });
    taiDanhSach();
  }

  async function inHoaDon() {
    try {
      await api.lapHoaDon(chon.MaPhieuKham); // chưa có hóa đơn thì lập, có rồi thì giữ nguyên
      mo(chon.MaPhieuKham);
      navigate(`/hoa-don/in/${chon.MaPhieuKham}`);
    } catch (e) {
      setLoi(e.message);
    }
  }

  return (
    <>
      <PageHead title="Hóa đơn & phát thuốc" sub="Thanh toán tiền khám, tiền thuốc và phát thuốc theo đơn" />
      {loi && <div style={{ marginBottom: 22 }}><Note kind="w">{loi}</Note></div>}
      <div className="hai-cot">
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="hd"><h2>Phiếu khám</h2>{danhSach && <span className="chip n">{danhSach.length}</span>}</div>
          <div className="bo-loc">
            <Field label="Ngày khám" type="date" max={homNay()} value={ngay}
              onChange={(e) => e.target.value && setParams({ ngay: e.target.value }, { replace: true })} />
            <Field label="Tìm" icon="search" placeholder="Tên hoặc mã hóa đơn" value={tim} onChange={(e) => setTim(e.target.value)} />
          </div>
          <div className="side-list scroll">
            {hienRa.map((h) => (
              <button key={h.MaPhieuKham} className={h === chon ? 'on' : ''} aria-pressed={h === chon} onClick={() => mo(h.MaPhieuKham)}>
                <div className="sp"><b>{h.HoTen}</b><div className="hint num">{tien(h.TongTien)} đ</div></div>
                {!h.DaThanhToan ? <Chip kind="w">Chưa thanh toán</Chip>
                  : choPhat(h) ? <Chip kind="p">Chờ phát</Chip> : <Chip kind="ok">Hoàn tất</Chip>}
              </button>
            ))}
          </div>
          {danhSach?.length > 0 && hienRa.length === 0 && <div className="bd hint c">Không tìm thấy</div>}
        </div>

        {chon && <ChiTietHoaDon hoaDon={chon} onIn={inHoaDon} onThu={() => moHopThoai('thu')} onPhat={() => moHopThoai('phat')} />}
        {danhSach?.length === 0 && (
          <div className="card">
            <Empty icon="receipt" title={`Chưa có phiếu khám nào ngày ${hienNgay(ngay)}`}>
              Bác sĩ lưu phiếu khám xong, bệnh nhân sẽ tự hiện ở cột bên trái.
            </Empty>
          </div>
        )}
      </div>

      {hopThoai === 'thu' && chon && (
        <ThuTien hoaDon={chon} onDong={() => setHopThoai(null)} onLoi={taiDanhSach}
          onXong={(h) => xong(`Đã thanh toán ${tien(h.TongTien)} đ`,
            `Hóa đơn HD-${h.MaHoaDon} · ${h.HoTen}.${h.DonThuoc.length ? ' Tiếp theo: phát thuốc.' : ''}`)} />
      )}
      {hopThoai === 'phat' && chon && (
        <PhatThuoc hoaDon={chon} onDong={() => setHopThoai(null)}
          onXong={(h) => xong('Đã phát thuốc', `${h.HoTen} đã hoàn tất lượt khám.`)} />
      )}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
