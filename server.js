// Production server entrypoint for Hostinger Node.js deployment
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV === 'development';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

console.log(`[BOOT] Initializing Next.js production server on port ${port}...`);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const server = createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url, true);
        await handle(req, res, parsedUrl);
      } catch (err) {
        console.error('[HTTP ERROR]', req.url, err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'text/plain');
          res.end('Internal Server Error');
        }
      }
    });

    server.keepAliveTimeout = 65000; // Keep sockets open slightly longer than Hostinger's reverse proxy
    server.headersTimeout = 66000;

    server.listen(port, hostname, () => {
      console.log(`[READY] TrafiLoop.org listening at http://${hostname}:${port}`);
    });
  })
  .catch((err) => {
    console.error('[FATAL STARTUP ERROR]', err);
    process.exit(1);
  });
