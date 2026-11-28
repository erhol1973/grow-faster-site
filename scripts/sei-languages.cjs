'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const routes = {
  'index.html': ['', 'fr/', 'en/'],
  'oplossingen.html': ['oplossingen.html', 'fr/diagnostic/', 'en/diagnostic/'],
  'sei-aanpak.html': ['sei-aanpak.html', 'fr/methode/', 'en/method/'],
  'voor-wie.html': ['voor-wie.html', 'fr/pour-qui/', 'en/who-its-for/'],
};
const locales = ['nl-BE', 'fr-BE', 'en-GB'];
const origin = 'https://grow-faster.be/';
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const decode = value => value.replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');

function writeSeiLanguages(out) {
  const scope = { window: {}, document: { documentElement: { dataset: {} } } };
  for (const asset of ['i18n.js', 'i18n-sei.js']) {
    vm.runInNewContext(fs.readFileSync(path.join(out, 'assets', asset), 'utf8'), scope);
  }
  const dictionary = { ...scope.window.I18N, ...scope.window.GF_SEI_I18N };
  const sitemap = path.join(out, 'sitemap.xml');
  const entries = [];

  for (const [file, variants] of Object.entries(routes)) {
    const source = path.join(out, file);
    const alternates = variants.map((route, index) =>
      '<link rel="alternate" hreflang="' + locales[index] + '" href="' + origin + route + '">'
    ).join('\n');
    const nl = fs.readFileSync(source, 'utf8').replace('</head>', alternates + '\n</head>');
    fs.writeFileSync(source, nl);

    for (const index of [1, 2]) {
      const locale = locales[index];
      const language = locale.slice(0, 2);
      const route = variants[index];
      const translate = value => dictionary[decode(value).replace(/\s+/g, ' ')]?.[index];
      const page = nl.replace('<html lang="nl">', '<html lang="' + language + '" data-page-language="' + language + '" data-sei-static-language="' + language + '">')
        .replace('<head>', '<head>\n<base href="' + '../'.repeat(route.split('/').length - 1) + '">')
        .replace(/(<(?:link rel="canonical" href|meta property="og:url" content)=")[^"]+"/g, '$1' + origin + route + '"')
        .replace(/<meta property="og:locale(?::alternate)?" content="[^"]+">\s*/g, '')
        .replace('</head>', '<meta property="og:locale" content="' + locale.replace('-', '_') + '">\n</head>')
        .replace(/(<meta (?:name="description"|property="og:title") content=")[^"]+("[^>]*>)/g,
          (whole, head, tail) => head + (tail.match(new RegExp('data-' + language + '="([^"]+)"'))?.[1] || whole.split('"')[3]) + tail)
        .replace(/(<meta property="og:description" content=")([^"]+)"/, (whole, head, value) => head + escape(translate(value) || decode(value)) + '"')
        .replace(/(<title>)([^<]+)(<\/title>)/, (_, head, value, tail) => head + escape(translate(value) || decode(value)) + tail)
        .replace(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[^]*?-->|<[^>]+>)|([^<]+)/g,
          (whole, markup, value) => {
            if (markup || !value.trim()) return whole;
            const translated = translate(value.trim());
            return translated ? value.replace(value.trim(), () => escape(translated)) : value;
          });
      const directory = path.join(out, route);
      fs.mkdirSync(directory, { recursive: true });
      fs.writeFileSync(path.join(directory, 'index.html'), page);
      entries.push('  <url><loc>' + origin + route + '</loc></url>');
    }
  }
  fs.writeFileSync(sitemap, fs.readFileSync(sitemap, 'utf8').replace('</urlset>', entries.join('\n') + '\n</urlset>'));
}

module.exports = { writeSeiLanguages };
