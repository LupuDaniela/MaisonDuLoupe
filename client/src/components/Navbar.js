import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import '../styles/Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNavbar, setShowNavbar] = useState(true);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('userRole');
    navigate('/');
  };

  const userRole = user?.role || localStorage.getItem('userRole') || 'guest';

  useEffect(() => {
    if (location.pathname === '/client-auth' || location.pathname === '/employee-auth') {
      setShowNavbar(false);
    } else {
      setShowNavbar(true);
    }
  }, [location.pathname]);

  if (!showNavbar) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <img src="/images/logo2.png" alt="Logo" className="navbar-logo" />
          <span className="navbar-title">Maison Du Loupe</span>
        </Link>

        <ul className="navbar-menu">
          {userRole === 'guest' && (
            <>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/menu">Meniu</Link></li>
              <li><Link to="/client-auth">Login Client</Link></li>
              <li><Link to="/employee-auth">Login Angajat</Link></li>
            </>
          )}

          {userRole === 'client' && (
            <>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/menu">Meniu</Link></li>
              <li><Link to="/reservations">Rezervări</Link></li>
              <li><Link to="/orders">Comenzile Mele</Link></li>
              <li>
                <Link to="/cart" className="cart-link">
                  🛒 Coș
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </Link>
              </li>
              <li><Link to="/profile">Profil</Link></li>
              <li>
                <button onClick={handleLogout} className="btn-outline">
                  Logout
                </button>
              </li>
            </>
          )}

          {userRole === 'employee' && (
            <>
              <li><Link to="/menu">Meniu (Manager)</Link></li>
              <li><Link to="/reservations">Toate Rezervările</Link></li>
              <li><Link to="/orders">Toate Comenzile</Link></li>
              <li><Link to="/profile">Profil</Link></li>
              <li>
                <button onClick={handleLogout} className="btn-outline btn-employee">
                  Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
