import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/pages/CreateChild.css';

const CreateChild = () => {
  const [name, setName] = useState('');
  const [birth_date, setBirthDate] = useState('');
  const [gender, setGender] = useState('M');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(null);
    try {
      const response = await api.post('/children', { name, birth_date, gender });
      setSuccess({
        message: response.data.message,
        access_code: response.data.access_code
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear el niño');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(success.access_code);
    alert('✅ ¡Código copiado al portapapeles!');
  };

  return (
    <div className="create-child-container">
      <div className="create-child-card">
        <h1 className="create-child-title">LogicKids</h1>
        <h2 className="create-child-subtitle">Registrar Nuevo Niño</h2>

        {error && <div className="create-child-error">{error}</div>}

        {success && (
          <div className="create-child-success">
            <p>✅ {success.message}</p>
            <div className="code-container">
              <strong>Código de acceso:</strong>
              <div className="code-box">
                <span className="code-value">{success.access_code}</span>
                <button onClick={handleCopyCode} className="copy-btn">
                  📋 Copiar
                </button>
              </div>
            </div>
            <p className="create-child-note">
              ⚠️ ¡Guarda este código! Tu niño lo usará para jugar.
            </p>
            <button 
              onClick={() => navigate('/dashboard')} 
              className="success-dashboard-btn"
            >
              Ir al Dashboard
            </button>
          </div>
        )}

        {!success && (
          <>
            <form onSubmit={handleSubmit} className="create-child-form">
              <input
                type="text"
                placeholder="Nombre del niño"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="create-child-input"
                required
              />

              <input
                type="date"
                placeholder="Fecha de nacimiento"
                value={birth_date}
                onChange={(e) => setBirthDate(e.target.value)}
                className="create-child-input"
                required
              />

              <select value={gender} onChange={(e) => setGender(e.target.value)} className="create-child-select">
                <option value="M">👦 Masculino</option>
                <option value="F">👧 Femenino</option>
                <option value="O">🧒 Otro</option>
              </select>

              <button type="submit" disabled={loading} className="create-child-button">
                {loading ? 'Registrando...' : 'Registrar Niño'}
              </button>
            </form>

            <button onClick={() => navigate('/dashboard')} className="create-child-back-btn">
              Volver al Dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CreateChild;