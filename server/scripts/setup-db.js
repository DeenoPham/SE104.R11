// Tạo database, tạo bảng và thêm dữ liệu mẫu. Chạy: npm run db:setup
// Chạy lại nhiều lần không mất dữ liệu: bảng đã có thì giữ (chỉ thêm cột còn thiếu), đã có tài khoản thì không thêm mẫu nữa.
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import { env } from '../src/config/env.js';
import { QUYEN } from '../src/config/quyen.js';
import { homNay } from '../src/services/ngay.js';

// Mật khẩu chung của các tài khoản mẫu, chỉ dùng khi học và demo
const MAT_KHAU_MAU = 'phongmach123';

const THAMSO = {
  SoBenhNhanToiDa: 40, TienKham: 30000, NguongTonThap: 10, HanDungToiThieu: 6,
};
const Q = QUYEN;
const NHOM = {
  admin: Object.values(Q),
  manager: [Q.TRA_CUU_BN, Q.TRA_CUU_THUOC, Q.BAO_CAO],
  doctor: [Q.KHAM, Q.TRA_CUU_BN, Q.TRA_CUU_THUOC],
  pharmacy_reception: [Q.TIEP_NHAN, Q.TRA_CUU_BN, Q.HOA_DON, Q.TRA_CUU_THUOC, Q.NHAP_THUOC],
};
const TAI_KHOAN = [
  ['admin', 'Nguyễn Minh Tâm', 'admin', 'active'],
  ['quanly.ha', 'Lê Thu Hà', 'manager', 'active'],
  ['bacsi.vinh', 'Phạm Quang Vinh', 'doctor', 'active'],
  ['tiepnhan.mai', 'Trần Ngọc Mai', 'pharmacy_reception', 'active'],
  ['tiepnhan.khoa', 'Đỗ Anh Khoa', 'pharmacy_reception', 'inactive'],
];
const LOAIBENH = ['Cảm cúm', 'Viêm họng', 'Đau dạ dày', 'Tăng huyết áp', 'Rối loạn tiêu hóa'];
const DONVITINH = ['Viên', 'Chai'];
const CACHDUNG = ['Uống sau ăn', 'Uống trước ăn', 'Ngậm', 'Uống khi sốt'];
const THUOC = [
  // tên, mã đơn vị tính, tồn kho, đơn giá, còn sử dụng
  ['Paracetamol 500mg', 1, 820, 1500, true], ['Amoxicillin 500mg', 1, 8, 3200, true],
  ['Siro ho Prospan', 2, 34, 85000, true], ['Omeprazole 20mg', 1, 240, 2800, true],
  ['Vitamin C 500mg', 1, 460, 1200, true], ['Strepsils', 1, 6, 2500, true],
  ['Amlodipine 5mg', 1, 300, 1800, true], ['Berberin 100mg', 1, 150, 600, true],
  ['Siro Ích Nhi', 2, 0, 42000, false],
];
// Cột cuối là trạng thái lượt khám hôm nay; null = có hồ sơ nhưng hôm nay không khám
const BENHNHAN = [
  ['Nguyễn Văn An', 'Nam', 1985, '12 Lê Lợi, Q.1, TP.HCM', 'da_thanh_toan'],
  ['Trần Thị Bích', 'Nữ', 1992, '45 Nguyễn Trãi, Q.5, TP.HCM', 'cho_thanh_toan'],
  ['Lê Hoàng Cường', 'Nam', 1978, '8 Võ Văn Ngân, TP. Thủ Đức', 'da_thanh_toan'],
  ['Phạm Thị Dung', 'Nữ', 2001, '102 CMT8, Q.3, TP.HCM', 'cho_thanh_toan'],
  ['Bùi Thanh Hương', 'Nữ', 1988, '61 Trường Chinh, Tân Bình', 'cho_kham'],
  ['Ngô Văn Khánh', 'Nam', 1972, '19 Kha Vạn Cân, TP. Thủ Đức', 'cho_kham'],
  ['Đỗ Thị Lan', 'Nữ', 1995, '88 Nguyễn Văn Linh, Q.7, TP.HCM', 'cho_kham'],
  ['Nguyễn Văn Bình', 'Nam', 1979, '5 Pasteur, Q.3, TP.HCM', null],
  ['Nguyễn Văn Tài', 'Nam', 2003, '9 Hậu Giang, Q.6, TP.HCM', null],
];
// Các lần khám trước đây, để thử phần lịch sử và kê lại đơn. Thuốc: [mã thuốc, số lượng, mã cách dùng]
const LAN_KHAM_CU = [
  { benhNhan: 'Bùi Thanh Hương', cachDay: 195, trieuChung: 'Sốt, sổ mũi', loaiBenh: 1,
    thuoc: [[1, 10, 4], [5, 10, 1]] },
  { benhNhan: 'Bùi Thanh Hương', cachDay: 57, trieuChung: 'Đau rát họng', loaiBenh: 2,
    thuoc: [[1, 10, 4], [2, 14, 1], [5, 10, 1]] },
];

