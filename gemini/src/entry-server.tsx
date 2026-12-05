import { renderToString } from 'react-dom/server';
import App, { type PageRoute } from './App';
import HomePage from './HomePage';

export function render(route: PageRoute, locales: {href:string;language:string;label:string}[]) {
  return renderToString(route === 'home' ? <HomePage locales={locales} /> : <App activeRoute={route} locales={locales} />);
}
