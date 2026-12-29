const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8']
};
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const logo = pathname.match(/^\/assets\/logos\/(youtube|netflix|prime|disney|twitch|pluto|apple|spotify)\.png$/);
  const file = files[pathname];
  if (!file && !logo) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }
  response.writeHead(200, { 'Content-Type': logo ? 'image/png' : file[1], 'Cache-Control': 'no-store' });
  const filePath = logo ? path.join(root, 'assets', 'logos', `${logo[1]}.png`) : path.join(root, file[0]);
  fs.createReadStream(filePath).pipe(response);
});
server.listen(4173, '0.0.0.0', () => console.log('Chilko TV Remote : http://localhost:4173'));
