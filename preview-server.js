// Run `node preview-server.js` and open http://localhost:4173.
// Serving over HTTP lets the browser fetch the local GLB for the 3D hero.
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = __dirname;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.glb':'model/gltf-binary','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.webp':'image/webp','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.json':'application/json','.xml':'application/xml','.mp4':'video/mp4','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res) => {
  const pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  const target = path.resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
  if (!target.startsWith(root)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(target, (error, data) => {
    if (error) { res.writeHead(error.code === 'ENOENT' ? 404 : 500); return res.end('Not found'); }
    res.writeHead(200, {'Content-Type': mime[path.extname(target)] || 'application/octet-stream','Cache-Control':'no-store'});
    res.end(data);
  });
}).listen(4173, () => console.log('Portfolio preview: http://localhost:4173'));
