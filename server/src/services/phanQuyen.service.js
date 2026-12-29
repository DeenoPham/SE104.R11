// Quản lý tài khoản, nhóm người dùng và phân quyền
import bcrypt from 'bcryptjs';
import { transaction } from '../config/db.js';
import { QUYEN } from '../config/quyen.js';
import { LoiNghiepVu } from '../loi.js';
import * as taiKhoanRepo from '../repositories/taiKhoan.repo.js';
import { dungNeuCoLoi, gon } from './kiemTra.js';

const NHOM_ADMIN = 'admin'; // nhóm này luôn có toàn quyền, không cho sửa
// Tên hiện trên web của các nhóm có sẵn (TEN_NHOM trong client/src/lib/quyen.js), không cho đặt trùng
const TEN_CO_SAN = ['Quản trị viên', 'Quản lý', 'Bác sĩ', 'Nhân viên tiếp nhận'];

export async function layTatCa() {
  const [taiKhoan, nhom] = await Promise.all([taiKhoanRepo.layTatCa(), taiKhoanRepo.layNhom()]);
  return { taiKhoan, nhom };
}

function loiMatKhau(matKhau) {
  if (matKhau.length < 8) return 'Tối thiểu 8 ký tự';
  return Buffer.byteLength(matKhau) > 72 ? 'Mật khẩu quá dài' : null; // bcrypt chỉ dùng 72 byte đầu
}

async function timNhom(maNhom) {
  return (await taiKhoanRepo.layNhom()).find((n) => n.MaNhom === (Number(maNhom) || 0));
}

// Người được giao quyền quản lý tài khoản nhưng không phải quản trị viên
// thì không được đụng tới tài khoản quản trị viên hay tự tạo thêm quản trị viên.
function chiAdmin(nguoiLam, ...cacNhom) {
  if (nguoiLam.TenNhom !== NHOM_ADMIN && cacNhom.includes(NHOM_ADMIN)) {
    throw new LoiNghiepVu(403, 'Chỉ quản trị viên được thay đổi tài khoản quản trị viên.');
  }
}

export async function themTaiKhoan(nguoiLam, duLieu) {
  const username = String(duLieu.username ?? '').trim().toLowerCase();
  const full_name = gon(duLieu.full_name);
  const matKhau = String(duLieu.password ?? '');
  const nhom = await timNhom(duLieu.MaNhom);

  const fields = {};
  if (!/^[a-z0-9._]{3,50}$/.test(username)) fields.username = 'Từ 3 đến 50 ký tự: chữ không dấu, số, dấu chấm, gạch dưới';
  if (!full_name) fields.full_name = 'Vui lòng nhập họ tên';
  else if (full_name.length > 255) fields.full_name = 'Họ tên quá dài';
  if (loiMatKhau(matKhau)) fields.password = loiMatKhau(matKhau);
  if (!nhom) fields.MaNhom = 'Chọn nhóm người dùng';
  dungNeuCoLoi(fields);
  chiAdmin(nguoiLam, nhom.TenNhom);

  try {
    const id = await taiKhoanRepo.them({ username, matKhauBam: await bcrypt.hash(matKhau, 10), full_name, MaNhom: nhom.MaNhom });
    return { id, username, full_name };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') dungNeuCoLoi({ username: 'Tên đăng nhập đã tồn tại' });
    throw err;
  }
}

