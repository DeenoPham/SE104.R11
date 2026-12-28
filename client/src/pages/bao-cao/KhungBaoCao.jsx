import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import Tabs from '../../components/Tabs.jsx';
import { Chip, Empty, Note, PageHead } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { hienNgay, homNay } from '../../lib/ngay.js';
import { TAB_BAO_CAO } from '../../lib/quyen.js';

// Phần chung của hai báo cáo: chọn tháng, lập / cập nhật, in.
// loai: dùng cho đường dẫn bản in. children(baoCao): nội dung.
export default function KhungBaoCao({ loai, children }) {
  const [params, setParams] = useSearchParams();
  const [namNay, thangNay] = homNay().split('-').map(Number);
  const thang = Number(params.get('thang')) || thangNay;
  const nam = Number(params.get('nam')) || namNay;
  const [bc, setBc] = useState(null);
  const [loi, setLoi] = useState('');
  const [dangLap, setDangLap] = useState(false);

  useEffect(() => {
    let conDung = true;
    setBc(null);
    setLoi('');
    api.xemBaoCao(thang, nam).then((d) => conDung && setBc(d)).catch((e) => conDung && setLoi(e.message));
    return () => { conDung = false; };
  }, [thang, nam]);

  async function lap() {
    setDangLap(true);
    setLoi('');
    try {
      setBc(await api.lapBaoCao(thang, nam));
    } catch (e) {
      setLoi(e.message);
    }
    setDangLap(false);
  }

  const duoi = `?thang=${thang}&nam=${nam}`;
  const doi = (moi) => setParams({ thang, nam, ...moi }, { replace: true });
  const cacNam = [...new Set([nam, ...Array.from({ length: 5 }, (_, i) => namNay - i)])].sort((a, b) => b - a);
  const tuongLai = nam > namNay || (nam === namNay && thang > thangNay);

  return (
    <>
      <PageHead title="Báo cáo tháng" sub="Tổng hợp từ các hóa đơn đã thanh toán theo ngày khám">
        <select className="in" style={{ width: 132, height: 40 }} aria-label="Tháng" value={thang} onChange={(e) => doi({ thang: e.target.value })}>
          {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>Tháng {i + 1}</option>)}
        </select>
        <select className="in" style={{ width: 104, height: 40 }} aria-label="Năm" value={nam} onChange={(e) => doi({ nam: e.target.value })}>
          {cacNam.map((n) => <option key={n}>{n}</option>)}
        </select>
        {bc?.daLap && <Link className="btn" to={`/bao-cao/in${duoi}&loai=${loai}`}><Icon name="printer" size={18} />In báo cáo</Link>}
      </PageHead>
      <Tabs ds={TAB_BAO_CAO} duoi={duoi} />
      {loi && <div style={{ marginBottom: 18 }}><Note kind="w">{loi}</Note></div>}

      {bc && !bc.daLap && (
        <div className="card">
          <Empty icon="chart" title={`Chưa lập báo cáo tháng ${thang}/${nam}`}>
            {tuongLai ? <p>Chưa đến kỳ báo cáo của tháng này.</p> : !bc.coHoaDon ? <p>Tháng này chưa có hóa đơn nào được thanh toán.</p> : (
              <>
                {nam === namNay && thang === thangNay && (
                  <p>Tháng này chưa kết thúc: nếu lập bây giờ, số liệu tính đến {hienNgay(homNay())} và có thể cập nhật lại sau.</p>
                )}
                <button className="btn p lg" style={{ marginTop: 14 }} disabled={dangLap} onClick={lap}><Icon name="chart" size={18} />Lập báo cáo tháng {thang}/{nam}</button>
              </>
            )}
          </Empty>
        </div>
      )}
      {bc?.daLap && (
        <>
          <div className="report-bar">
            <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
              {bc.canLapLai ? (
                <>
                  <Chip kind="warn">Số liệu cần cập nhật</Chip>
                  <span style={{ fontSize: 'var(--label)' }}>Có hóa đơn mới thanh toán sau thời điểm lập báo cáo. Bấm Cập nhật để tính lại.</span>
                </>
              ) : (
                <>
                  <Chip kind="ok">Báo cáo đã đồng bộ</Chip>
                  <span className="muted" style={{ fontSize: 'var(--label)' }}>Kỳ báo cáo tháng {thang}/{nam} khớp với toàn bộ hóa đơn đã thanh toán</span>
                </>
              )}
            </div>
            <button className={`btn sm ${bc.canLapLai ? 'p' : ''}`} disabled={dangLap} onClick={lap}>
              <Icon name="refresh" size={15} />{dangLap ? 'Đang cập nhật…' : 'Cập nhật'}
            </button>
          </div>
          {children(bc)}
        </>
      )}
    </>
  );
}
