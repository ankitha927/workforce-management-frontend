import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginAPI, getMeAPI } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('wf_token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // On mount — rehydrate user from token
  useEffect(() => {
    const init = async () => {
      const stored = localStorage.getItem('wf_token');
      if (!stored) { setLoading(false); return; }
      try {
        const res = await getMeAPI();
        setUser(res.data.user);
      } catch {
        localStorage.removeItem('wf_token');
        localStorage.removeItem('wf_user');
        setToken(null);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const res = await loginAPI({ email, password });
      const { token: jwt, user: userData } = res.data;
      localStorage.setItem('wf_token', jwt);
      localStorage.setItem('wf_user', JSON.stringify(userData));
      setToken(jwt);
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(msg);
      return { success: false, message: msg };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('wf_token');
    localStorage.removeItem('wf_user');
    setToken(null);
    setUser(null);
  }, []);

  // Role helpers
const isAdmin    = user?.role === 'Super Admin';
const isHR       = user?.role === 'HR Manager';
const isManager  = user?.role === 'Manager';
const isEmployee = user?.role === 'Employee';

  const hasRole = (...roles) =>
    roles.some(r => r.toLowerCase() === user?.role?.toLowerCase());

  return (
    <AuthContext.Provider value={{
      user, token, loading, error,
      login, logout,
      isAdmin, isHR, isManager, isEmployee,
      hasRole,
      isAuthenticated: !!token && !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
