import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import AuthGate from './components/AuthGate.jsx';
import PublicBoard from './components/PublicBoard.jsx';
import './styles.css';

const isPublicRoute = window.location.pathname.replace(/\/+$/, '') === '/publico';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isPublicRoute ? <PublicBoard /> : <AuthGate><App /></AuthGate>}
  </React.StrictMode>,
);
