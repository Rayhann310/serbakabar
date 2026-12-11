import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const origFetch = window.fetch;
window.fetch = (input, init = {}) => {
  const token = localStorage.getItem('cms_token');
  if (token && typeof input === 'string' && input.startsWith('/api')) {
    init.headers = { ...(init.headers || {}), Authorization: `Bearer ${token}` };
  }
  return origFetch(input, init);
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
