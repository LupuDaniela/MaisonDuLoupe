import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Landing.css';

function Landing() {
  const navigate = useNavigate();

  const handleGuestClick = () => {
    localStorage.setItem('userRole', 'guest');
    navigate('/menu'); 
  };

  const handleClientClick = () => {
    navigate('/client-auth');
  };

  const handleEmployeeClick = () => {
    navigate('/employee-auth');
  };

  return (
    <div className="landing-container">
      <div className="landing-overlay" />
      
      <div className="landing-content">
        <div className="landing-logo">
          <img src="/images/logo2.png" alt="Maison Du Loupe" />
        </div>
        
        <h1 className="landing-title">Maison Du Loupe</h1>
        <p className="landing-subtitle">Exclusivitate cu spirit neîmblânzit</p>
        
        <div className="role-buttons">
          <button className="role-btn guest-btn" onClick={handleGuestClick}>
            <span className="role-icon">👤</span>
            <span className="role-name">Guest</span>
            <span className="role-desc">Browse our menu</span>
          </button>

          <button className="role-btn client-btn" onClick={handleClientClick}>
            <span className="role-icon">🍽️</span>
            <span className="role-name">Client</span>
            <span className="role-desc">Order & Reserve</span>
          </button>

          <button className="role-btn employee-btn" onClick={handleEmployeeClick}>
            <span className="role-icon">👨‍💼</span>
            <span className="role-name">Employee</span>
            <span className="role-desc">Manage Restaurant</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Landing;