import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import '../styles/pages/ChildrenList.css';

const ChildrenList = () => {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    try {
      const response = await api.get('/children');
      setChildren(response.data);
    } catch (err) {
      setError('Error al cargar los niños');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChild = () => {
    navigate('/create-child');
  };

  const handleCopyCode = (code, name) => {
    navigator.clipboard.writeText(code);
    alert(`✅ Código de ${name} copiado: ${code}`);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando tus niños...</p>
      </div>
    );
  }

  return (
    <div className="children-container">
      <div className="children-content">
        <div className="children-header">
          <h2 className="children-title">👶 Mis Niños</h2>
          <button onClick={handleCreateChild} className="children-create-btn">
            ➕ Nuevo Niño
          </button>
        </div>

        {error && <div className="children-error">{error}</div>}

        {children.length === 0 ? (
          <div className="children-empty">
            <div className="empty-icon">👨‍👩‍👧</div>
            <p>No tienes niños registrados</p>
            <button onClick={handleCreateChild} className="children-create-btn">
              Crear mi primer niño
            </button>
          </div>
        ) : (
          <div className="children-grid">
            {children.map((child, index) => (
              <div 
                key={child.child_id} 
                className="child-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="child-avatar">
                  {child.gender === 'M' ? '👦' : child.gender === 'F' ? '👧' : '🧒'}
                </div>
                <h3 className="child-name">{child.name}</h3>
                <p className="child-age">🎂 {child.age} años</p>
                <div className="child-code-container">
                  <span className="child-code-label">🔑 Código:</span>
                  <span className="child-code-value">{child.access_code}</span>
                  <button 
                    onClick={() => handleCopyCode(child.access_code, child.name)}
                    className="copy-code-btn"
                    title="Copiar código"
                  >
                    📋
                  </button>
                </div>
                <button 
                  onClick={() => navigate(`/child/${child.child_id}`)}
                  className="child-detail-btn"
                >
                  Ver Detalles
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChildrenList;