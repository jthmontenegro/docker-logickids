import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import ChildrenList from './pages/ChildrenList';
import CreateChild from './pages/CreateChild';
import ChildLogin from './pages/ChildLogin';
import Game from './pages/Game';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="app-wrapper">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />} />
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/dashboard" element={<ProtectedRoute><ChildrenList /></ProtectedRoute>} />
          <Route path="/create-child" element={<ProtectedRoute><CreateChild /></ProtectedRoute>} />
          <Route path="/child-login" element={<ChildLogin />} />
          <Route path="/game" element={<Game />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;