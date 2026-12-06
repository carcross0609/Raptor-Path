import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './index.css';
import App from './App';
import { registerSW } from 'virtual:pwa-register';

// Apply the saved theme before first paint to avoid a flash.
try {
  if (localStorage.getItem('rp-theme') === 'light') document.documentElement.classList.remove('dark');
} catch {
  /* storage may be unavailable; dark is the default */
}

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
