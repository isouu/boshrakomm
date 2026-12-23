import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

if (typeof window !== 'undefined') {
  const isBenignViteWsError = (reason: unknown): boolean => {
    const message =
      reason instanceof Error ? reason.message : typeof reason === 'string' ? reason : '';
    const stack = reason instanceof Error && typeof reason.stack === 'string' ? reason.stack : '';
    return (
      message.includes('WebSocket closed without opened') &&
      (stack.includes('@vite/client') || !stack)
    );
  };

  window.addEventListener('unhandledrejection', (event) => {
    if (isBenignViteWsError(event.reason)) {
      event.preventDefault();
      return;
    }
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
