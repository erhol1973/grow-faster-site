import { renderToString } from 'react-dom/server';
import App, { type PageRoute } from './App';
import HomePage from './HomePage';

export function render(route: PageRoute) {
  return renderToString(route === 'home' ? <HomePage /> : <App activeRoute={route} />);
}
