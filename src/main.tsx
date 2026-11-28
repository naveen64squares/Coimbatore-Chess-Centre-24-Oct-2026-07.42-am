import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
if (gaId) {
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: unknown[]) {
    window.dataLayer.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', gaId);
}

// Silent new-visitor notification — fires once per session, never blocks or errors
try {
  if (!sessionStorage.getItem('ccc_visitor_notified')) {
    sessionStorage.setItem('ccc_visitor_notified', 'true');
    fetch('https://xesexi1002.app.n8n.cloud/webhook/b3161907-d4a9-4a13-b221-3f85f0696a38', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        page: window.location.pathname,
        referrer: document.referrer || 'Direct',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        device: /Mobi|Android/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {});
  }
} catch {
  // Silent — never affect page load or show errors
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
