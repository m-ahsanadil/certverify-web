import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app.jsx';
import User from './user.jsx';
const path = window.location.pathname || '/';
const isUser = path.toLowerCase().startsWith('/user');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isUser ? <User /> : <App />}
  </StrictMode>,
);
