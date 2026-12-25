// Giữ thông tin người đang đăng nhập cho cả web. Trong component: const { user, coQuyen } = useAuth();
import { createContext, useContext, useEffect, useState } from 'react';
import { api, token } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [dangTai, setDangTai] = useState(() => Boolean(token.lay()));
  const [loi, setLoi] = useState('');

  useEffect(() => {
    const hetPhien = () => setUser(null);
    window.addEventListener('het-phien', hetPhien);
    // Tải lại trang: còn token thì hỏi server xem đang là ai
    if (token.lay()) {
      api.toi()
        .then(setUser)
        .catch((e) => e.status !== 401 && setLoi(e.message))
        .finally(() => setDangTai(false));
    }
    return () => window.removeEventListener('het-phien', hetPhien);
  }, []);

  async function dangNhap(username, password) {
    const kq = await api.dangNhap(username, password);
    token.luu(kq.token);
    setUser(kq.user);
  }

  function dangXuat() {
    token.xoa();
    setUser(null);
  }

  const coQuyen = (quyen) => Boolean(user?.quyen.includes(quyen));

  if (dangTai) return null;
  if (loi) {
    return (
      <main>
        <p style={{ marginBottom: 14 }}>{loi}</p>
        <button className="btn" onClick={() => window.location.reload()}>Thử lại</button>
      </main>
    );
  }
  return <AuthContext value={{ user, dangNhap, dangXuat, coQuyen }}>{children}</AuthContext>;
}
