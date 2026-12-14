import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/style.css';

document.documentElement.classList.add('is-loading');   // the loader plays first
createRoot(document.getElementById('root')).render(<App />);
