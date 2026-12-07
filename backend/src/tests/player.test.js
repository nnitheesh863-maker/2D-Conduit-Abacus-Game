import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../app.js';

describe('Health & Player API', () => {
  const app = createApp();

  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'conduit-abacus-api');
    assert.ok(res.body.timestamp);
  });

  it('POST /api/players validates callsign format', async () => {
    const res = await request(app).post('/api/players').send({ callsign: '!' });
    assert.equal(res.status, 400);
    assert.equal(res.body.status, 'error');
  });

  it('POST /api/players creates player with JWT and hides passwordHash', async () => {
    const res = await request(app)
      .post('/api/players')
      .send({ callsign: 'OP-ALPHA', password: 'secret-pass-99' });

    assert.equal(res.status, 201);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.player.callsign, 'OP-ALPHA');
    assert.equal(res.body.data.player.passwordHash, undefined);

    const profile = await request(app).get(`/api/players/${res.body.data.player.id}`);
    assert.equal(profile.status, 200);
    assert.equal(profile.body.data.player.callsign, 'OP-ALPHA');

    const badLogin = await request(app)
      .post('/api/players')
      .send({ callsign: 'OP-ALPHA', password: 'wrong-password' });
    assert.equal(badLogin.status, 401);
  });

  it('GET /api/players/:id returns 404 for unknown player', async () => {
    const res = await request(app).get('/api/players/nonexistent-id-123');
    assert.equal(res.status, 404);
  });
});
