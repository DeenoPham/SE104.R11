// Lập hóa đơn, thu tiền và phát thuốc (BM4, QĐ4)
import { pool, transaction } from '../config/db.js';
import { LoiNghiepVu } from '../loi.js';
import * as hoaDonRepo from '../repositories/hoaDon.repo.js';
import * as thamSoRepo from '../repositories/thamSo.repo.js';
import { ghepDonThuoc } from './phieuKham.service.js';

// Ghép đơn thuốc và tính tiền cho các hóa đơn
async function tinhTien(dsHoaDon, conn = pool) {
  const tienKhamHienTai = await thamSoRepo.laySo('TienKham', { conn });
  return (await ghepDonThuoc(dsHoaDon, conn)).map((h) => {
    const TienKham = h.TienKham ?? tienKhamHienTai; // đã lập hóa đơn thì giữ giá lúc lập
    const TienThuoc = h.DonThuoc.reduce((tong, t) => tong + t.SoLuong * t.DonGia, 0); // không kê thuốc thì bằng 0 (QĐ4)
    return {
      ...h,
      DaThanhToan: Boolean(h.DaThanhToan),
      DaPhatThuoc: Boolean(h.DaPhatThuoc),
      TienKham,
      TienThuoc,
      TongTien: TienKham + TienThuoc,
    };
  });
}

export async function layTheoNgay(ngay) {
  return { ngay, danhSach: await tinhTien(await hoaDonRepo.layTheoNgay(ngay)) };
}

export async function layTheoPhieu(maPhieuKham, conn = pool) {
  const h = await hoaDonRepo.timTheoPhieu(maPhieuKham, conn);
  if (!h) throw new LoiNghiepVu(404, 'Không tìm thấy phiếu khám.');
  return (await tinhTien([h], conn))[0];
}

// Lập hóa đơn nếu phiếu khám chưa có. Mỗi phiếu khám chỉ có một hóa đơn.
async function lapNeuChuaCo(maPhieuKham, maNguoiLap, conn) {
  await hoaDonRepo.khoaPhieu(maPhieuKham, conn);
  const h = await layTheoPhieu(maPhieuKham, conn);
  if (h.MaHoaDon) return h;
  await hoaDonRepo.them({ maPhieuKham, maNguoiLap, tienKham: h.TienKham }, conn);
  return layTheoPhieu(maPhieuKham, conn);
}

export function lap(maPhieuKham, maNguoiLap) {
  return transaction((conn) => lapNeuChuaCo(maPhieuKham, maNguoiLap, conn));
}

// tongTien: số tiền người thu đang thấy trên màn hình
export function thuTien(maPhieuKham, maNguoiLap, tongTien) {
  return transaction(async (conn) => {
    const h = await lapNeuChuaCo(maPhieuKham, maNguoiLap, conn);
    if (h.DaThanhToan) throw new LoiNghiepVu(409, 'Hóa đơn này đã được thanh toán.');
    if (h.TongTien !== tongTien) {
      throw new LoiNghiepVu(409, 'Số tiền vừa thay đổi. Kiểm tra lại tổng cộng rồi xác nhận thanh toán.');
    }
    await hoaDonRepo.danhDauDaThu(maPhieuKham, conn);
    return { ...h, DaThanhToan: true };
  });
}

// Tồn kho đã trừ lúc bác sĩ lưu phiếu khám, ở đây chỉ ghi nhận đã đưa thuốc
export function phatThuoc(maPhieuKham) {
  return transaction(async (conn) => {
    await hoaDonRepo.khoaPhieu(maPhieuKham, conn);
    const h = await layTheoPhieu(maPhieuKham, conn);
    if (h.DonThuoc.length === 0) throw new LoiNghiepVu(409, 'Phiếu khám này không kê thuốc.');
    if (!h.DaThanhToan) throw new LoiNghiepVu(409, 'Hóa đơn chưa thanh toán nên chưa phát thuốc được.');
    if (h.DaPhatThuoc) throw new LoiNghiepVu(409, 'Thuốc của phiếu khám này đã được phát.');
    await hoaDonRepo.danhDauDaPhat(maPhieuKham, conn);
    return { ...h, DaPhatThuoc: true };
  });
}
