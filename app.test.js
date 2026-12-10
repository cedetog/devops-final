const { once } = require('node:events');
const { Client } = require('pg');
const { createApp } = require('./app');

let server;
let base;

beforeAll(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
afterAll(async () => {
  await new Promise(resolve => server.close(resolve));
});
test('GET / возвращает строку задания', async () => {
  const response = await fetch(base + '/');
  expect(response.status).toBe(200);
  expect(await response.text()).toBe('DevOps Final Project');
});
test('GET /health отвечает JSON', async () => {
  const response = await fetch(base + '/health');
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({status: 'ok'});
});
const postgres = process.env.PGHOST ? test : test.skip;
postgres('Подключение к сервисному PostgreSQL', async () => {
  const db = new Client({connectionTimeoutMillis: 4000});
  await db.connect();
  try {
    expect((await db.query('SELECT 1 AS ready')).rows[0].ready).toBe(1);
  } finally {
    await db.end();
  }
});

test('Метрики содержат стандартные метрики и счётчик запросов', async () => {
  await fetch(base + '/health');
  const response = await fetch(base + '/metrics');
  const body = await response.text();
  expect(response.status).toBe(200);
  expect(body).toMatch(/process_cpu_user_seconds_total/);
  expect(body).toMatch(/http_requests_total\{path="\/health",status="200"\} [1-9]/);
});
