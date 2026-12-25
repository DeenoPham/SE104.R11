// Lỗi nghiệp vụ: thông báo sẽ hiện thẳng cho người dùng.
// fields: lỗi của từng ô nhập, ví dụ { HoTen: 'Vui lòng nhập họ tên' }
export class LoiNghiepVu extends Error {
  constructor(status, message, { code, fields } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}
