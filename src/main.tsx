import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    console.error('[BOSHRAKOM UnhandledPromiseRejection]', event.reason);
  });
  window.addEventListener('error', (event) => {
    if (event.message) {
      console.error('[BOSHRAKOM GlobalError]', event.message);
    }
  });
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <ErrorBoundary scope="app">
      <App />
    </ErrorBoundary>
  );
}
