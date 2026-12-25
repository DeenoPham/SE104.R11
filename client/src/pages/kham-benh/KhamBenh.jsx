// Màn Khám bệnh & kê đơn (BM2, QĐ2)
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Empty, Note, PageHead, Toast } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/AuthContext.jsx';
import { hienNgay, homNay } from '../../lib/ngay.js';
import LichSuKham from './LichSuKham.jsx';
import PhieuKham from './PhieuKham.jsx';

const PHIEU_TRONG = { TrieuChung: '', MaLoaiBenh: '', DonThuoc: [] };

export default function KhamBenh() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [danhSach, setDanhSach] = useState(null);
  const [danhMuc, setDanhMuc] = useState(null);
  const [dangChon, setDangChon] = useState(null); // MaDSKham
  // Phiếu đang viết dở của từng bệnh nhân, theo MaDSKham: chuyển qua lại giữa các bệnh nhân không bị mất
  const [nhap, setNhap] = useState({});
  const [loi, setLoi] = useState('');
  const [thongBao, setThongBao] = useState(null);

  const taiDanhSach = useCallback(async () => {
    try {
      setDanhSach((await api.layDanhSachKham()).danhSach);
      setLoi('');
    } catch (e) {
      setLoi(e.message);
    }
  }, []);
  const taiDanhMuc = useCallback(() => api.danhMucKham().then(setDanhMuc).catch((e) => setLoi(e.message)), []);

  // Cứ 15 giây tải lại danh sách, để thấy bệnh nhân vừa được tiếp nhận
  useEffect(() => {
    taiDanhMuc();
    taiDanhSach();
    const hen = setInterval(taiDanhSach, 15000);
    return () => clearInterval(hen);
  }, [taiDanhMuc, taiDanhSach]);

  const choKham = (danhSach ?? []).map((b, i) => ({ ...b, SoThuTu: i + 1 })).filter((b) => b.TrangThai === 'cho_kham');
  const bn = choKham.find((b) => b.MaDSKham === dangChon) ?? choKham[0];
  const phieu = (bn && nhap[bn.MaDSKham]) ?? PHIEU_TRONG;
  // Nhận phần thay đổi, ví dụ suaPhieu({ TrieuChung: 'Ho' })
  const suaPhieu = (thayDoi) =>
    setNhap((cu) => ({ ...cu, [bn.MaDSKham]: { ...(cu[bn.MaDSKham] ?? PHIEU_TRONG), ...thayDoi } }));

  async function daLuu(kq, coIn) {
    if (coIn) {
      navigate(`/kham-benh/in/${kq.MaPhieuKham}`);
      return;
    }
    const tiep = choKham.find((b) => b.MaDSKham !== bn.MaDSKham);
    setThongBao({
      id: kq.MaPhieuKham,
      title: `Đã lưu phiếu khám PK-${kq.MaPhieuKham}`,
      message: `${kq.HoTen} chuyển sang Chờ thanh toán.${tiep ? ` Tiếp theo: ${tiep.HoTen}.` : ''}`,
    });
    setDangChon(tiep?.MaDSKham ?? null);
    await Promise.all([taiDanhSach(), taiDanhMuc()]);
  }

  return (
    <>
      <PageHead title="Khám bệnh & kê đơn" sub={`Bác sĩ khám: ${user.full_name} · ${hienNgay(homNay())}`} />
      {loi && <div style={{ marginBottom: 22 }}><Note kind="w">{loi}</Note></div>}
      {danhSach && danhMuc && (
        <div className="hai-cot">
          <div className="cot">
            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="hd"><h2>Chờ khám</h2><span className="chip n">{choKham.length} người</span></div>
              {choKham.length === 0 && <div className="bd hint c">Không còn ai chờ khám</div>}
              <div className="side-list">
                {choKham.map((b) => (
                  <button key={b.MaDSKham} className={b === bn ? 'on' : ''} aria-pressed={b === bn} onClick={() => setDangChon(b.MaDSKham)}>
                    <div className="stt">{b.SoThuTu}</div>
                    <div className="sp"><b>{b.HoTen}</b><div className="hint">{b.GioiTinh} · {b.NamSinh}</div></div>
                    {nhap[b.MaDSKham] && b !== bn && <span className="hint">Đang viết dở</span>}
                  </button>
                ))}
              </div>
            </div>
            {bn && <LichSuKham key={bn.MaBenhNhan} benhNhan={bn} />}
          </div>
          {bn ? (
            <PhieuKham key={bn.MaDSKham} benhNhan={bn} danhMuc={danhMuc} phieu={phieu} onSua={suaPhieu}
              onDaLuu={daLuu} onLoi={() => { taiDanhMuc(); taiDanhSach(); }} />
          ) : (
            <div className="card">
              <Empty icon="steth" title="Không còn bệnh nhân chờ khám">
                Khi nhân viên tiếp nhận thêm bệnh nhân, tên sẽ tự hiện ở cột bên trái.
              </Empty>
            </div>
          )}
        </div>
      )}
      {thongBao && <Toast key={thongBao.id} title={thongBao.title} message={thongBao.message} onClose={() => setThongBao(null)} />}
    </>
  );
}
