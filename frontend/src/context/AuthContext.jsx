import { createContext, useContext, useState } from 'react'; import api from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) { const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('library_user') || 'null')); const [token, setToken] = useState(localStorage.getItem('library_token'));
  const login = async (data) => { const res = await api.post('/auth/login', data); localStorage.setItem('library_token', res.data.token); localStorage.setItem('library_user', JSON.stringify(res.data.user)); setToken(res.data.token); setUser(res.data.user); return res.data; };
  const logout = () => { localStorage.removeItem('library_token'); localStorage.removeItem('library_user'); setToken(null); setUser(null); }; return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>; }
export const useAuth = () => useContext(AuthContext);
