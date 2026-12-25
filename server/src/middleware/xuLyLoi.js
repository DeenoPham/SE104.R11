import { LoiNghiepVu } from '../loi.js';

// Mọi lỗi trong server đều đi về đây
export function xuLyLoi(err, req, res, next) {
  if (err instanceof LoiNghiepVu) {
    return res.status(err.status).json({ message: err.message, code: err.code, fields: err.fields });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Dữ liệu gửi lên không đúng định dạng.' });
  }
  console.error(err);
  res.status(500).json({ message: 'Máy chủ gặp lỗi. Xem chi tiết ở cửa sổ chạy server.' });
}
