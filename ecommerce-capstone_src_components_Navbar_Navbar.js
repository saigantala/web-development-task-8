import React, { useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CartContext } from '../../contexts/CartContext';
import { AuthContext } from '../../contexts/AuthContext';
import './Navbar.css';

function Navbar() {
  const { totalItems } = useContext(CartContext);
  const { user, isAuthenticated, logout } = useContext(AuthContext);

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand">
          Shop<span>Sphere</span>
        </Link>

        <nav className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Products
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Cart
            <span className="cart-badge">{totalItems}</span>
          </NavLink>
          {isAuthenticated ? (
            <div className="nav-user">
              <span className="user-greeting">Hi, {user.name}</span>
              <button className="btn btn-outline btn-sm" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <NavLink to="/checkout" className="btn btn-primary btn-sm">
              Sign In / Checkout
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
