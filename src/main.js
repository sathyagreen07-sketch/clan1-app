import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.js';
import TreePreview from './TreePreview.js';

const showPreview = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('preview') === '2d';

createRoot(document.getElementById('root')).render(<StrictMode>
    {showPreview ? <TreePreview /> : <App />}
  </StrictMode>);

