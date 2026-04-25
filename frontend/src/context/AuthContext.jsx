import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    const savedData = localStorage.getItem('userData');

    if (token && savedData) {
      const data = JSON.parse(savedData);
      if (userType === 'store') setStore(data);
      else setUser(data);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const loginUser = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userType', 'user');
    localStorage.setItem('userData', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
    setStore(null);
  };

  const loginStore = (token, storeData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userType', 'store');
    localStorage.setItem('userData', JSON.stringify(storeData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setStore(storeData);
    setUser(null);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setStore(null);
  };

  return (
    <AuthContext.Provider value={{ user, store, loading, loginUser, loginStore, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
