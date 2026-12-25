// Khung xem trước khi in, dùng chung cho các biểu mẫu. a5: giấy A5, không có thì A4
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function TrangIn({ ten, dong, a5, sanSang, loi, children }) {
  return (
    <div className="pv" style={{ minHeight: '100vh' }}>
      <div className="pvbar">
        <Icon name="printer" /><b style={{ fontSize: 18 }}>Xem trước khi in · {ten}</b>
        <div className="sp" />
        <Link className="btn" to={dong}>Đóng</Link>
        <button className="btn p" onClick={() => window.print()} disabled={!sanSang}><Icon name="printer" />In</button>
      </div>
      <div className={`sheet ${a5 ? 'a5' : ''}`}>
        {loi && <p>{loi}</p>}
        {sanSang && (
          <div className="sh">
            <div><b>PHÒNG MẠCH UIT</b><br />Khu phố 6, P. Linh Trung, TP. Thủ Đức</div>
            <div style={{ textAlign: 'right' }}>In lúc {new Date().toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
