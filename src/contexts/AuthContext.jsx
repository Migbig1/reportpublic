import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Mock login - in real app would connect to backend
    const mockUser = {
      id: Date.now(),
      email,
      reportsToday: 0,
      createdAt: new Date().toISOString()
    };
    setUser(mockUser);
    localStorage.setItem('user', JSON.stringify(mockUser));
    return mockUser;
  };

  const register = async (email, password) => {
    // Mock register - in real app would connect to backend
    const mockUser = {
      id: Date.now(),
      email,
      reportsToday: 0,
      createdAt: new Date().toISOString()
    };
    setUser(mockUser);
    localStorage.setItem('user', JSON.stringify(mockUser));
    return mockUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const canSubmitReport = () => {
    if (!user) return false;
    return user.reportsToday < 3;
  };

  const incrementReportCount = () => {
    if (user) {
      const updatedUser = { ...user, reportsToday: user.reportsToday + 1 };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      canSubmitReport,
      incrementReportCount
    }}>
      {children}
    </AuthContext.Provider>
  );
};