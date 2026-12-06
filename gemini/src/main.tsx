import { hydrateRoot } from 'react-dom/client';
import App, { resolveRouteFromLocation } from './App';
import './index.css';

const root = document.getElementById('root')!;
hydrateRoot(root, <App activeRoute={resolveRouteFromLocation()} />);
