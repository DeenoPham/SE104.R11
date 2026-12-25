// Báo cáo tháng: doanh thu (BM5.1) và sử dụng thuốc (BM5.2)
import { transaction } from '../config/db.js';
import { LoiNghiepVu } from '../loi.js';
import * as baoCaoRepo from '../repositories/baoCao.repo.js';
import { soNguyen } from './kiemTra.js';
import { homNay } from './ngay.js';

const cong = (ds, cot) => ds.reduce((tong, d) => tong + d[cot], 0);

function docThang(duLieu) {
  const thang = soNguyen(duLieu.thang, 1, 12);
  const nam = soNguyen(duLieu.nam, 2000, 2100);
  if (!thang || !nam) throw new LoiNghiepVu(400, 'Tháng hoặc năm không hợp lệ.');
  const dau = (t, n) => `${n}-${String(t).padStart(2, '0')}-01`;
  return { thang, nam, tu: dau(thang, nam), den: thang === 12 ? dau(1, nam + 1) : dau(thang + 1, nam) };
}

export async function xem(duLieu) {
  const { thang, nam, tu, den } = docThang(duLieu);
  const [bc, hienTai] = await Promise.all([baoCaoRepo.timDoanhThu(thang, nam), baoCaoRepo.tinhDoanhThu(tu, den)]);
  if (!bc) return { thang, nam, daLap: false, coHoaDon: hienTai.length > 0 };

  const [chiTiet, thuoc] = await Promise.all([
    baoCaoRepo.layCTDoanhThu(bc.MaBCDT),
    baoCaoRepo.laySuDungThuoc(thang, nam),
  ]);
  const SoBenhNhan = cong(chiTiet, 'SoBenhNhan');
  return {
    thang,
    nam,
    daLap: true,
    TongDoanhThu: bc.TongDoanhThu,
    SoBenhNhan,
    chiTiet,
    thuoc,
    // Có hóa đơn được thu sau khi lập báo cáo
    canLapLai: cong(hienTai, 'SoBenhNhan') !== SoBenhNhan || cong(hienTai, 'DoanhThu') !== bc.TongDoanhThu,
  };
}

// Lập mới hoặc lập lại cả hai báo cáo của một tháng
export async function lap(duLieu) {
  const { thang, nam, tu, den } = docThang(duLieu);
  if (tu > homNay()) throw new LoiNghiepVu(400, 'Chưa đến tháng này nên chưa lập báo cáo được.');

  await transaction(async (conn) => {
    const maBCDT = await baoCaoRepo.moBaoCao(thang, nam, conn);
    const ngay = await baoCaoRepo.tinhDoanhThu(tu, den, conn);
    if (ngay.length === 0) throw new LoiNghiepVu(409, `Tháng ${thang}/${nam} chưa có hóa đơn nào được thanh toán.`);
    const tong = cong(ngay, 'DoanhThu');
    // TyLe tính theo phần trăm, ví dụ 12.5 nghĩa là 12,5%
    const chiTiet = ngay.map((n) => ({ ...n, TyLe: tong ? (n.DoanhThu / tong) * 100 : 0 }));
    await baoCaoRepo.ghiDoanhThu(maBCDT, tong, chiTiet, conn);
    await baoCaoRepo.ghiSuDungThuoc(thang, nam, await baoCaoRepo.tinhSuDungThuoc(tu, den, conn), conn);
  });
  return xem(duLieu);
}
