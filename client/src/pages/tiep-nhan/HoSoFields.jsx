import { Field, Segment } from '../../components/ui.jsx';

export const HO_SO_TRONG = { HoTen: '', GioiTinh: '', NamSinh: '', DiaChi: '' };

// Bốn ô của hồ sơ bệnh nhân, dùng chung cho form tiếp nhận và hộp thoại sửa
export default function HoSoFields({ hoSo, onDoi, loi = {}, chiDoc = false }) {
  const o = (ten) => ({
    value: hoSo[ten] ?? '',
    onChange: (e) => onDoi({ ...hoSo, [ten]: e.target.value }),
    error: loi[ten],
    readOnly: chiDoc,
  });
  return (
    <>
      <Field label="Họ tên" required={!chiDoc} placeholder="VD: Nguyễn Văn A" {...o('HoTen')} />
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'start' }}>
        <Segment label="Giới tính" required={!chiDoc} options={['Nam', 'Nữ']} value={hoSo.GioiTinh} error={loi.GioiTinh}
          disabled={chiDoc} onChange={(v) => onDoi({ ...hoSo, GioiTinh: v })} />
        <Field label="Năm sinh" required={!chiDoc} inputMode="numeric" placeholder="VD: 1990" {...o('NamSinh')} />
      </div>
      <Field label="Địa chỉ" placeholder="Số nhà, đường, phường, quận" {...o('DiaChi')} />
    </>
  );
}
