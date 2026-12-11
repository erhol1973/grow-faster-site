import { hydrateRoot } from 'react-dom/client';
import App, { resolveLocaleFromLocation, resolveRouteFromLocation } from './App';
import './index.css';

const root = document.getElementById('root')!;
hydrateRoot(root, <App activeRoute={resolveRouteFromLocation()} locale={resolveLocaleFromLocation()} />);
