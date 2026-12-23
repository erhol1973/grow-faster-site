'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..', 'dist');
const types = { '.woff2':'font/woff2', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
function createServer(options={}) {
  const artifact = options.root ? path.resolve(options.root) : root;
  const notFoundPath = path.join(artifact, '404.html');
  const notFoundBody = fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath) : 'Not found';
  return http.createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400); return res.end(); }
    if (pathname.includes('\0') || pathname.includes('\\')) { res.writeHead(400); return res.end(); }
    const target = path.resolve(artifact, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!target.startsWith(artifact + path.sep)) { res.writeHead(403); return res.end(); }
    const notFound=()=>{
      res.writeHead(404,{'Content-Type':types['.html'],'Cache-Control':'no-store'});
      res.end(req.method==='HEAD'?undefined:notFoundBody);
    };
    const send=file=>{
      const compress=options.compress&&/gzip/.test(req.headers['accept-encoding']||'')&&/\.(html|css|js|json|svg|txt|xml)$/i.test(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',...(compress?{'Content-Encoding':'gzip','Vary':'Accept-Encoding'}:{}) });
      if (req.method === 'HEAD') return res.end();
      const stream = fs.createReadStream(file); stream.on('error', () => res.destroy());if(compress)stream.pipe(require('node:zlib').createGzip()).pipe(res);else stream.pipe(res);
    };
    fs.stat(target, (error, stat) => {
      if (!error && stat.isFile()) return send(target);
      if (!error && stat.isDirectory() && !pathname.endsWith('/')) {
        const location='/'+pathname.split('/').filter(Boolean).map(encodeURIComponent).join('/')+'/'+new URL(req.url,'http://localhost').search;
        res.writeHead(301,{Location:location});return res.end();
      }
      if (!path.extname(target) && !pathname.endsWith('/')) return fs.stat(target+'.html',(e,s)=>!e&&s.isFile()?send(target+'.html'):notFound());
      notFound();
    });
  });
}
module.exports = { createServer, root };
if (require.main === module) {
  const port = Number(process.env.PORT || 4173);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  createServer().listen(port, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${port}`));
}
