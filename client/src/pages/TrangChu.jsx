import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { Chip, PageHead } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { CHUC_NANG, QUYEN, TEN_NHOM } from '../lib/quyen.js';

const NHOM_CHUC_NANG = [
  { tieuDe: 'Khám chữa bệnh & tiếp đón', paths: ['/tiep-nhan', '/kham-benh', '/hoa-don', '/tra-cuu'] },
  { tieuDe: 'Dược & kho thuốc', paths: ['/thuoc', '/nhap-kho'] },
  { tieuDe: 'Báo cáo & quản trị hệ thống', paths: ['/bao-cao', '/cau-hinh', '/tai-khoan'] },
];

export default function TrangChu() {
  const { user, coQuyen } = useAuth();
  const [tongQuan, setTongQuan] = useState({});

  useEffect(() => {
    let conDung = true;
    const tai = async () => {
      const kq = {};
      const tacVu = [];
      if (coQuyen(QUYEN.TIEP_NHAN) || coQuyen(QUYEN.KHAM)) {
        tacVu.push(api.layDanhSachKham().then((d) => { kq.dsKham = d; }).catch(() => {}));
      }
      if (coQuyen(QUYEN.HOA_DON)) {
        tacVu.push(api.dsHoaDon().then((d) => { kq.hoaDon = d; }).catch(() => {}));
      }
      if (coQuyen(QUYEN.TRA_CUU_THUOC)) {
        tacVu.push(api.dsThuoc().then((d) => { kq.thuoc = d; }).catch(() => {}));
      }
      await Promise.all(tacVu);
      if (conDung) setTongQuan(kq);
    };
    tai();
    return () => { conDung = false; };
  }, [coQuyen]);

  const ngay = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric',
  });

  const dsKham = tongQuan.dsKham;
  const choKham = dsKham?.danhSach.filter((b) => b.TrangThai === 'cho_kham').length ?? 0;
  const hdList = tongQuan.hoaDon?.danhSach;
  const canXuLyHD = hdList?.filter((h) => !h.DaThanhToan || (h.DonThuoc.length > 0 && !h.DaPhatThuoc)).length ?? 0;
  const thuocActive = tongQuan.thuoc?.danhSach.filter((t) => t.is_active);
  const thuocCanNhap = thuocActive?.filter((t) => t.SoLuongTon <= tongQuan.thuoc.nguongTonThap).length ?? 0;

  const coThongKe = Boolean(dsKham || hdList || thuocActive);
  const duocDung = CHUC_NANG.filter((c) => coQuyen(c.quyen));
  // Chức năng nào mới thêm vào CHUC_NANG mà chưa khai báo nhóm thì vẫn hiện đầy đủ
  const daPhanNhom = new Set(NHOM_CHUC_NANG.flatMap((n) => n.paths));
  const khac = duocDung.filter((c) => !daPhanNhom.has(c.path));

  const cacNhom = [
    ...NHOM_CHUC_NANG.map((n) => ({
      tieuDe: n.tieuDe,
      muc: n.paths.map((p) => duocDung.find((c) => c.path === p)).filter(Boolean),
    })),
    ...(khac.length ? [{ tieuDe: 'Chức năng khác', muc: khac }] : []),
  ].filter((n) => n.muc.length > 0);

  return (
    <>
      <PageHead title="Tổng quan phòng mạch" sub={`${ngay} · Nhân sự trực: ${user.full_name}`}>
        <Chip kind="p">{TEN_NHOM[user.TenNhom] ?? user.TenNhom}</Chip>
      </PageHead>

      {coThongKe && (
        <div className="home-stats">
          {dsKham && (
            <div className="home-stat">
              <div className="k"><span>Tiếp nhận hôm nay</span><Icon name="users" size={16} /></div>
              <div className="v num">{dsKham.danhSach.length} <span style={{ fontSize: 16, color: 'var(--mut)', fontWeight: 500 }}>/ {dsKham.toiDa}</span></div>
              <div className="sub-s">Còn {Math.max(0, dsKham.toiDa - dsKham.danhSach.length)} chỗ trống theo QĐ1</div>
            </div>
          )}
          {dsKham && (
            <div className="home-stat">
              <div className="k"><span>Đang chờ khám</span><Icon name="steth" size={16} /></div>
              <div className="v num" style={{ color: choKham > 0 ? 'var(--cta)' : undefined }}>{choKham}</div>
              <div className="sub-s">{choKham > 0 ? 'Bệnh nhân đang đợi bác sĩ gọi' : 'Chưa có bệnh nhân đang đợi'}</div>
            </div>
          )}
          {hdList && (
            <div className="home-stat">
              <div className="k"><span>Chờ thanh toán / phát thuốc</span><Icon name="receipt" size={16} /></div>
              <div className="v num" style={{ color: canXuLyHD > 0 ? 'var(--warn)' : undefined }}>{canXuLyHD}</div>
              <div className="sub-s">Trong tổng số {hdList.length} phiếu khám hôm nay</div>
            </div>
          )}
          {thuocActive && (
            <div className="home-stat">
              <div className="k"><span>Danh mục thuốc đang dùng</span><Icon name="pill" size={16} /></div>
              <div className="v num">{thuocActive.length} <span style={{ fontSize: 16, color: 'var(--mut)', fontWeight: 500 }}>/ {tongQuan.thuoc.soLoaiThuocToiDa}</span></div>
              <div className="sub-s" style={{ color: thuocCanNhap > 0 ? 'var(--warn)' : undefined }}>
                {thuocCanNhap > 0 ? `${thuocCanNhap} thuốc sắp hết hoặc đã hết` : 'Tồn kho tất cả thuốc đều ổn định'}
              </div>
            </div>
          )}
        </div>
      )}

      {cacNhom.map((nhom) => (
        <section key={nhom.tieuDe} className="home-section">
          {cacNhom.length > 1 && <h2 className="home-sec-hd">{nhom.tieuDe}</h2>}
          <div className="tiles">
            {nhom.muc.map((c) => (
              <Link key={c.path} className="tile" to={c.path}>
                <div className="ic"><Icon name={c.icon} size={22} /></div>
                <div style={{ minWidth: 0 }}>
                  <b>{c.ten}</b>
                  <span>{c.moTa}</span>
                </div>
                <div className="go"><Icon name="arrow" size={16} /></div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
