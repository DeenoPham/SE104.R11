import { transaction } from '../config/db.js';
import { LoiNghiepVu } from '../loi.js';
import * as benhNhanRepo from '../repositories/benhNhan.repo.js';
import * as dsKhamRepo from '../repositories/danhSachKham.repo.js';
import * as thamSoRepo from '../repositories/thamSo.repo.js';
import { kiemTraHoSo } from './benhNhan.service.js';
import { homNay, kiemTraNgay } from './ngay.js';

export async function layTheoNgay(ngay) {
  const [danhSach, toiDa] = await Promise.all([
    dsKhamRepo.layTheoNgay(ngay),
    thamSoRepo.laySo('SoBenhNhanToiDa'),
  ]);
  return { ngay, toiDa, danhSach };
}

// Có MaBenhNhan: dùng lại hồ sơ cũ. Không có: tạo hồ sơ mới từ thông tin nhập vào.
export async function them({ NgayKham, MaBenhNhan, ...hoSo }) {
  const ngay = kiemTraNgay(String(NgayKham ?? ''));
  if (ngay < homNay()) {
    throw new LoiNghiepVu(400, 'Không thêm được vào ngày đã qua.', { fields: { NgayKham: 'Chọn từ hôm nay trở đi' } });
  }
  const moi = MaBenhNhan ? null : kiemTraHoSo(hoSo);

  return transaction(async (conn) => {
    // QĐ1: mỗi ngày nhận tối đa SoBenhNhanToiDa bệnh nhân
    const toiDa = await thamSoRepo.laySo('SoBenhNhanToiDa', { conn, khoa: true });
    const daCo = await dsKhamRepo.demTheoNgay(ngay, conn);
    if (daCo >= toiDa) {
      throw new LoiNghiepVu(409, `Đã đủ ${toiDa}/${toiDa} bệnh nhân trong ngày (QĐ1).`, { code: 'DU_SO_LUONG' });
    }

    const ma = moi ? await benhNhanRepo.them(moi, conn) : Number(MaBenhNhan);
    const bn = await benhNhanRepo.timTheoMa(ma, conn);
    if (!bn) throw new LoiNghiepVu(404, 'Không tìm thấy hồ sơ bệnh nhân.');

    try {
      const MaDSKham = await dsKhamRepo.them(ngay, ma, conn);
      return { ...bn, MaDSKham, SoThuTu: daCo + 1, ConTrong: toiDa - daCo - 1 };
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw new LoiNghiepVu(409, `${bn.HoTen} đã có trong danh sách khám ngày này.`, { code: 'TRUNG' });
      }
      throw err;
    }
  });
}

export async function xoa(maDSKham) {
  try {
    if (!(await dsKhamRepo.xoa(maDSKham))) {
      throw new LoiNghiepVu(404, 'Bệnh nhân không còn trong danh sách.');
    }
  } catch (err) {
    // Khóa ngoại từ PHIEUKHAM chặn việc xóa lượt đã khám
    if (err.code?.startsWith('ER_ROW_IS_REFERENCED')) {
      throw new LoiNghiepVu(409, 'Bệnh nhân đã có phiếu khám nên không bỏ khỏi danh sách được.');
    }
    throw err;
  }
}
