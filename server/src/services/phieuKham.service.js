// Lập phiếu khám và kê đơn (BM2, QĐ2)
import { transaction } from '../config/db.js';
import { LoiNghiepVu } from '../loi.js';
import * as danhMucRepo from '../repositories/danhMuc.repo.js';
import * as phieuKhamRepo from '../repositories/phieuKham.repo.js';
import * as thamSoRepo from '../repositories/thamSo.repo.js';
import * as thuocRepo from '../repositories/thuoc.repo.js';
import { homNay, kiemTraNgay } from './ngay.js';

const TOI_DA_KET_QUA = 200;

// Tra cứu bệnh nhân (BM3). trieuChung có thể gồm nhiều từ cách nhau bằng dấu phẩy: phải có đủ các từ.
export async function traCuu({ ten, tuNgay, denNgay, loaiBenh, trieuChung }) {
  const chu = (gt) => String(gt ?? '').trim();
  const dieuKien = {
    ten: chu(ten),
    tuNgay: chu(tuNgay) && kiemTraNgay(chu(tuNgay)),
    denNgay: chu(denNgay) && kiemTraNgay(chu(denNgay)),
    maLoaiBenh: Number(loaiBenh) || 0,
    dsTrieuChung: chu(trieuChung).split(',').map((t) => t.trim()).filter(Boolean),
  };
  if (dieuKien.tuNgay && dieuKien.denNgay && dieuKien.tuNgay > dieuKien.denNgay) {
    throw new LoiNghiepVu(400, '"Từ ngày" phải trước hoặc bằng "Đến ngày".');
  }
  const rows = await phieuKhamRepo.timKiem(dieuKien, TOI_DA_KET_QUA);
  return { danhSach: rows.slice(0, TOI_DA_KET_QUA), conNua: rows.length > TOI_DA_KET_QUA };
}

// Những danh sách bác sĩ cần để chọn khi lập phiếu
export async function layDanhMuc() {
  const [loaiBenh, cachDung, thuoc, nguongTonThap] = await Promise.all([
    danhMucRepo.layLoaiBenh(),
    danhMucRepo.layCachDung(),
    thuocRepo.layDangDung(),
    thamSoRepo.laySo('NguongTonThap'),
  ]);
  return { loaiBenh, cachDung, thuoc, nguongTonThap };
}

// Thêm DonThuoc (danh sách thuốc) vào từng dòng có MaPhieuKham
export async function ghepDonThuoc(dsPhieu, conn) {
  const thuoc = await phieuKhamRepo.layDonThuoc(dsPhieu.map((p) => p.MaPhieuKham), conn);
  return dsPhieu.map((p) => ({ ...p, DonThuoc: thuoc.filter((t) => t.MaPhieuKham === p.MaPhieuKham) }));
}

export const layLoaiBenh = () => danhMucRepo.layLoaiBenh();

export async function layTheoMa(maPhieuKham) {
  const phieu = await phieuKhamRepo.timTheoMa(maPhieuKham);
  if (!phieu) throw new LoiNghiepVu(404, 'Không tìm thấy phiếu khám.');
  return (await ghepDonThuoc([phieu]))[0];
}

export async function lichSu(maBenhNhan) {
  return ghepDonThuoc(await phieuKhamRepo.layTheoBenhNhan(maBenhNhan));
}

export async function lap(maBacSi, duLieu) {
  const TrieuChung = String(duLieu.TrieuChung ?? '').trim();
  const MaLoaiBenh = Number(duLieu.MaLoaiBenh) || 0;
  const don = docDonThuoc(duLieu.DonThuoc);

  try {
    return await transaction(async (conn) => {
      const luot = await phieuKhamRepo.khoaLuotKham(Number(duLieu.MaDSKham) || 0, conn);
      if (!luot) throw new LoiNghiepVu(404, 'Bệnh nhân không còn trong danh sách khám.');
      if (luot.NgayKham !== homNay()) {
        throw new LoiNghiepVu(409, 'Chỉ lập được phiếu cho bệnh nhân trong danh sách khám hôm nay.');
      }

      const loaiBenh = await danhMucRepo.layLoaiBenh(conn);
      const cachDung = await danhMucRepo.layCachDung(conn);
      const kho = await thuocRepo.khoaTheoMa(don.map((t) => t.MaThuoc), conn);

      // Gom hết lỗi để báo một lần. Lỗi của thuốc ghi theo mã, ví dụ SoLuong_3
      const fields = {};
      if (TrieuChung.length > 1000) fields.TrieuChung = 'Tối đa 1000 ký tự';
      if (!loaiBenh.some((l) => l.MaLoaiBenh === MaLoaiBenh)) fields.MaLoaiBenh = 'Chọn một loại bệnh';
      for (const t of don) {
        const thuoc = kho.find((k) => k.MaThuoc === t.MaThuoc);
        if (!thuoc) fields[`SoLuong_${t.MaThuoc}`] = 'Thuốc đã ngừng sử dụng';
        else if (!Number.isInteger(t.SoLuong) || t.SoLuong <= 0) fields[`SoLuong_${t.MaThuoc}`] = 'Nhập số lượng';
        else if (t.SoLuong > thuoc.SoLuongTon) fields[`SoLuong_${t.MaThuoc}`] = `Chỉ còn ${thuoc.SoLuongTon}`; // QĐ2
        if (!cachDung.some((c) => c.MaCachDung === t.MaCachDung)) fields[`MaCachDung_${t.MaThuoc}`] = 'Chọn cách dùng';
        if (t.NhaCungCap.length > 255) fields[`NhaCungCap_${t.MaThuoc}`] = 'Tối đa 255 ký tự';
        t.DonGia = thuoc?.DonGiaBan; // luôn lấy giá trong kho, không tin giá từ trình duyệt gửi lên
      }
      const soLoi = Object.keys(fields).length;
      if (soLoi) throw new LoiNghiepVu(400, `Kiểm tra ${soLoi} chỗ được đánh dấu đỏ.`, { fields });

      const MaPhieuKham = await phieuKhamRepo.them({ MaDSKham: luot.MaDSKham, MaBacSi: maBacSi, TrieuChung, MaLoaiBenh }, conn);
      for (const t of don) {
        await phieuKhamRepo.themThuoc(MaPhieuKham, t, conn);
        await thuocRepo.truTon(t.MaThuoc, t.SoLuong, conn);
      }
      return { MaPhieuKham, HoTen: luot.HoTen };
    });
  } catch (err) {
    // MaDSKham là UNIQUE trong PHIEUKHAM: mỗi lượt khám chỉ có một phiếu
    if (err.code === 'ER_DUP_ENTRY') {
      throw new LoiNghiepVu(409, 'Bệnh nhân này đã có phiếu khám.', { code: 'DA_KHAM' });
    }
    throw err;
  }
}

function docDonThuoc(ds) {
  const don = (Array.isArray(ds) ? ds : []).map((t) => ({
    MaThuoc: Number(t?.MaThuoc) || 0,
    SoLuong: Number(t?.SoLuong),
    MaCachDung: Number(t?.MaCachDung) || 0,
    NhaCungCap: String(t?.NhaCungCap ?? '').trim(),
  }));
  if (new Set(don.map((t) => t.MaThuoc)).size < don.length) {
    throw new LoiNghiepVu(400, 'Có thuốc bị kê hai lần trong đơn.');
  }
  return don;
}
