import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const savedToken = localStorage.getItem('ancar_token');
    const savedUser = localStorage.getItem('ancar_user');
    if (savedToken && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('ancar_token', token);
    localStorage.setItem('ancar_user', JSON.stringify(userData));
    setUser(userData);

    if (userData.role === 'MANAGER') navigate('/manager');
    else if (userData.role === 'TECHNICIAN') navigate('/technician');
    else if (userData.role === 'CUSTOMER') navigate('/customer');
  };

  const logout = () => {
    localStorage.removeItem('ancar_token');
    localStorage.removeItem('ancar_user');
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);