import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import '../styles/Auth.css';

const EmployeeAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: ''
  });

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (isLogin) {
        console.log('🔐 Logging in as employee...');
        
        const user = await login(formData.email, formData.password, 'employee');
        
        console.log('✅ Login successful, user:', user);
        
        toast.success('Welcome back, Employee!');
        
        setTimeout(() => {
          console.log('🔄 Redirecting to menu...');
          navigate('/menu');
          window.location.reload(); 
        }, 500);
        
      } else {
        console.log('📝 Registering as employee...');
        
        await register({ ...formData, role: 'employee' });
        
        toast.success('Employee registration successful! Please login.');
        setIsLogin(true);
      }
    } catch (error) {
      console.error('❌ Auth error:', error);
      toast.error(error.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Employee Access</h1>
            <p>{isLogin ? 'Login to manage restaurant' : 'Register as employee'}</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {!isLogin && (
              <>
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required={!isLogin}
                    placeholder="Enter first name"
                  />
                </div>

                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required={!isLogin}
                    placeholder="Enter last name"
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required={!isLogin}
                    placeholder="Enter phone number"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter email"
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter password"
              />
            </div>

            <button type="submit" className="btn-primary btn-full">
              {isLogin ? '🔐 Login' : '📝 Register'}
            </button>
          </form>

          <div className="auth-toggle">
            <p>
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <button onClick={() => setIsLogin(!isLogin)} className="toggle-btn">
                {isLogin ? 'Register' : 'Login'}
              </button>
            </p>
          </div>

          <button onClick={() => navigate('/')} className="btn-secondary btn-full">
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeAuth;