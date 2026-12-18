import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url));
const art = '../Content/Art/Sprites/',
  dir = '../Content/Islands/Newton/levels/';
const levels = readdirSync(new URL(dir, import.meta.url))
  .filter((n) => /^w[1-4]_.*\.json$/.test(n))
  .sort()
  .map((n) =>
    JSON.parse(
      read(dir + n)
        .toString()
        .replace(/^\s*\/\/.*$/gm, ''),
    ),
  );
const sprites = {
  ...JSON.parse(read(art + 'sprites.json')),
  ...JSON.parse(read(art + 'backdrops.json')),
  ...JSON.parse(read(art + 'journey.json')),
};
const files = new Map([
  ['/', 'index.html'],
  ['/game.js', 'game.js'],
  ['/journey.mjs', 'journey.mjs'],
  ['/scene.mjs', 'scene.mjs'],
  ['/physics.mjs', 'physics.mjs'],
]);
for (const s of Object.values(sprites)) if (s.file) files.set('/' + s.file, art + s.file);
createServer((req, res) => {
  const url = req.url;
  if (url === '/data') {
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ levels, sprites }));
  }
  if (!files.has(url)) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    'Content-Type',
    url === '/' ? 'text/html; charset=utf-8' : url.endsWith('.png') ? 'image/png' : 'text/javascript',
  );
  res.end(read(files.get(url)));
}).listen(Number(process.env.PORT || 4317), '127.0.0.1', function () {
  console.log('http://127.0.0.1:' + this.address().port);
});
