import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { SessionProvider } from './lib/session.jsx';
import { demanderStockagePersistant } from './lib/stockage.js';
import './styles.css';

demanderStockagePersistant();

createRoot(document.getElementById('racine')).render(
  <StrictMode>
    <SessionProvider>
      <App />
    </SessionProvider>
  </StrictMode>,
);