// Bệnh nhân khám rải rác trong tháng trước, để màn Báo cáo tháng có số liệu
const BENH_NHAN_THANG_TRUOC = [
  ['Huỳnh Gia Bảo', 'Nam', 2016], ['Lý Mỹ Châu', 'Nữ', 1983], ['Võ Thành Đạt', 'Nam', 1990], ['Mai Thu Giang', 'Nữ', 1998],
  ['Đinh Quốc Hùng', 'Nam', 1965], ['Trương Ngọc Khuê', 'Nữ', 2008], ['Cao Minh Long', 'Nam', 1987], ['Tạ Bích Ngân', 'Nữ', 1976],
];
const DON_MAU = [
  ['Sốt, ho', 1, [[1, 10, 4], [5, 10, 1]]],
  ['Đau rát họng', 2, [[2, 14, 1], [1, 6, 4]]],
  ['Đau thượng vị sau ăn', 3, [[4, 14, 2]]],
  ['Chóng mặt, nhức đầu', 4, [[7, 30, 1]]],
  ['Tiêu chảy, đầy hơi', 5, [[8, 20, 2]]],
  ['Khám sức khỏe', 1, []],
];
// Phiếu nhập cũ: số ngày trước, nhà cung cấp và [mã thuốc, số lượng, đơn giá nhập, còn hạn bao nhiêu tháng]. Tồn kho ở trên đã gồm các lần nhập này.
const PHIEU_NHAP_CU = [
  { cachDay: 34, nhaCungCap: 'Dược Hậu Giang', thuoc: [[1, 500, 1500, 24], [5, 300, 1200, 18], [3, 20, 85000, 12]] },
  { cachDay: 12, nhaCungCap: 'Pymepharco', thuoc: [[4, 100, 2800, 24], [7, 200, 1800, 36]] },
];

const { database, ...ketNoi } = env.db;
const db = await mysql.createConnection({ ...ketNoi, charset: 'utf8mb4', multipleStatements: true }).catch((e) => {
  console.error(`Không kết nối được MySQL: ${e.message || e.code}`);
  console.error('Kiểm tra MySQL đã bật chưa và DB_USER, DB_PASSWORD trong server/.env');
  process.exit(1);
});

const them = async (sql, values) => (await db.execute(sql, values))[0].insertId;

async function themPhieuKham({ maDS, maBacSi, trieuChung, loaiBenh, daPhat, thuoc }) {
  const maPK = await them(
    'INSERT INTO PHIEUKHAM (MaDSKham, MaBacSi, TrieuChung, MaLoaiBenh, DaPhatThuoc) VALUES (?, ?, ?, ?, ?)',
    [maDS, maBacSi, trieuChung, loaiBenh, daPhat],
  );
  for (const [maThuoc, soLuong, maCachDung] of thuoc) {
    await them(
      'INSERT INTO CT_DONTHUOC (MaPhieuKham, MaThuoc, SoLuong, MaCachDung, DonGia) VALUES (?, ?, ?, ?, ?)',
      [maPK, maThuoc, soLuong, maCachDung, THUOC[maThuoc - 1][3]],
    );
  }
  return maPK;
}

