import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Shared by main.ts and the e2e tests, so the tests run the same app. */
export function setupApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      // Tell the client about unknown fields instead of silently dropping them.
      forbidNonWhitelisted: true,
    }),
  );
}
