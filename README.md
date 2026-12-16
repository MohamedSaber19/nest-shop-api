# Shop API

A REST API for a small shop, built with NestJS, TypeORM and MySQL.

## Setup

You need Node.js 24, pnpm and a running MySQL server.

```bash
pnpm install
cp .env.example .env        # then fill in your database details
mysql -h 127.0.0.1 -u root -e "CREATE DATABASE shop_api"
pnpm run migration:run      # creates the tables
pnpm run start:dev
```

The API runs at http://localhost:3002 and its docs page is at
http://localhost:3002/docs.

## Endpoints

| Request                | Does                                                 |
| ---------------------- | ---------------------------------------------------- |
| `GET /products`        | Lists products. Options: `search`, `page`, `limit`   |
| `GET /products/:id`    | Returns one product                                  |
| `POST /products`       | Adds a product                                       |
| `PATCH /products/:id`  | Changes the fields you send                          |
| `DELETE /products/:id` | Deletes a product                                    |

There is no login yet, so anyone who can reach the API can change products.

## Tests

```bash
pnpm test           # unit tests, no database needed
pnpm run test:e2e   # real requests, on a separate shop_api_test database
```

The e2e tests delete and recreate the `shop_api_test` database on every run.

## Changing the tables

1. Edit the entity. Add a new entity to `src/database/database.options.ts` too.
2. `pnpm run migration:generate src/database/migrations/DescribeTheChange`
3. Read the generated file, then `pnpm run migration:run`.
