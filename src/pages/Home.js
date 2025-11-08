import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ImageSlider from '../components/ImageSlider';
import '../styles/Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showRoleSelection, setShowRoleSelection] = useState(false);

  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    const hasSelectedRole = userRole || user;
    
    if (!hasSelectedRole) {
      setShowRoleSelection(true);
    }
  }, [user]);

  const handleGuestClick = () => {
    localStorage.setItem('userRole', 'guest');
    setShowRoleSelection(false);
  };

  const handleClientClick = () => {
    navigate('/client-auth');
  };

  const handleEmployeeClick = () => {
    navigate('/employee-auth');
  };

  const sliderImages = [
    {
      url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1470',
      alt: 'Fine Dining',
      caption: 'Experience Excellence'
    },
    {
      url: 'https://images.unsplash.com/photo-1574966739987-65e38db0f7ce?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1171',
      alt: 'Gourmet Food',
      caption: 'Culinary Masterpieces'
    },
    {
      url: 'https://images.unsplash.com/photo-1715358955247-dc49753b2574?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1470',
      alt: 'Restaurant Interior',
      caption: 'Elegant Ambiance'
    },
  ];

  return (
    <div className="home">
        {showRoleSelection && (
          <div className="role-selection-overlay">
            <div className="role-selection-content">
              <div className="role-selection-logo">
                <img src="/images/logo2.png" alt="Maison Du Loupe" />
              </div>
              
              <h1 className="role-selection-title">MAISON DU LOUPE</h1>
              <p className="role-selection-subtitle">Exclusivitate cu spirit neîmblânzit</p>
              
              <div className="role-selection-buttons">
                <button className="role-selection-btn guest-btn" onClick={handleGuestClick}>
                  <span className="role-icon">👤</span>
                  <span className="role-name">GUEST</span>
                  <span className="role-desc">Browse our menu</span>
                </button>

                <button className="role-selection-btn client-btn" onClick={handleClientClick}>
                  <span className="role-icon">🍽️</span>
                  <span className="role-name">CLIENT</span>
                  <span className="role-desc">Order & Reserve</span>
                </button>

                <button className="role-selection-btn employee-btn" onClick={handleEmployeeClick}>
                  <span className="role-icon">👨‍💼</span>
                  <span className="role-name">EMPLOYEE</span>
                  <span className="role-desc">Manage Restaurant</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {!showRoleSelection && (
          <>
            <ImageSlider images={sliderImages} />

            <section className="hero-section">
              <div className="hero-content">
                <h1>Welcome to Maison Du Loupe</h1>
                <p className="hero-subtitle">
                  Where culinary art meets exceptional service
                </p>
                <div className="hero-buttons">
                  <Link to="/menu" className="btn-primary">
                    View Menu
                  </Link>
                  <Link to="/reservations" className="btn-secondary">
                    Make Reservation
                  </Link>
                </div>
              </div>
            </section>

            <section className="features-section">
              <div className="container">
                <h2 className="section-title">Why Choose Us</h2>
                <div className="features-grid">
                  <div className="feature-card">
                    <div className="feature-icon">🍽️</div>
                    <h3>Fine Dining</h3>
                    <p>
                      Experience exquisite cuisine prepared by world-class chefs
                      using the finest ingredients.
                    </p>
                  </div>

                  <div className="feature-card">
                    <div className="feature-icon">🌟</div>
                    <h3>Premium Quality</h3>
                    <p>
                      We source only the highest quality ingredients, ensuring every
                      dish is a masterpiece.
                    </p>
                  </div>

                  <div className="feature-card">
                    <div className="feature-icon">⚡</div>
                    <h3>Fast Delivery</h3>
                    <p>
                      Enjoy restaurant-quality meals delivered to your door within
                      40 minutes.
                    </p>
                  </div>

                  <div className="feature-card">
                    <div className="feature-icon">💎</div>
                    <h3>Elegant Atmosphere</h3>
                    <p>
                      Dine in our sophisticated setting designed for memorable
                      experiences.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="menu-preview-section">
              <div className="container">
                <h2 className="section-title">Our Specialties</h2>
                <div className="menu-preview-grid">
                  <div className="menu-preview-card">
                    <img
                      src="https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600"
                      alt="Breakfast"
                    />
                    <div className="menu-preview-content">
                      <h3>Breakfast</h3>
                      <p>Start your day with our continental breakfast selection</p>
                      <Link to="/menu?category=Breakfast" className="btn-link">
                        Explore →
                      </Link>
                    </div>
                  </div>

                  <div className="menu-preview-card">
                    <img
                      src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600"
                      alt="Main Course"
                    />
                    <div className="menu-preview-content">
                      <h3>Main Course</h3>
                      <p>Savor our signature dishes crafted to perfection</p>
                      <Link to="/menu?category=Main Course - Meat & Poultry" className="btn-link">
                        Explore →
                      </Link>
                    </div>
                  </div>

                  <div className="menu-preview-card">
                    <img
                      src="https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600"
                      alt="Desserts"
                    />
                    <div className="menu-preview-content">
                      <h3>Desserts</h3>
                      <p>Indulge in our decadent dessert collection</p>
                      <Link to="/menu?category=Desserts" className="btn-link">
                        Explore →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="cta-section">
              <div className="cta-content">
                <h2>Ready to Experience Excellence?</h2>
                <p>Join us for an unforgettable dining experience</p>
                <Link to="/client-auth" className="btn-primary-large">
                  Get Started
                </Link>
              </div>
            </section>
          </>
        )}
    </div>
  );
};

export default Home;