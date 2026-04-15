import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/components/Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const isChild = localStorage.getItem('child');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChildLogout = () => {
    localStorage.removeItem('child');
    navigate('/');
  };

  if (isChild) {
    return (
      <nav className="navbar">
        <div className="navbar-logo">
          <Link to="/game">LogicKids</Link>
        </div>
        <div className="navbar-links">
          <Link to="/game" className="navbar-link">🎮 Jugar</Link>
          <button onClick={handleChildLogout} className="navbar-btn">Salir</button>
        </div>
      </nav>
    );
  }

  if (isAuthenticated) {
    return (
      <nav className="navbar">
        <div className="navbar-logo">
          <Link to="/dashboard">LogicKids</Link>
        </div>
        <div className="navbar-links">
          <Link to="/dashboard" className="navbar-link">👶 Mis Niños</Link>
          <Link to="/create-child" className="navbar-link">➕ Nuevo Niño</Link>
          <span className="navbar-user">👨‍💼 Hola, {user?.name}</span>
          <button onClick={handleLogout} className="navbar-btn">Salir</button>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/">LogicKids</Link>
      </div>
      <div className="navbar-links">
        <Link to="/login" className="navbar-link">Iniciar Sesión</Link>
        <Link to="/register" className="navbar-link">Registrarse</Link>
        <Link to="/child-login" className="navbar-child-link">👶 Soy Niño</Link>
      </div>
    </nav>
  );
};

export default Navbar;