import test from 'node:test';
import assert from 'node:assert/strict';
import { postgresOptions } from '../lib/postgres.mjs';

const ssl = (url) => new URL(postgresOptions(url).connectionString).searchParams.get('sslmode');

test('public hosts are always verify-full, even if the URL asks for disable', () => {
  assert.equal(ssl('postgres://u:p@db.example.com:5432/app'), 'verify-full');
  assert.equal(ssl('postgres://u:p@db.example.com:5432/app?sslmode=disable'), 'verify-full');
  assert.equal(ssl('postgres://u:p@db.example.com:5432/app?sslmode=require'), 'verify-full');
});

test('localhost keeps the URL as given', () => {
  assert.equal(ssl('postgres://u:p@localhost:5432/app'), null);
  assert.equal(ssl('postgres://u:p@127.0.0.1:15432/app?sslmode=disable'), 'disable');
});

test('Fly private hosts may disable TLS explicitly', () => {
  assert.equal(ssl('postgres://u:p@wrenstep-pg.flycast:5432/wrenstep?sslmode=disable'), 'disable');
  assert.equal(ssl('postgres://u:p@wrenstep-pg.internal:5432/wrenstep?sslmode=disable'), 'disable');
});

test('Fly private hosts without sslmode=disable still get verify-full', () => {
  assert.equal(ssl('postgres://u:p@wrenstep-pg.flycast:5432/wrenstep'), 'verify-full');
});

test('a look-alike public host does not count as Fly private', () => {
  assert.equal(ssl('postgres://u:p@flycast.evil.com:5432/app?sslmode=disable'), 'verify-full');
  assert.equal(ssl('postgres://u:p@internal.example.com:5432/app?sslmode=disable'), 'verify-full');
});