// password để trống nghĩa là giữ mật khẩu cũ
export async function suaTaiKhoan(nguoiLam, id, duLieu) {
  const cu = await taiKhoanRepo.timTheoId(id);
  if (!cu) throw new LoiNghiepVu(404, 'Không tìm thấy tài khoản.');
  const full_name = gon(duLieu.full_name);
  const matKhau = String(duLieu.password ?? '');
  const status = duLieu.status;
  const nhom = await timNhom(duLieu.MaNhom);

  const fields = {};
  if (!full_name) fields.full_name = 'Vui lòng nhập họ tên';
  else if (full_name.length > 255) fields.full_name = 'Họ tên quá dài';
  if (!nhom) fields.MaNhom = 'Chọn nhóm người dùng';
  if (!['active', 'inactive'].includes(status)) fields.status = 'Trạng thái không hợp lệ';
  if (matKhau && loiMatKhau(matKhau)) fields.password = loiMatKhau(matKhau);
  dungNeuCoLoi(fields);
  chiAdmin(nguoiLam, cu.TenNhom, nhom.TenNhom);
  // Nhờ quy tắc này nên luôn còn ít nhất một quản trị viên hoạt động
  if (id === nguoiLam.id && (status !== cu.status || nhom.MaNhom !== cu.MaNhom)) {
    throw new LoiNghiepVu(409, 'Không thể tự khóa hoặc tự đổi nhóm của chính mình.');
  }

  await taiKhoanRepo.sua(id, { full_name, MaNhom: nhom.MaNhom, status });
  if (matKhau) await taiKhoanRepo.doiMatKhau(id, await bcrypt.hash(matKhau, 10));
  return { id, username: cu.username, full_name, status };
}

export async function tuDoiMatKhau(nguoiLam, { matKhauCu, matKhauMoi }) {
  const { password } = await taiKhoanRepo.timTheoUsername(nguoiLam.username);
  const moi = String(matKhauMoi ?? '');
  const fields = {};
  if (!(await bcrypt.compare(String(matKhauCu ?? ''), password))) fields.matKhauCu = 'Mật khẩu hiện tại không đúng';
  if (loiMatKhau(moi)) fields.matKhauMoi = loiMatKhau(moi);
  dungNeuCoLoi(fields);
  await taiKhoanRepo.doiMatKhau(nguoiLam.id, await bcrypt.hash(moi, 10));
}

// ===== Nhóm và quyền: chỉ quản trị viên =====
function docQuyen(ds) {
  const quyen = [...new Set(Array.isArray(ds) ? ds : [])];
  if (!quyen.every((q) => Object.values(QUYEN).includes(q))) throw new LoiNghiepVu(400, 'Có chức năng không tồn tại.');
  return quyen;
}

function phaiLaAdmin(nguoiLam) {
  if (nguoiLam.TenNhom !== NHOM_ADMIN) throw new LoiNghiepVu(403, 'Chỉ quản trị viên được thay đổi phân quyền.');
}

export async function themNhom(nguoiLam, { TenNhom, quyen }) {
  phaiLaAdmin(nguoiLam);
  const ten = gon(TenNhom);
  if (!ten) dungNeuCoLoi({ TenNhom: 'Vui lòng nhập tên nhóm' });
  if (ten.length > 100) dungNeuCoLoi({ TenNhom: 'Tên nhóm quá dài' });
  if (TEN_CO_SAN.some((t) => t.toLowerCase() === ten.normalize('NFC').toLowerCase())) dungNeuCoLoi({ TenNhom: 'Nhóm này đã có' });
  const dsQuyen = docQuyen(quyen);
  try {
    return await transaction(async (conn) => {
      const MaNhom = await taiKhoanRepo.themNhom(ten, conn);
      await taiKhoanRepo.datQuyen(MaNhom, dsQuyen, conn);
      return { MaNhom, TenNhom: ten };
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') dungNeuCoLoi({ TenNhom: 'Nhóm này đã có' });
    throw err;
  }
}

// ds: [{ MaNhom, quyen: ['Tra cứu thuốc', ...] }], chỉ gồm các nhóm có thay đổi
export async function luuPhanQuyen(nguoiLam, ds) {
  phaiLaAdmin(nguoiLam);
  const nhom = await taiKhoanRepo.layNhom();
  const moi = (Array.isArray(ds) ? ds : []).map((d) => {
    const n = nhom.find((x) => x.MaNhom === d?.MaNhom);
    if (!n) throw new LoiNghiepVu(404, 'Không tìm thấy nhóm người dùng.');
    if (n.TenNhom === NHOM_ADMIN) throw new LoiNghiepVu(409, 'Quản trị viên luôn có toàn quyền, không sửa được.');
    return { MaNhom: n.MaNhom, quyen: docQuyen(d.quyen) };
  });
  await transaction(async (conn) => {
    for (const d of moi) await taiKhoanRepo.datQuyen(d.MaNhom, d.quyen, conn);
  });
  return layTatCa();
}
