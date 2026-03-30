import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('resumeai_auth') === 'true';
  });
  const [adminUser, setAdminUser] = useState(() => {
    return localStorage.getItem('resumeai_user') || '';
  });

  function login(username, password) {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setIsAuthenticated(true);
      setAdminUser(username);
      localStorage.setItem('resumeai_auth', 'true');
      localStorage.setItem('resumeai_user', username);
      return { success: true };
    }
    return { success: false, error: 'Invalid username or password' };
  }

  function logout() {
    setIsAuthenticated(false);
    setAdminUser('');
    localStorage.removeItem('resumeai_auth');
    localStorage.removeItem('resumeai_user');
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, adminUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
