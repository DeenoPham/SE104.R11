// Danh mục thuốc (BM8, QĐ2, QĐ4)
import { transaction } from '../config/db.js';
import { LoiNghiepVu } from '../loi.js';
import * as danhMucRepo from '../repositories/danhMuc.repo.js';
import * as thamSoRepo from '../repositories/thamSo.repo.js';
import * as thuocRepo from '../repositories/thuoc.repo.js';
import { dungNeuCoLoi, gon, soNguyen } from './kiemTra.js';

export const GIA_TOI_DA = 1_000_000_000;

// QĐ4: đơn giá bán = đơn giá nhập × tỷ lệ, làm tròn đến đồng
export const tinhGiaBan = (donGiaNhap, tyLe) => Math.round(donGiaNhap * tyLe);

export async function layTatCa() {
  const [danhSach, donViTinh, nguongTonThap, soLoaiThuocToiDa, tyLeGiaBan, hanDungToiThieu] = await Promise.all([
    thuocRepo.layTatCa(),
    danhMucRepo.layDonViTinh(),
    thamSoRepo.laySo('NguongTonThap'),
    thamSoRepo.laySo('SoLoaiThuocToiDa'),
    thamSoRepo.laySo('TyLeGiaBan'),
    thamSoRepo.laySo('HanDungToiThieu'),
  ]);
  return { danhSach: danhSach.map((t) => ({ ...t, is_active: Boolean(t.is_active) })), donViTinh, nguongTonThap, soLoaiThuocToiDa, tyLeGiaBan, hanDungToiThieu };
}

// Kiểm tra phần chung của thêm và sửa. Trả về các lỗi tìm thấy.
async function kiemTraChung(thuoc, maBoQua, conn) {
  const fields = {};
  if (!thuoc.TenThuoc) fields.TenThuoc = 'Vui lòng nhập tên thuốc';
  else if (thuoc.TenThuoc.length > 255) fields.TenThuoc = 'Tên thuốc quá dài';
  else {
    const trung = await thuocRepo.timTheoTen(thuoc.TenThuoc, conn);
    if (trung && trung.MaThuoc !== maBoQua) fields.TenThuoc = `Đã có trong danh mục: ${trung.TenThuoc}${trung.is_active ? '' : ' (đang ngừng sử dụng)'}`;
  }
  const donVi = await danhMucRepo.layDonViTinh(conn);
  if (!donVi.some((d) => d.MaDVT === thuoc.MaDVT)) fields.MaDVT = 'Chọn đơn vị tính';
  return fields;
}

// QĐ2: số loại thuốc đang sử dụng không vượt quá SoLoaiThuocToiDa
async function kiemTraSoLoai(toiDa, conn) {
  if ((await thuocRepo.demDangDung(conn)) >= toiDa) {
    throw new LoiNghiepVu(409, `Đã đủ ${toiDa}/${toiDa} loại thuốc đang sử dụng (QĐ2).`);
  }
}

export function them(duLieu) {
  return transaction(async (conn) => {
    // Khóa tham số này để hai người thêm cùng lúc phải xếp hàng, không trùng tên hay vượt số loại
    const toiDa = await thamSoRepo.laySo('SoLoaiThuocToiDa', { conn, khoa: true });
    const thuoc = {
      TenThuoc: gon(duLieu.TenThuoc),
      MaDVT: Number(duLieu.MaDVT) || 0,
      DonGiaNhap: soNguyen(duLieu.DonGiaNhap, 1, GIA_TOI_DA),
    };
    const fields = await kiemTraChung(thuoc, null, conn);
    if (thuoc.DonGiaNhap === null) fields.DonGiaNhap = 'Nhập số tiền lớn hơn 0';
    dungNeuCoLoi(fields);
    await kiemTraSoLoai(toiDa, conn);
    thuoc.DonGiaBan = tinhGiaBan(thuoc.DonGiaNhap, await thamSoRepo.laySo('TyLeGiaBan', { conn }));
    return { ...thuoc, MaThuoc: await thuocRepo.them(thuoc, conn) };
  });
}

export function sua(maThuoc, duLieu) {
  return transaction(async (conn) => {
    const toiDa = await thamSoRepo.laySo('SoLoaiThuocToiDa', { conn, khoa: true });
    const cu = await thuocRepo.timTheoMa(maThuoc, conn);
    if (!cu) throw new LoiNghiepVu(404, 'Không tìm thấy thuốc.');
    const thuoc = {
      TenThuoc: gon(duLieu.TenThuoc),
      MaDVT: Number(duLieu.MaDVT) || 0,
      DonGiaBan: soNguyen(duLieu.DonGiaBan, 1, GIA_TOI_DA),
      is_active: Boolean(duLieu.is_active),
    };
    const fields = await kiemTraChung(thuoc, maThuoc, conn);
    if (thuoc.DonGiaBan === null) fields.DonGiaBan = 'Nhập số tiền lớn hơn 0';
    dungNeuCoLoi(fields);
    if (thuoc.is_active && !cu.is_active) await kiemTraSoLoai(toiDa, conn);
    await thuocRepo.sua(maThuoc, thuoc, conn);
    return { ...thuoc, MaThuoc: maThuoc };
  });
}
