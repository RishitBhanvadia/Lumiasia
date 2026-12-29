import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Option2App from './option2/Option2App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Option2App />
  </StrictMode>,
);
