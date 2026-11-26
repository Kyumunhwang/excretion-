import React from 'react';
import { createRoot } from 'react-dom/client';
import { SimulationProvider } from './context/SimulationContext';
import App from './App';

const container = document.getElementById('root');
if (!container) throw new Error('#root element not found in index.html');

createRoot(container).render(
  <React.StrictMode>
    <SimulationProvider>
      <App />
    </SimulationProvider>
  </React.StrictMode>
);
