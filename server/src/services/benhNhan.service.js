import { LoiNghiepVu } from '../loi.js';
import * as benhNhanRepo from '../repositories/benhNhan.repo.js';

// Kiểm tra thông tin nhập vào, trả về bản đã làm sạch để lưu
export function kiemTraHoSo(duLieu) {
  const bn = {
    HoTen: String(duLieu.HoTen ?? '').trim().replace(/\s+/g, ' '),
    GioiTinh: duLieu.GioiTinh,
    NamSinh: Number(duLieu.NamSinh),
    DiaChi: String(duLieu.DiaChi ?? '').trim() || null,
  };
  const namNay = new Date().getFullYear();
  const fields = {};
  if (!bn.HoTen) fields.HoTen = 'Vui lòng nhập họ tên';
  else if (bn.HoTen.length > 255) fields.HoTen = 'Họ tên quá dài';
  if (!['Nam', 'Nữ'].includes(bn.GioiTinh)) fields.GioiTinh = 'Chọn Nam hoặc Nữ';
  if (!Number.isInteger(bn.NamSinh) || bn.NamSinh < 1900 || bn.NamSinh > namNay) {
    fields.NamSinh = `Nhập năm từ 1900 đến ${namNay}`;
  }
  if (bn.DiaChi?.length > 500) fields.DiaChi = 'Địa chỉ quá dài';
  const soLoi = Object.keys(fields).length;
  if (soLoi) throw new LoiNghiepVu(400, `Kiểm tra ${soLoi} trường được đánh dấu đỏ.`, { fields });
  return bn;
}

export async function tim(tuKhoa, ngay) {
  const ten = String(tuKhoa ?? '').trim();
  return ten ? benhNhanRepo.timTheoTen(ten, ngay) : [];
}

export async function sua(ma, duLieu) {
  const bn = kiemTraHoSo(duLieu);
  if (!(await benhNhanRepo.timTheoMa(ma))) throw new LoiNghiepVu(404, 'Không tìm thấy bệnh nhân.');
  await benhNhanRepo.sua(ma, bn);
  return benhNhanRepo.timTheoMa(ma);
}
