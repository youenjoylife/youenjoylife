/* shared by the play tests: a tiny static server for this folder, and a watcher that collects anything that went wrong */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.md': 'text/plain', '.txt': 'text/plain' };
exports.sleep = ms => new Promise(r => setTimeout(r, ms));
exports.serve = () => new Promise(ok => {
  const server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  server.listen(0, '127.0.0.1', () => { server.url = `http://127.0.0.1:${server.address().port}`; ok(server); });
});
exports.watch = page => {
  const errors = [];
  page.on('console', m => { if (m.type() == 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  page.on('response', r => { if (r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });
  return errors;
};
