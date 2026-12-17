import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

// Hockey-style fonts, bundled with the app (no external requests).
import '@fontsource/big-shoulders-display/700';
import '@fontsource/big-shoulders-display/900';
import '@fontsource/big-shoulders-text/500';
import '@fontsource/big-shoulders-text/700';
import './styles/global.css';

import App from './App.jsx';
import { AuthProvider } from './lib/AuthContext.jsx';

// HashRouter (#/path) needs no server redirects, so the static build
// works on any host without a netlify.toml or _redirects file.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
);
