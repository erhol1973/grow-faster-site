import { renderToString } from 'react-dom/server';
import App, { type PageRoute } from './App';
import HomePage from './HomePage';

export type RenderRoute = PageRoute | 'home-fr' | 'home-en';

export function render(route: RenderRoute) {
  if (route === 'home') return renderToString(<HomePage />);
  if (route === 'home-fr') return renderToString(<HomePage locale="fr" />);
  if (route === 'home-en') return renderToString(<HomePage locale="en" />);
  return renderToString(<App activeRoute={route} />);
}