async function themDuLieuMau() {
  for (const [ten, giaTri] of Object.entries(THAMSO)) {
    await them('INSERT INTO THAMSO VALUES (?, ?)', [ten, String(giaTri)]);
  }
  for (const ten of LOAIBENH) await them('INSERT INTO LOAIBENH (TenLoaiBenh) VALUES (?)', [ten]);
  for (const ten of DONVITINH) await them('INSERT INTO DONVITINH (TenDVT) VALUES (?)', [ten]);
  for (const ten of CACHDUNG) await them('INSERT INTO CACHDUNG (TenCachDung) VALUES (?)', [ten]);

  const maChucNang = {};
  for (const ten of Object.values(QUYEN)) {
    maChucNang[ten] = await them('INSERT INTO CHUCNANG (TenChucNang) VALUES (?)', [ten]);
  }
  const maNhom = {};
  for (const [ten, dsQuyen] of Object.entries(NHOM)) {
    maNhom[ten] = await them('INSERT INTO NHOMNGUOIDUNG (TenNhom) VALUES (?)', [ten]);
    for (const q of dsQuyen) await them('INSERT INTO PHANQUYEN VALUES (?, ?)', [maNhom[ten], maChucNang[q]]);
  }
  const bam = await bcrypt.hash(MAT_KHAU_MAU, 10);
  const maUser = {};
  for (const [username, hoTen, nhom, status] of TAI_KHOAN) {
    maUser[username] = await them(
      'INSERT INTO USERS (username, password, full_name, MaNhom, status) VALUES (?, ?, ?, ?, ?)',
      [username, bam, hoTen, maNhom[nhom], status],
    );
  }
  for (const [ten, dvt, ton, gia, conDung] of THUOC) {
    await them(
      'INSERT INTO THUOC (TenThuoc, MaDVT, SoLuongTon, DonGia, is_active) VALUES (?, ?, ?, ?, ?)',
      [ten, dvt, ton, gia, conDung],
    );
  }
  const themHoaDon = (maPK, daTra) => them(
    'INSERT INTO HOADON (MaPhieuKham, MaNguoiLap, TienKham, DaThanhToan) VALUES (?, ?, ?, ?)',
    [maPK, maUser['tiepnhan.mai'], THAMSO.TienKham, daTra],
  );
  const maBenhNhan = {};
  for (const [hoTen, gioiTinh, namSinh, diaChi, trangThai] of BENHNHAN) {
    const maBN = await them(
      'INSERT INTO BENHNHAN (HoTen, GioiTinh, NamSinh, DiaChi) VALUES (?, ?, ?, ?)',
      [hoTen, gioiTinh, namSinh, diaChi],
    );
    maBenhNhan[hoTen] = maBN;
    if (!trangThai) continue;
    const maDS = await them('INSERT INTO DANHSACHKHAM (NgayKham, MaBenhNhan) VALUES (?, ?)', [homNay(), maBN]);
    if (trangThai === 'cho_kham') continue;
    const daTra = trangThai === 'da_thanh_toan';
    const maPK = await themPhieuKham({
      maDS, maBacSi: maUser['bacsi.vinh'], trieuChung: 'Sốt nhẹ, ho', loaiBenh: 1, daPhat: daTra,
      thuoc: [[1, 10, 1]],
    });
    await themHoaDon(maPK, daTra);
  }
  for (const k of LAN_KHAM_CU) {
    const maDS = await them(
      'INSERT INTO DANHSACHKHAM (NgayKham, MaBenhNhan) VALUES (CURRENT_DATE - INTERVAL ? DAY, ?)',
      [k.cachDay, maBenhNhan[k.benhNhan]],
    );
    await themHoaDon(await themPhieuKham({ ...k, maDS, maBacSi: maUser['bacsi.vinh'], daPhat: true }), true);
  }

  const maBNCu = [];
  for (const [hoTen, gioiTinh, namSinh] of BENH_NHAN_THANG_TRUOC) {
    maBNCu.push(await them('INSERT INTO BENHNHAN (HoTen, GioiTinh, NamSinh) VALUES (?, ?, ?)', [hoTen, gioiTinh, namSinh]));
  }
  const [nam, thang] = homNay().split('-').map(Number);
  const thangTruoc = thang === 1 ? `${nam - 1}-12` : `${nam}-${String(thang - 1).padStart(2, '0')}`;
  for (let ngay = 2; ngay <= 28; ngay += 2) {
    for (let k = 0; k <= ngay % 3; k++) {
      const [trieuChung, loaiBenh, thuoc] = DON_MAU[(ngay / 2 + k) % DON_MAU.length];
      const maDS = await them('INSERT INTO DANHSACHKHAM (NgayKham, MaBenhNhan) VALUES (?, ?)',
        [`${thangTruoc}-${String(ngay).padStart(2, '0')}`, maBNCu[(ngay / 2 + k * 3) % maBNCu.length]]);
      await themHoaDon(await themPhieuKham({ maDS, maBacSi: maUser['bacsi.vinh'], trieuChung, loaiBenh, daPhat: true, thuoc }), true);
    }
  }
  for (const { cachDay, nhaCungCap, thuoc } of PHIEU_NHAP_CU) {
    const maPN = await them('INSERT INTO PHIEUNHAP (NgayNhap) VALUES (CURRENT_DATE - INTERVAL ? DAY)', [cachDay]);
    for (const [maThuoc, soLuong, donGia, conHan] of thuoc) {
      await them(
        `INSERT INTO CT_PHIEUNHAP (MaPhieuNhap, MaThuoc, NhaCungCap, SoLuongNhap, DonGiaNhap, HanSuDung)
         VALUES (?, ?, ?, ?, ?, CURRENT_DATE - INTERVAL ? DAY + INTERVAL ? MONTH)`,
        [maPN, maThuoc, nhaCungCap, soLuong, donGia, cachDay, conHan],
      );
    }
  }
}

