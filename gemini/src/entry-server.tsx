import { renderToString } from 'react-dom/server';
import App, { type PageRoute } from './App';
import HomePage from './HomePage';
import type { Locale } from './data/uitdagingenLocales';

export function render(route: PageRoute, locale: Locale = 'nl') {
  if (route === 'home') return renderToString(<HomePage locale={locale} />);
  return renderToString(<App activeRoute={route} locale={locale} />);
}
