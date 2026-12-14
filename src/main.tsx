import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent unwanted runtime errors, ResizeObserver warnings, or mobile audio/media blips from showing alert overlays
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    // Gracefully handle image load errors, speech synthesis quirks, or resize loops without disturbing user
    if (
      e.message?.includes('ResizeObserver') ||
      e.message?.includes('speechSynthesis') ||
      e.message?.includes('AudioContext') ||
      e.message?.includes('Script error')
    ) {
      e.preventDefault();
    }
  });

  window.addEventListener('unhandledrejection', (e) => {
    // Prevent unhandled promise rejections (like audio autoplay block or network blip on mobile)
    e.preventDefault();
  });
}

createRoot(document.getElementById('root')!).render(<App />);
