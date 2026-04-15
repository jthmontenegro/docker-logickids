import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/pages/Game.css';

const Game = () => {
  const [child, setChild] = useState(null);
  const [selectedMode, setSelectedMode] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const childData = localStorage.getItem('child');
    if (!childData) {
      navigate('/child-login');
      return;
    }
    setChild(JSON.parse(childData));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('child');
    navigate('/child-login');
  };

  const modes = [
    {
      id: 'sumas',
      name: 'Sumas',
      icon: '➕',
      color: '#4CAF50',
      bgColor: '#e8f5e9',
      levels: [1, 2, 3, 4, 5],
      description: 'Aprende a sumar números'
    },
    {
      id: 'restas',
      name: 'Restas',
      icon: '➖',
      color: '#FF9800',
      bgColor: '#fff3e0',
      levels: [1, 2, 3, 4, 5],
      description: 'Domina las restas'
    },
    {
      id: 'multiplicacion',
      name: 'Multiplicación',
      icon: '✖️',
      color: '#2196F3',
      bgColor: '#e3f2fd',
      levels: [1, 2, 3, 4, 5],
      description: 'Practica las tablas'
    },
    {
      id: 'division',
      name: 'División',
      icon: '➗',
      color: '#9C27B0',
      bgColor: '#f3e5f5',
      levels: [1, 2, 3, 4, 5],
      description: 'Divide y aprende'
    },
    {
      id: 'secuencias',
      name: 'Secuencias',
      icon: '🔢',
      color: '#00BCD4',
      bgColor: '#e0f7fa',
      levels: [1, 2, 3],
      description: 'Encuentra el patrón'
    },
    {
      id: 'patrones',
      name: 'Patrones',
      icon: '🎨',
      color: '#E91E63',
      bgColor: '#fce4ec',
      levels: [1, 2, 3],
      description: 'Completa la serie'
    }
  ];

  if (!child) {
    return (
      <div className="game-loading">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  if (selectedMode && selectedLevel) {
    const mode = modes.find(m => m.id === selectedMode);
    return (
      <div className="game-container">
        <div className="game-content">
          <div className="game-header-info">
            <h2>🎮 {child.name} · {child.age} años</h2>
            <button onClick={handleLogout} className="game-logout-btn">Salir</button>
          </div>
          <div className="game-area">
            <h2>{mode?.name} - Nivel {selectedLevel}</h2>
            <p className="coming-soon">¡Juego en desarrollo! Próximamente preguntas de {mode?.name}</p>
            <button 
              onClick={() => { setSelectedLevel(null); setSelectedMode(null); }}
              className="back-btn"
            >
              ← Volver a modos
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (selectedMode) {
    const mode = modes.find(m => m.id === selectedMode);
    return (
      <div className="game-container">
        <div className="game-content">
          <div className="game-header-info">
            <h2>🎮 {child.name} · {child.age} años</h2>
            <button onClick={handleLogout} className="game-logout-btn">Salir</button>
          </div>
          
          <button onClick={() => setSelectedMode(null)} className="back-btn">
            ← Volver a modos
          </button>
          
          <div className="mode-header">
            <span className="mode-icon">{mode.icon}</span>
            <h2 style={{ color: mode.color }}>{mode.name}</h2>
            <p>{mode.description}</p>
          </div>

          <div className="levels-grid">
            {mode.levels.map(level => (
              <div
                key={level}
                className="level-card"
                style={{ backgroundColor: mode.bgColor, borderColor: mode.color }}
                onClick={() => setSelectedLevel(level)}
              >
                <div className="level-number" style={{ backgroundColor: mode.color }}>
                  {level}
                </div>
                <h3>Nivel {level}</h3>
                <p>⭐ {level * 10} puntos</p>
                <button className="play-btn" style={{ backgroundColor: mode.color }}>Jugar</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-content">
        <div className="game-header-info">
          <h2>🎮 {child.name} · {child.age} años</h2>
          <button onClick={handleLogout} className="game-logout-btn">Salir</button>
        </div>

        <div className="welcome">
          <h2>¡Hola, {child.name}! 👋</h2>
          <p>Elige un modo de juego para comenzar</p>
        </div>

        <div className="modes-grid">
          {modes.map(mode => (
            <div
              key={mode.id}
              className="mode-card"
              style={{ backgroundColor: mode.bgColor }}
              onClick={() => setSelectedMode(mode.id)}
            >
              <div className="mode-icon" style={{ backgroundColor: mode.color }}>
                {mode.icon}
              </div>
              <h3 style={{ color: mode.color }}>{mode.name}</h3>
              <p>{mode.description}</p>
              <div className="levels-badge">
                {mode.levels.length} niveles
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Game;