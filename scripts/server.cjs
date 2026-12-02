'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {Readable} = require('node:stream');
const root = path.resolve(__dirname, '..', 'dist');
const referenceRoot = path.resolve(__dirname, '..', 'dist-reference');
const types = { '.mp4':'video/mp4', '.vtt':'text/vtt; charset=utf-8', '.woff2':'font/woff2', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
function createServer(options={}) {
  const artifact = options.reference || options.cmsTestMode ? referenceRoot : root;
  const notFoundPath = path.join(artifact, '404.html');
  const notFoundBody = fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath) : 'Not found';
  const contactHandler = options.contactTestMode &&
    import('../supabase/functions/contact-request/logic.mjs').then(({previewContactHandler}) =>
      previewContactHandler(origin => /^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(origin)),
    );
  return http.createServer(async (req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400); return res.end(); }
    if (contactHandler && pathname === '/api/contact-request') {
      try {
        const headers = new Headers(req.headers);
        const hasBody = !['GET', 'HEAD'].includes(req.method);
        const request = new Request('http://127.0.0.1/api/contact-request', {
          method: req.method, headers, ...(hasBody && {body: Readable.toWeb(req), duplex: 'half'}),
        });
        const handler = await contactHandler;
        const response = await handler(request);
        res.writeHead(response.status, Object.fromEntries(response.headers));
        return res.end(Buffer.from(await response.arrayBuffer()));
      } catch {
        res.writeHead(503, {'Cache-Control': 'no-store'});
        return res.end();
      }
    }
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
    if(options.cmsTestMode && pathname==='/assets/cms-config.js'){
      res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      return res.end(req.method==='HEAD'?'':"window.GF_CMS_CONFIG=Object.freeze({url:'https://dbooobckaqbkrmkpcuem.supabase.co',key:''});window.GF_SUPABASE_PROJECTS=Object.freeze({prod:Object.freeze({url:'https://dbooobckaqbkrmkpcuem.supabase.co',key:'local-test-only'}),test:Object.freeze({url:'https://gqsvoioccvklzfmdmexy.supabase.co',key:'local-test-only'})});");
    }
    if (pathname.includes('\0') || pathname.includes('\\')) { res.writeHead(400); return res.end(); }
    const target = path.resolve(artifact, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!target.startsWith(artifact + path.sep)) { res.writeHead(403); return res.end(); }
    const notFound=()=>{
      res.writeHead(404,{'Content-Type':types['.html'],'Cache-Control':'no-store'});
      res.end(req.method==='HEAD'?undefined:notFoundBody);
    };
    const send=file=>{
      if(path.extname(file).toLowerCase()==='.mp4'){
        const size=fs.statSync(file).size,range=req.headers.range;
        const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
        if(range){
          const match=/^bytes=(\d*)-(\d*)$/.exec(range);
          let begin,end;
          if(match&&(match[1]||match[2])){begin=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));end=match[1]?(match[2]?Number(match[2]):size-1):size-1;}
          if(!Number.isSafeInteger(begin)||!Number.isSafeInteger(end)||begin<0||begin>=size||end<begin){res.writeHead(416,{...headers,'Content-Range':`bytes */${size}`});return res.end()}
          end=Math.min(end,size-1);res.writeHead(206,{...headers,'Content-Length':end-begin+1,'Content-Range':`bytes ${begin}-${end}/${size}`});
          if(req.method==='HEAD')return res.end();return fs.createReadStream(file,{start:begin,end}).on('error',()=>res.destroy()).pipe(res);
        }
        res.writeHead(200,{...headers,'Content-Length':size});if(req.method==='HEAD')return res.end();return fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
      }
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
  createServer({reference:process.argv.includes('--reference'),cmsTestMode:process.argv.includes('--cms-test'),contactTestMode:process.argv.includes('--contact-test')}).listen(port, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${port}`));
}
