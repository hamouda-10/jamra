import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');

const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

const publicFiles = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/app.js', 'app.js'],
  ['/order.js', 'order.js'],
  ['/style.css', 'style.css'],
  ['/order.css', 'order.css'],
]);

app.use('/assets', express.static(path.join(__dirname, 'assets'), { dotfiles: 'ignore' }));

for (const [route, file] of publicFiles) {
  app.get(route, (_req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
}

app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, host, () => {
  console.log(`Jamra server listening on http://${host}:${port}`);
});
