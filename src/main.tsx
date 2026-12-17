import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applySiteTheme, getSavedSiteTheme} from './utils/theme.ts';

applySiteTheme(getSavedSiteTheme());

createRoot(document.getElementById('root')!).render(<App />);
