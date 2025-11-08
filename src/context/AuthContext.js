import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        console.log('✅ User restored from localStorage:', parsedUser);
      } catch (error) {
        console.error('❌ Error parsing saved user:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role = 'client') => {
    try {
      console.log('🔐 Attempting login as:', role);
      console.log('📧 Email:', email);
      
      const endpoint = role === 'employee' 
        ? 'http://localhost:5000/api/employees/login'
        : 'http://localhost:5000/api/clients/login';

      console.log('🔗 Endpoint:', endpoint);

      const response = await axios.post(endpoint, { 
        email, 
        password 
      });
      
      console.log('✅ Login response:', response.data);

      const { token, user: userData } = response.data;

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      const userWithRole = {
        ...userData,
        role: role
      };

      setUser(userWithRole);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userWithRole));
      localStorage.setItem('userRole', role);

      console.log('✅ User logged in successfully:', userWithRole);

      return userWithRole;
    } catch (error) {
      console.error('❌ Login error:', error);
      console.error('❌ Error response:', error.response?.data);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      console.log('📝 Attempting registration as:', userData.role);
      console.log('📝 User data:', userData);
      
      const endpoint = userData.role === 'employee'
        ? 'http://localhost:5000/api/employees/register'
        : 'http://localhost:5000/api/clients/register';

      console.log('🔗 Endpoint:', endpoint);

      const response = await axios.post(endpoint, userData);
      
      console.log('✅ Registration successful:', response.data);

      return response.data;
    } catch (error) {
      console.error('❌ Registration error:', error);
      console.error('❌ Error response:', error.response?.data);
      throw error;
    }
  };

  const logout = () => {
    console.log('👋 Logging out...');
    
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    delete axios.defaults.headers.common['Authorization'];

    console.log('✅ Logout complete');
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};