// Database tạo từ bản cũ: sửa các cột cho giống schema.sql, giữ nguyên dữ liệu còn lại
async function nangCap() {
  const [cot] = await db.query('SELECT TABLE_NAME AS bang, COLUMN_NAME AS cot FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()');
  const coCot = (bang, ten) => cot.some((c) => c.bang.toUpperCase() === bang && c.cot === ten);

  if (!coCot('CT_PHIEUNHAP', 'HanSuDung')) {
    await db.query(`ALTER TABLE CT_PHIEUNHAP
      ADD COLUMN NhaCungCap VARCHAR(255) NULL AFTER MaThuoc,
      ADD COLUMN HanSuDung DATE NULL AFTER DonGiaNhap`);
    console.log('Đã thêm cột Nhà cung cấp và Hạn sử dụng cho phiếu nhập');
  }
  // Phiếu nhập mẫu của bản cũ chưa có hai thông tin này
  for (const { nhaCungCap, thuoc } of PHIEU_NHAP_CU) {
    for (const [maThuoc, soLuong, donGia, conHan] of thuoc) {
      await db.execute(
        `UPDATE CT_PHIEUNHAP c JOIN PHIEUNHAP n ON n.MaPhieuNhap = c.MaPhieuNhap
            SET c.NhaCungCap = COALESCE(c.NhaCungCap, ?), c.HanSuDung = COALESCE(c.HanSuDung, n.NgayNhap + INTERVAL ? MONTH)
          WHERE c.MaThuoc = ? AND c.SoLuongNhap = ? AND c.DonGiaNhap = ?`,
        [nhaCungCap, conHan, maThuoc, soLuong, donGia],
      );
    }
  }
  const [[{ trong }]] = await db.query('SELECT COUNT(*) AS trong FROM CT_PHIEUNHAP WHERE NhaCungCap IS NULL OR HanSuDung IS NULL');
  if (trong) {
    console.log(`Còn ${trong} dòng phiếu nhập cũ thiếu nhà cung cấp hoặc hạn sử dụng. Điền xong thì chạy lại lệnh này.`);
  } else {
    await db.query('ALTER TABLE CT_PHIEUNHAP MODIFY NhaCungCap VARCHAR(255) NOT NULL, MODIFY HanSuDung DATE NOT NULL');
  }

  if (coCot('CT_DONTHUOC', 'NhaCungCap')) {
    await db.query('ALTER TABLE CT_DONTHUOC DROP COLUMN NhaCungCap');
    console.log('Đã bỏ cột Nhà cung cấp khỏi đơn thuốc');
  }
  // Mỗi thuốc nay chỉ có một đơn giá: giữ giá đang bán. Giá nhập xem ở phiếu nhập
  if (coCot('THUOC', 'DonGiaBan')) {
    await db.query('ALTER TABLE THUOC CHANGE DonGiaBan DonGia DECIMAL(12,2) NOT NULL DEFAULT 0, DROP COLUMN DonGiaNhap');
    console.log('Đã gộp đơn giá nhập và đơn giá bán của thuốc thành một đơn giá');
  }
  await db.query("DELETE FROM THAMSO WHERE TenThamSo IN ('TyLeGiaBan', 'SoLoaiBenhToiDa', 'SoLoaiThuocToiDa', 'SoDonViToiDa', 'SoCachDungToiDa')");
  // Hai quyền này nay là một. Nhóm đang có một trong hai thì được giữ quyền đã gộp
  const [[dsKham]] = await db.query("SELECT MaChucNang FROM CHUCNANG WHERE TenChucNang = 'Lập danh sách khám'");
  if (dsKham) {
    await db.beginTransaction();
    await db.execute(
      `INSERT IGNORE INTO PHANQUYEN (MaNhom, MaChucNang)
       SELECT p.MaNhom, c.MaChucNang FROM PHANQUYEN p JOIN CHUCNANG c ON c.TenChucNang = 'Tiếp nhận bệnh nhân' WHERE p.MaChucNang = ?`,
      [dsKham.MaChucNang],
    );
    await db.execute('DELETE FROM CHUCNANG WHERE MaChucNang = ?', [dsKham.MaChucNang]);
    await db.execute("UPDATE CHUCNANG SET TenChucNang = ? WHERE TenChucNang = 'Tiếp nhận bệnh nhân'", [QUYEN.TIEP_NHAN]);
    await db.commit();
    console.log('Đã gộp quyền Lập danh sách khám vào quyền tiếp nhận');
  }

  await db.query('ALTER TABLE BAOCAODOANHTHU MODIFY TongDoanhThu DECIMAL(14,2) NOT NULL');
  await db.query('ALTER TABLE CT_BAOCAODOANHTHU MODIFY TyLe DECIMAL(5,2) NOT NULL');
  await db.query("INSERT IGNORE INTO THAMSO VALUES ('HanDungToiThieu', ?)", [String(THAMSO.HanDungToiThieu)]);
}

try {
  const ten = mysql.escapeId(database);
  await db.query(`CREATE DATABASE IF NOT EXISTS ${ten} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await db.query(`USE ${ten}`);
  await db.query(await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8'));
  console.log(`Đã tạo các bảng trong database ${database}`);

  const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM USERS');
  if (n > 0) {
    await nangCap();
    console.log('Database đã có dữ liệu, không thêm dữ liệu mẫu.');
  } else {
    await db.beginTransaction();
    await themDuLieuMau();
    await db.commit();
    console.log('Đã thêm dữ liệu mẫu. Tên đăng nhập và mật khẩu mẫu: xem đầu file server/scripts/setup-db.js');
  }
} catch (e) {
  await db.rollback();
  console.error(`Lỗi khi tạo database: ${e.message}`);
  process.exitCode = 1;
} finally {
  await db.end();
}
