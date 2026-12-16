import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ProductListDto } from '../src/products/dto/product-list.dto';
import { Product } from '../src/products/entities/product.entity';
import { createTestApp } from './create-test-app';

describe('Products (e2e)', () => {
  let app: INestApplication<App>;
  const apple = { name: 'Red Apple', price: 3.5, stock: 20 };

  beforeAll(async () => {
    app = await createTestApp();
  });
  beforeEach(() => app.get(DataSource).getRepository(Product).clear());
  afterAll(() => app?.close());

  const api = () => request(app.getHttpServer());

  async function addProduct(fields: Partial<typeof apple> = {}) {
    const response = await api()
      .post('/products')
      .send({ ...apple, ...fields })
      .expect(201);
    return response.body as Product;
  }

  it('creates a product and returns it', async () => {
    const created = await addProduct();
    expect(created).toMatchObject(apple);

    const response = await api().get(`/products/${created.id}`).expect(200);
    expect(response.body).toEqual(created);
  });

  it.each([
    ['a missing field', { name: 'Apple', price: 3 }],
    ['an empty name', { ...apple, name: '   ' }],
    ['a price sent as text', { ...apple, price: '3.5' }],
    ['a price with three decimals', { ...apple, price: 3.555 }],
    ['a negative stock', { ...apple, stock: -1 }],
    ['an unknown field', { ...apple, id: 99 }],
  ])('rejects %s', async (_case, body) => {
    await api().post('/products').send(body).expect(400);
  });

  it('lists products in pages, newest first', async () => {
    for (const name of ['One', 'Two', 'Three']) {
      await addProduct({ name });
    }

    const response = await api().get('/products?page=2&limit=2').expect(200);
    const { data, meta } = response.body as ProductListDto;

    expect(data.map((product) => product.name)).toEqual(['One']);
    expect(meta).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it('finds products by part of the name', async () => {
    await addProduct({ name: '100% Juice' });
    await addProduct({ name: 'Apple' });

    const response = await api()
      .get('/products')
      .query({ search: '%' })
      .expect(200);
    const { data } = response.body as ProductListDto;

    expect(data.map((product) => product.name)).toEqual(['100% Juice']);
  });

  it('refuses a limit that is too large', async () => {
    await api().get('/products?limit=101').expect(400);
  });

  it('changes only the fields that were sent', async () => {
    const { id } = await addProduct();

    const response = await api()
      .patch(`/products/${id}`)
      .send({ price: 4 })
      .expect(200);

    expect(response.body).toMatchObject({ ...apple, price: 4 });
  });

  it('refuses to set a field to null', async () => {
    const { id } = await addProduct();
    await api().patch(`/products/${id}`).send({ name: null }).expect(400);
  });

  it('deletes a product', async () => {
    const { id } = await addProduct();

    await api().delete(`/products/${id}`).expect(204);
    await api().get(`/products/${id}`).expect(404);
  });

  it('returns 404 for an unknown id and 400 for an id that is not a number', async () => {
    await api().get('/products/999').expect(404);
    await api().patch('/products/999').send({ price: 4 }).expect(404);
    await api().delete('/products/999').expect(404);
    await api().get('/products/abc').expect(400);
  });
});
