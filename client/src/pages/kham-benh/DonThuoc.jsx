import Icon from '../../components/Icon.jsx';
import { MoTa } from '../../components/ui.jsx';
import { tien } from '../../lib/chu.js';

// Bảng thuốc trong đơn. Mỗi dòng của don: { MaThuoc, SoLuong, MaCachDung, NhaCungCap }
export default function DonThuoc({ danhMuc, don, loi, onSua }) {
  if (don.length === 0) {
    return (
      <div className="muted c" style={{ borderTop: '1px solid var(--line)', padding: 34 }}>
        <Icon name="pill" />
        <div style={{ marginTop: 6 }}>Chưa kê thuốc nào. Gõ tên thuốc ở ô tìm kiếm phía trên để thêm.</div>
        <div className="hint">Không kê thuốc thì hóa đơn chỉ tính tiền khám (QĐ4).</div>
      </div>
    );
  }

  const suaO = (dong, o, giaTri) =>
    onSua({ DonThuoc: don.map((t) => (t === dong ? { ...t, [o]: giaTri } : t)) }, `${o}_${dong.MaThuoc}`);
  const bo = ({ MaThuoc: ma }) =>
    onSua({ DonThuoc: don.filter((t) => t.MaThuoc !== ma) }, `SoLuong_${ma}`, `MaCachDung_${ma}`, `NhaCungCap_${ma}`);

  return (
    <div className="don">
      <table>
        <thead>
          <tr>
            <th className="c">#</th><th>Thuốc</th><th>ĐVT</th><th>Số lượng</th><th>Cách dùng</th><th>Nhà cung cấp</th>
            <th className="r">Đơn giá</th><th className="r">Thành tiền</th><th aria-label="Thao tác" />
          </tr>
        </thead>
        <tbody>
          {don.map((d, i) => {
            const t = danhMuc.thuoc.find((x) => x.MaThuoc === d.MaThuoc);
            const ten = t?.TenThuoc ?? 'Thuốc đã ngừng sử dụng';
            const ton = t?.SoLuongTon ?? 0;
            // Báo vượt tồn ngay khi đang gõ, không đợi bấm Lưu (QĐ2)
            const loiSoLuong = Number(d.SoLuong) > ton ? `Chỉ còn ${ton}` : loi[`SoLuong_${d.MaThuoc}`];
            const loiCachDung = loi[`MaCachDung_${d.MaThuoc}`];
            const loiNCC = loi[`NhaCungCap_${d.MaThuoc}`];
            const coLoi = Boolean(loiSoLuong || loiCachDung || loiNCC);
            return (
              <tr key={d.MaThuoc} className={coLoi ? 'has-err' : ''}>
                <td className="c num muted">{i + 1}</td>
                <td>
                  <b>{ten}</b>
                  <div className="hint">
                    Tồn: <span className="num">{ton}</span>
                    {ton <= danhMuc.nguongTonThap && (
                      <span style={{ color: ton === 0 ? 'var(--err)' : 'var(--warn)', fontWeight: 500 }}>
                        {ton === 0 ? ' · hết hàng' : ' · sắp hết'}
                      </span>
                    )}
                  </div>
                </td>
                <td>{t?.TenDVT}</td>
                <td>
                  <input className={`in num r ${loiSoLuong ? 'err' : ''}`} style={{ width: 84 }} type="number" min={1} max={ton}
                    aria-label={`Số lượng ${ten}`} aria-invalid={Boolean(loiSoLuong)} value={d.SoLuong}
                    onChange={(e) => suaO(d, 'SoLuong', e.target.value)} onWheel={(e) => e.currentTarget.blur()} />
                  <MoTa error={loiSoLuong} />
                </td>
                <td>
                  <select className={`in ${loiCachDung ? 'err' : ''}`} style={{ minWidth: 130 }} aria-label={`Cách dùng ${ten}`}
                    aria-invalid={Boolean(loiCachDung)} value={d.MaCachDung} onChange={(e) => suaO(d, 'MaCachDung', e.target.value)}>
                    <option value="">Chọn…</option>
                    {danhMuc.cachDung.map((c) => <option key={c.MaCachDung} value={c.MaCachDung}>{c.TenCachDung}</option>)}
                  </select>
                  <MoTa error={loiCachDung} />
                </td>
                <td>
                  <input className={`in ${loiNCC ? 'err' : ''}`} style={{ minWidth: 130 }} maxLength={255} aria-label={`Nhà cung cấp ${ten}`}
                    value={d.NhaCungCap} onChange={(e) => suaO(d, 'NhaCungCap', e.target.value)} />
                  <MoTa error={loiNCC} />
                </td>
                <td className="r num">{tien(t?.DonGiaBan ?? 0)}</td>
                <td className="r num"><b>{tien((t?.DonGiaBan ?? 0) * (Number(d.SoLuong) || 0))}</b></td>
                <td>
                  <button type="button" className="btn sm ico" title="Bỏ thuốc này" aria-label={`Bỏ ${ten}`} onClick={() => bo(d)}>
                    <Icon name="trash" size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
