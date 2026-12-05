import { hydrateRoot } from 'react-dom/client';
import App, { resolveRouteFromLocation } from './App';
import './index.css';

const root = document.getElementById('root')!;
const locales = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]'))
  .filter(link => /^(fr|en)/i.test(link.hreflang))
  .map(link => ({ href: new URL(link.href).pathname, language: link.hreflang, label: link.hreflang.startsWith('fr') ? 'FR' : 'EN' }));

hydrateRoot(root, <App activeRoute={resolveRouteFromLocation()} locales={locales} />);
