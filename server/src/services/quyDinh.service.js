// Thay đổi quy định và các danh mục (QĐ1, QĐ2, QĐ4, QĐ7, QĐ8)
import { transaction } from '../config/db.js';
import { LoiNghiepVu } from '../loi.js';
import * as danhMucRepo from '../repositories/danhMuc.repo.js';
import * as thamSoRepo from '../repositories/thamSo.repo.js';
import * as thuocRepo from '../repositories/thuoc.repo.js';
import { dungNeuCoLoi, gon, soNguyen } from './kiemTra.js';

// thamSo: tham số giới hạn số mục. bangDung: bảng đang dùng danh mục này.
const DANH_MUC = {
  'loai-benh': { nhan: 'loại bệnh', bang: 'LOAIBENH', khoa: 'MaLoaiBenh', ten: 'TenLoaiBenh', daiToiDa: 255, thamSo: 'SoLoaiBenhToiDa', bangDung: 'PHIEUKHAM' },
  'cach-dung': { nhan: 'cách dùng', bang: 'CACHDUNG', khoa: 'MaCachDung', ten: 'TenCachDung', daiToiDa: 255, thamSo: 'SoCachDungToiDa', bangDung: 'CT_DONTHUOC' },
  'don-vi-tinh': { nhan: 'đơn vị tính', bang: 'DONVITINH', khoa: 'MaDVT', ten: 'TenDVT', daiToiDa: 100, thamSo: 'SoDonViToiDa', bangDung: 'THUOC' },
};

function timDanhMuc(loai) {
  if (!Object.hasOwn(DANH_MUC, loai)) throw new LoiNghiepVu(404, 'Không có danh mục này.');
  return DANH_MUC[loai];
}

export async function layTatCa() {
  const [thamSo, ...ds] = await Promise.all([
    thamSoRepo.layTatCa(),
    ...Object.values(DANH_MUC).map((dm) => danhMucRepo.layKemSoLanDung(dm)),
  ]);
  return { thamSo, danhMuc: Object.fromEntries(Object.keys(DANH_MUC).map((loai, i) => [loai, ds[i]])) };
}

// ===== Tham số =====
const tuMot = (gt) => soNguyen(gt, 1, 1000);
const KIEM_TRA = {
  SoBenhNhanToiDa: [tuMot, 'Nhập số từ 1 đến 1000'],
  TienKham: [(gt) => soNguyen(gt, 0, 100_000_000), 'Nhập số tiền từ 0 trở lên'],
  TyLeGiaBan: [docTyLe, 'Nhập số lớn hơn 0, tối đa 10'],
  NguongTonThap: [(gt) => soNguyen(gt, 0, 1_000_000), 'Nhập số từ 0 trở lên'],
  SoLoaiBenhToiDa: [tuMot, 'Nhập số từ 1 đến 1000'],
  SoLoaiThuocToiDa: [tuMot, 'Nhập số từ 1 đến 1000'],
  SoDonViToiDa: [tuMot, 'Nhập số từ 1 đến 1000'],
  SoCachDungToiDa: [tuMot, 'Nhập số từ 1 đến 1000'],
  HanDungToiThieu: [(gt) => soNguyen(gt, 0, 120), 'Nhập số tháng từ 0 đến 120'],
};

// Nhận cả '1,2' và '1.2'
function docTyLe(gt) {
  const chu = String(gt ?? '').trim().replace(',', '.');
  const so = Number(chu);
  return chu && so > 0 && so <= 10 ? so : null;
}

// duLieu chỉ gồm các tham số muốn đổi, ví dụ { TienKham: 35000 }
export async function suaThamSo(duLieu) {
  const ten = Object.keys(KIEM_TRA).filter((t) => Object.hasOwn(duLieu, t));
  if (ten.length === 0) throw new LoiNghiepVu(400, 'Không có thay đổi nào.');

  await transaction(async (conn) => {
    const fields = {};
    const moi = {};
    for (const t of ten) {
      await thamSoRepo.laySo(t, { conn, khoa: true }); // không cho thêm mục mới trong lúc đang giảm giới hạn
      const [doc, loi] = KIEM_TRA[t];
      moi[t] = doc(duLieu[t]);
      if (moi[t] === null) fields[t] = loi;
    }
    // Giới hạn mới không được nhỏ hơn số mục đang có
    const dangCo = { SoLoaiThuocToiDa: () => thuocRepo.demDangDung(conn) };
    for (const dm of Object.values(DANH_MUC)) dangCo[dm.thamSo] = () => danhMucRepo.dem(dm, conn);
    for (const t of ten) {
      if (fields[t] || !dangCo[t]) continue;
      const n = await dangCo[t]();
      if (moi[t] < n) fields[t] = `Đang có ${n}, không giảm thấp hơn được`;
    }
    dungNeuCoLoi(fields);
    for (const t of ten) await thamSoRepo.sua(t, moi[t], conn);
  });
  return layTatCa();
}

// ===== Danh mục =====
function kiemTraTen(dm, ten) {
  const sach = gon(ten);
  if (!sach) dungNeuCoLoi({ Ten: `Vui lòng nhập tên ${dm.nhan}` });
  if (sach.length > dm.daiToiDa) dungNeuCoLoi({ Ten: `Tối đa ${dm.daiToiDa} ký tự` });
  return sach;
}

function baoTrung(err, ten) {
  if (err.code === 'ER_DUP_ENTRY') dungNeuCoLoi({ Ten: `“${ten}” đã có trong danh mục` });
  throw err;
}

export function themMuc(loai, tenNhap) {
  const dm = timDanhMuc(loai);
  const ten = kiemTraTen(dm, tenNhap);
  return transaction(async (conn) => {
    const toiDa = await thamSoRepo.laySo(dm.thamSo, { conn, khoa: true });
    if ((await danhMucRepo.dem(dm, conn)) >= toiDa) {
      throw new LoiNghiepVu(409, `Đã đủ ${toiDa}/${toiDa} ${dm.nhan} (QĐ2). Tăng quy định trước khi thêm.`);
    }
    return { Ma: await danhMucRepo.them(dm, ten, conn), Ten: ten };
  }).catch((err) => baoTrung(err, ten));
}

export async function suaMuc(loai, ma, tenNhap) {
  const dm = timDanhMuc(loai);
  const ten = kiemTraTen(dm, tenNhap);
  const co = await danhMucRepo.sua(dm, ma, ten).catch((err) => baoTrung(err, ten));
  if (!co) throw new LoiNghiepVu(404, `Không tìm thấy ${dm.nhan} này.`);
  return { Ma: ma, Ten: ten };
}

export async function xoaMuc(loai, ma) {
  const dm = timDanhMuc(loai);
  try {
    if (!(await danhMucRepo.xoa(dm, ma))) throw new LoiNghiepVu(404, `Không tìm thấy ${dm.nhan} này.`);
  } catch (err) {
    if (err.code?.startsWith('ER_ROW_IS_REFERENCED')) {
      throw new LoiNghiepVu(409, `Không xóa được vì ${dm.nhan} này đang được sử dụng.`);
    }
    throw err;
  }
}
