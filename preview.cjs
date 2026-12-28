const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'src');
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.txt':'text/plain; charset=utf-8'};
const server = http.createServer((request,response) => {
  let pathname;
  try {pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);} catch {response.writeHead(400);return response.end();}
  if (pathname === '/api/contact') return require('./src/api/contact.js')(request, response);
  let file=path.resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+path.sep)){response.writeHead(403);return response.end();}
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){response.writeHead(404);return response.end('Not found');}
  response.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(response);
});
server.on('error',error=>{process.stderr.write(error.code==='EADDRINUSE'?'Port 4175 is already in use. The existing preview may still be running.\n':error.message+'\n');process.exitCode=1;});
server.listen(4175,'127.0.0.1',()=>process.stdout.write('Vantori World: http://localhost:4175/world/\n'));
