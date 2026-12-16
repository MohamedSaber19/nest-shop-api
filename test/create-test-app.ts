import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { createConnection } from 'mysql2/promise';
import { join } from 'path';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { getDatabaseOptions } from '../src/database/database.options';
import { App } from 'supertest/types';
import { DataSource, MigrationInterface } from 'typeorm';
import { parseEnv } from 'util';

/**
 * Starts the real app on an empty test database, named after the one in .env
 * plus "_test". Your own database is never touched.
 */
export async function createTestApp(): Promise<INestApplication<App>> {
  useTestDatabase();
  await createEmptyDatabase();

  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = module.createNestApplication<INestApplication<App>>();
  setupApp(app);
  return app.init();
}

function useTestDatabase() {
  const fromFile = existsSync('.env')
    ? parseEnv(readFileSync('.env', 'utf8'))
    : {};
  // Real environment variables win over .env, just like in the app.
  Object.assign(process.env, { ...fromFile, ...process.env });

  const name = process.env.DB_NAME;
  if (!name) {
    throw new Error('DB_NAME is not set');
  }
  process.env.DB_NAME = name.endsWith('_test') ? name : `${name}_test`;
  process.env.DB_LOGGING = 'false';
}

async function createEmptyDatabase() {
  const config = new ConfigService();
  const name = config.getOrThrow<string>('DB_NAME');
  // The next lines delete everything in this database, so check once more.
  if (!name.endsWith('_test')) {
    throw new Error(`Refusing to empty "${name}": not a test database`);
  }

  const connection = await createConnection({
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.getOrThrow<string>('DB_PORT')),
    user: config.getOrThrow<string>('DB_USERNAME'),
    password: config.getOrThrow<string>('DB_PASSWORD'),
  });
  await connection.query('DROP DATABASE IF EXISTS ??', [name]);
  await connection.query('CREATE DATABASE ??', [name]);
  await connection.end();

  // Building the tables with the migrations tests the migrations as well.
  const dataSource = new DataSource({
    ...getDatabaseOptions(config),
    migrations: await loadMigrations(),
  });
  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
}

type MigrationClass = new () => MigrationInterface;

/** Imports the migrations here, because TypeORM cannot load .ts files itself. */
async function loadMigrations(): Promise<MigrationClass[]> {
  const folder = join(__dirname, '../src/database/migrations');
  const files = readdirSync(folder).filter((file) => file.endsWith('.ts'));
  const modules = await Promise.all(
    files.map(
      (file) =>
        import(join(folder, file)) as Promise<Record<string, MigrationClass>>,
    ),
  );
  return modules.flatMap((module) => Object.values(module));
}
