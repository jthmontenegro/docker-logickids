import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/pages/ChildLogin.css';

const ChildLogin = () => {
  const [accessCode, setAccessCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/child-login', { access_code: accessCode });
      localStorage.setItem('child', JSON.stringify(response.data));
      navigate('/game');
    } catch (err) {
      setError(err.response?.data?.error || 'Código inválido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="child-login-container">
      <div className="child-login-card">
        <h1 className="child-login-title">LogicKids</h1>
        <h2 className="child-login-subtitle">Ingresa tu código</h2>
        <p className="child-login-description">Pídele a tus padres el código de 6 dígitos</p>

        {error && <div className="child-login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="child-login-form">
          <input
            type="text"
            placeholder="Código de 6 dígitos"
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            maxLength="6"
            className="child-login-input"
            required
          />
          <button type="submit" disabled={loading} className="child-login-button">
            {loading ? 'Verificando...' : 'Jugar'}
          </button>
        </form>

        <button onClick={() => navigate('/')} className="child-login-back-btn">
          Volver
        </button>
      </div>
    </div>
  );
};

export default ChildLogin;