// Lập phiếu nhập thuốc (BM7, QĐ7)
import { transaction } from '../config/db.js';
import { LoiNghiepVu } from '../loi.js';
import * as phieuNhapRepo from '../repositories/phieuNhap.repo.js';
import * as thamSoRepo from '../repositories/thamSo.repo.js';
import * as thuocRepo from '../repositories/thuoc.repo.js';
import { dungNeuCoLoi, gon, soNguyen } from './kiemTra.js';
import { congThang, hienNgay, homNay, kiemTraNgay, laNgay } from './ngay.js';
import { GIA_TOI_DA, tinhGiaBan } from './thuoc.service.js';

export const layGanDay = () => phieuNhapRepo.layGanDay(20);

export async function layTheoMa(maPhieuNhap) {
  const phieu = await phieuNhapRepo.timTheoMa(maPhieuNhap);
  if (!phieu) throw new LoiNghiepVu(404, 'Không tìm thấy phiếu nhập.');
  return { ...phieu, ChiTiet: await phieuNhapRepo.layChiTiet(maPhieuNhap) };
}

export async function lap({ NgayNhap, NhaCungCap, ChiTiet }) {
  const ngay = kiemTraNgay(String(NgayNhap ?? ''));
  const nhaCungCap = gon(NhaCungCap);
  const ds = (Array.isArray(ChiTiet) ? ChiTiet : []).map((c) => ({
    MaThuoc: Number(c?.MaThuoc) || 0,
    SoLuongNhap: soNguyen(c?.SoLuongNhap, 1, 1_000_000),
    DonGiaNhap: soNguyen(c?.DonGiaNhap, 1, GIA_TOI_DA),
    HanSuDung: String(c?.HanSuDung ?? ''),
  }));
  if (ds.length === 0) throw new LoiNghiepVu(400, 'Phiếu nhập chưa có thuốc nào.');
  if (new Set(ds.map((c) => c.MaThuoc)).size < ds.length) throw new LoiNghiepVu(400, 'Có thuốc bị nhập hai lần trong phiếu.');

  return transaction(async (conn) => {
    const kho = await thuocRepo.khoaTheoMa(ds.map((c) => c.MaThuoc), conn);
    const fields = {};
    if (ngay > homNay()) fields.NgayNhap = 'Không chọn ngày trong tương lai';
    if (!nhaCungCap) fields.NhaCungCap = 'Vui lòng nhập nhà cung cấp';
    else if (nhaCungCap.length > 255) fields.NhaCungCap = 'Tối đa 255 ký tự';
    const hanSomNhat = congThang(ngay, await thamSoRepo.laySo('HanDungToiThieu', { conn }));
    for (const c of ds) {
      if (!kho.some((t) => t.MaThuoc === c.MaThuoc)) fields[`SoLuongNhap_${c.MaThuoc}`] = 'Thuốc đã ngừng sử dụng';
      else if (c.SoLuongNhap === null) fields[`SoLuongNhap_${c.MaThuoc}`] = 'Phải lớn hơn 0'; // QĐ7
      if (c.DonGiaNhap === null) fields[`DonGiaNhap_${c.MaThuoc}`] = 'Phải lớn hơn 0';
      if (!laNgay(c.HanSuDung)) fields[`HanSuDung_${c.MaThuoc}`] = 'Chọn hạn sử dụng';
      else if (c.HanSuDung < hanSomNhat) fields[`HanSuDung_${c.MaThuoc}`] = `Từ ${hienNgay(hanSomNhat)} trở đi`; // QĐ7
    }
    dungNeuCoLoi(fields);

    const tyLe = await thamSoRepo.laySo('TyLeGiaBan', { conn });
    const MaPhieuNhap = await phieuNhapRepo.them(ngay, conn);
    for (const c of ds) {
      await phieuNhapRepo.themChiTiet(MaPhieuNhap, { ...c, NhaCungCap: nhaCungCap }, conn);
      await thuocRepo.nhapThem({ ...c, DonGiaBan: tinhGiaBan(c.DonGiaNhap, tyLe) }, conn);
    }
    return { MaPhieuNhap, SoLoai: ds.length, TongTien: ds.reduce((tong, c) => tong + c.SoLuongNhap * c.DonGiaNhap, 0) };
  });
}
