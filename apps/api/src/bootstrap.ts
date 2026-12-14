import { type INestApplication } from '@nestjs/common';
import helmet from 'helmet';

/** Settings shared by the running server and the tests, so tests see the real app. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.enableShutdownHooks();
  // Behind Nginx and Cloudflare: trust the proxy so client IPs are real for rate limits and audit logs.
  const http = app.getHttpAdapter().getInstance() as {
    set?: (key: string, value: unknown) => void;
  };
  http.set?.('trust proxy', 'loopback, uniquelocal');
}
