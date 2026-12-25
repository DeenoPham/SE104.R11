// Các thành phần nhỏ dùng lại ở nhiều màn
import { useEffect, useId, useRef } from 'react';
import Icon from './Icon.jsx';

export function PageHead({ title, sub, children }) {
  return (
    <div className="ph">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      <div className="row">{children}</div>
    </div>
  );
}

// Nhãn trạng thái. kind: ok (xanh), w (viền xanh), b (đỏ), n (xám), p (pastel)
export const Chip = ({ kind, children }) => <span className={`chip ${kind}`}><span className="dot" />{children}</span>;

// Khung thông báo. kind: w (lỗi), i (thông tin)
export const Note = ({ kind = 'i', icon, children }) => (
  <div className={`note ${kind}`} role={kind === 'w' ? 'alert' : undefined}>
    <Icon name={icon ?? (kind === 'w' ? 'alert' : 'info')} /><span>{children}</span>
  </div>
);

export const Empty = ({ icon, title, children }) => (
  <div className="empty">
    <div className="ei"><Icon name={icon} size={32} /></div>
    <h3 className="h3">{title}</h3>
    <div className="muted">{children}</div>
  </div>
);

// Ô nhập có nhãn và dòng báo lỗi. Các thuộc tính khác (value, onChange, type...) chuyển thẳng cho <input>
export function Field({ label, required, error, hint, icon, ...input }) {
  const id = useId();
  return (
    <div className="f">
      <label htmlFor={id}>{label}{required && <i> *</i>}</label>
      <div className={icon ? 'srch' : undefined}>
        {icon && <Icon name={icon} />}
        <input id={id} className={`in ${input.readOnly ? 'ro' : ''} ${error ? 'err' : ''}`}
          aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-mo-ta` : undefined} {...input} />
      </div>
      <MoTa id={`${id}-mo-ta`} error={error} hint={hint} />
    </div>
  );
}

// Danh sách xổ xuống. options: [{ value, label }]
export function Select({ label, required, error, options, chuaChon = 'Chọn…', hint, ...select }) {
  const id = useId();
  return (
    <div className="f">
      <label htmlFor={id}>{label}{required && <i> *</i>}</label>
      <select id={id} className={`in ${error ? 'err' : ''}`} aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-mo-ta` : undefined} {...select}>
        <option value="">{chuaChon}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <MoTa id={`${id}-mo-ta`} error={error} hint={hint} />
    </div>
  );
}

// Chọn một trong vài giá trị, ví dụ Nam / Nữ
export function Segment({ label, required, error, options, value, onChange, disabled }) {
  const id = useId();
  return (
    <div className="f" role="group" aria-labelledby={id}>
      <label id={id}>{label}{required && <i> *</i>}</label>
      <div className={`seg ${error ? 'err' : ''}`}>
        {options.map((o) => (
          <button key={o} type="button" className={o === value ? 'on' : ''} aria-pressed={o === value}
            disabled={disabled} onClick={() => onChange(o)}>{o}</button>
        ))}
      </div>
      <MoTa error={error} />
    </div>
  );
}

// Dòng bật / tắt
export function Switch({ label, hint, checked, onChange, disabled }) {
  return (
    <div className="row khung" style={{ justifyContent: 'space-between' }}>
      <div><b>{label}</b><div className="hint">{hint}</div></div>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled}
        className={`sw ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)} />
    </div>
  );
}

// Dòng nhỏ dưới ô nhập: lỗi (đỏ) hoặc gợi ý
export function MoTa({ id, error, hint }) {
  if (error) return <span id={id} className="emsg"><Icon name="alert" size={14} />{error}</span>;
  return hint ? <span id={id} className="hint">{hint}</span> : null;
}

// Hộp thoại. Đóng bằng nút X hoặc phím Esc. rong: hộp rộng hơn, phai: khung trượt ở cạnh phải
export function Modal({ title, sub, icon, danger, rong, phai, onClose, footer, children }) {
  const hop = useRef(null);
  useEffect(() => {
    // showModal: trình duyệt tự giữ phím Tab bên trong và trả con trỏ về chỗ cũ khi đóng
    const el = hop.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog className={`hop-thoai ${phai ? 'phai' : ''}`} ref={hop} aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className={phai ? 'drawer' : `modal ${rong ? 'rong' : ''}`}>
        <div className="mh">
          {icon && <div className={`mi ${danger ? 'err' : ''}`}><Icon name={icon} size={22} /></div>}
          <div className="sp"><h2 className="h3">{title}</h2>{sub && <p className="muted">{sub}</p>}</div>
          <button type="button" className="icon-btn" aria-label="Đóng" onClick={onClose}><Icon name="x" /></button>
        </div>
        <div className="mb">{children}</div>
        <div className="mf">{footer}</div>
      </div>
    </dialog>
  );
}

// Thông báo thành công ở góc phải, tự tắt sau 5 giây.
// Đặt key khác nhau cho mỗi thông báo để đếm lại từ đầu.
export function Toast({ title, message, onClose }) {
  const dong = useRef(onClose);
  useEffect(() => { dong.current = onClose; });
  useEffect(() => {
    const hen = setTimeout(() => dong.current(), 5000);
    return () => clearTimeout(hen);
  }, []);
  return (
    <div className="toast" role="status">
      <Icon name="check" size={22} />
      <div className="sp"><b>{title}</b><div>{message}</div></div>
      <button type="button" aria-label="Đóng thông báo" onClick={onClose}><Icon name="x" size={16} /></button>
    </div>
  );
}
