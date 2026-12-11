import { createContext, useContext, useEffect, useState } from 'react'; import api from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('library_user') || 'null'));
  const [token, setToken] = useState(localStorage.getItem('library_token'));
  const logout = () => { localStorage.removeItem('library_token'); localStorage.removeItem('library_user'); setToken(null); setUser(null); };
  useEffect(() => { const onLogout = () => logout(); window.addEventListener('library:logout', onLogout); if (token) api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => {}); return () => window.removeEventListener('library:logout', onLogout); }, []);
  const login = async (data) => { const res = await api.post('/auth/login', data); localStorage.setItem('library_token', res.data.token); localStorage.setItem('library_user', JSON.stringify(res.data.user)); setToken(res.data.token); setUser(res.data.user); return res.data; };
  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
