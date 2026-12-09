import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { captureInitialUtms } from './lib/leads';
import { initPixel } from './lib/pixel';

// Capture UTMs on first load and initialize Meta Pixel only if VITE_META_PIXEL_ID is set
captureInitialUtms();
initPixel();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
