import { closePool, pool } from '../../src/db';

/** Starts the file from an empty orders table in this worker's schema. */
export async function setupDb(): Promise<void> {
 request from 'supertest';
import { buildApp } from '../src/app';
import { countOrdersFor, setupDb, teardownDb } from './helpers/db';

const app = buildApp();

const items = [{ sku: 'BEANS-1KG', quantity: 1, unitPriceCents: 4590 }];

beforeAll(async () => {
  await setupDb();
});

afterAll(async () => {
  await teardownDb();
});

it('creates exactly one order for 10 concurrent requests with the same Idempotency-Key', async () => {
  // Open the pool's connections first, like a server that is already under load.
  await Promise.all(
    Array.from({ length: 10 }, () => request(app).get('/orders').query({ customerId: 'warm-up' })),
  );

  const send = () =>
    request(app)
      .post('/orders')
      .set('Idempotency-Key', 'burst-1')
 the oldest order for each (customer_id, idempotency_key) and remove later duplicates,
-- so the unique index below can be built on a table that already has duplicates.
DELETE FROM orders o
USING orders older
WHERE o.idempotency_key IS NOT NULL
  AND o.customer_id = older.customer_id
  AND o.idempotency_key = older.idempotency_key
  AND o.id > older.id;

DELETE FROM order_events e
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = e.order_id);

DROP INDEX IF EXISTS orders_idempotency_key_idx;

CREATE UNIQUE INDEX IF NOT EXISTS orders_customer_idempotency_key_uniq
  ON orders (customer_id, idempotency_key);
      .send({ customerId: 'c-600', items });

  const responses = await Promise.all(Array.from({ length: 10 }, send));

  expect(new Set(responses.map((r) => r.body.id)).size).toBe(1);
  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  expect(await countOrdersFor('c-600')).toBe(1);
});
  await pool.query('TRUNCATE orders RESTART IDENTITY');
}

export async function countOrdersFor(customerId: string): Promise<number> {
  const r = await pool.query('SELECT count(*)::int AS n FROM orders WHERE customer_id = $1', [
    customerId,
  ]);
  return r.rows[0].n;
}

export async function teardownDb(): Promise<void> {
  await closePool();
}
