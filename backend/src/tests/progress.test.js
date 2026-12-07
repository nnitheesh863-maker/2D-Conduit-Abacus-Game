import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../app.js';

describe('Progress Verification & Leaderboard API', () => {
  const app = createApp();

  async function register(callsign) {
    const res = await request(app).post('/api/players').send({ callsign });
    assert.equal(res.status, 201);
    return res.body.data;
  }

  it('rejects unauthenticated progress submissions', async () => {
    const res = await request(app).post('/api/progress').send({
      playerId: 'some-id',
      levelId: 1,
      elapsedSeconds: 20,
      moves: 4,
      remainingEnergy: 100,
      boardState: [{ id: 'l1-b1', conduitIndex: 0, colIndex: 0 }],
    });
    assert.equal(res.status, 401);
  });

  it('rejects forged/unsolved Level 1 board state on server verification', async () => {
    const { player, token } = await register('OP-FORGE');
    const res = await request(app)
      .post('/api/progress')
      .set('Authorization', `Bearer ${token}`)
      .send({
        playerId: player.id,
        levelId: 1,
        elapsedSeconds: 15,
        moves: 3,
        remainingEnergy: 100,
        boardState: [
          { id: 'l1-b1', conduitIndex: 0, colIndex: 1 },
          { id: 'l1-b2', conduitIndex: 0, colIndex: 2 },
          { id: 'l1-b3', conduitIndex: 1, colIndex: 0 },
          { id: 'l1-b4', conduitIndex: 1, colIndex: 1 },
        ],
      });
    assert.equal(res.status, 422);
  });

  it('verifies valid Level 1 and Level 5 clears, updates progress and leaderboard', async () => {
    const { player, token } = await register('OP-VERIFIED');

    const lvl1Res = await request(app)
      .post('/api/progress')
      .set('Authorization', `Bearer ${token}`)
      .send({
        playerId: player.id,
        levelId: 1,
        elapsedSeconds: 24,
        moves: 4,
        remainingEnergy: 100,
        boardState: [
          { id: 'l1-b1', conduitIndex: 0, colIndex: 0 },
          { id: 'l1-b2', conduitIndex: 0, colIndex: 1 },
          { id: 'l1-b3', conduitIndex: 1, colIndex: 0 },
          { id: 'l1-b4', conduitIndex: 1, colIndex: 2 },
        ],
      });

    assert.equal(lvl1Res.status, 201);
    assert.equal(lvl1Res.body.data.verifiedResult.stars, 3);
    assert.equal(lvl1Res.body.data.progress.unlockedLevel, 2);

    const lvl5Res = await request(app)
      .put(`/api/progress/${player.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        levelId: 5,
        elapsedSeconds: 45,
        moves: 15,
        remainingEnergy: 84,
        boardState: [
          { id: 'l5-b1', conduitIndex: 0, colIndex: 0 },
          { id: 'l5-b2', conduitIndex: 0, colIndex: 2 },
          { id: 'l5-b3', conduitIndex: 0, colIndex: 4 },
          { id: 'l5-b4', conduitIndex: 1, colIndex: 0 },
          { id: 'l5-b5', conduitIndex: 1, colIndex: 1 },
          { id: 'l5-b6', conduitIndex: 1, colIndex: 3 },
          { id: 'l5-b7', conduitIndex: 2, colIndex: 1 },
          { id: 'l5-b8', conduitIndex: 2, colIndex: 2 },
          { id: 'l5-b9', conduitIndex: 2, colIndex: 3 },
          { id: 'l5-b10', conduitIndex: 2, colIndex: 4 },
          { id: 'l5-b11', conduitIndex: 3, colIndex: 0 },
          { id: 'l5-b12', conduitIndex: 3, colIndex: 2 },
          { id: 'l5-b13', conduitIndex: 3, colIndex: 4 },
        ],
      });

    assert.equal(lvl5Res.status, 200);
    assert.equal(lvl5Res.body.data.verifiedResult.stars, 3);

    const getProg = await request(app).get(`/api/progress/${player.id}`);
    assert.equal(getProg.status, 200);
    assert.ok(getProg.body.data.progress.totalScore > 5000);

    const lb = await request(app).get('/api/leaderboard?limit=5');
    assert.equal(lb.status, 200);
    assert.ok(lb.body.data.leaderboard.some((e) => e.callsign === 'OP-VERIFIED'));
  });

  it('rejects strict unknown payload fields, invalid JWTs, and cross-player writes', async () => {
    const owner = await register('OP-OWNER');
    const intruder = await register('OP-INTRUDER');

    const crossWrite = await request(app)
      .put(`/api/progress/${owner.player.id}`)
      .set('Authorization', `Bearer ${intruder.token}`)
      .send({
        levelId: 1,
        elapsedSeconds: 20,
        moves: 4,
        remainingEnergy: 100,
        boardState: [
          { id: 'l1-b1', conduitIndex: 0, colIndex: 0 },
          { id: 'l1-b2', conduitIndex: 0, colIndex: 1 },
          { id: 'l1-b3', conduitIndex: 1, colIndex: 0 },
          { id: 'l1-b4', conduitIndex: 1, colIndex: 2 },
        ],
      });
    assert.equal(crossWrite.status, 403);

    const extraField = await request(app)
      .post('/api/progress')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        playerId: owner.player.id,
        levelId: 1,
        elapsedSeconds: 20,
        moves: 4,
        remainingEnergy: 100,
        cheatScore: 999999,
        boardState: [{ id: 'l1-b1', conduitIndex: 0, colIndex: 0 }],
      });
    assert.equal(extraField.status, 400);

    const badJwt = await request(app)
      .post('/api/progress')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .send({
        playerId: owner.player.id,
        levelId: 1,
        elapsedSeconds: 20,
        moves: 4,
        remainingEnergy: 100,
        boardState: [{ id: 'l1-b1', conduitIndex: 0, colIndex: 0 }],
      });
    assert.equal(badJwt.status, 401);
  });

  it('verifies valid Sector 06 (3D Gear Reactor) board submission on server', async () => {
    const { player, token } = await register('OP-REACTOR3D');
    const res = await request(app)
      .post('/api/progress')
      .set('Authorization', `Bearer ${token}`)
      .send({
        playerId: player.id,
        levelId: 6,
        elapsedSeconds: 50,
        moves: 16,
        remainingEnergy: 88,
        boardState: [
          { id: 'l6-b1', conduitIndex: 0, colIndex: 0 },
          { id: 'l6-b2', conduitIndex: 0, colIndex: 2 },
          { id: 'l6-b3', conduitIndex: 0, colIndex: 4 },
          { id: 'l6-b4', conduitIndex: 1, colIndex: 0 },
          { id: 'l6-b5', conduitIndex: 1, colIndex: 2 },
          { id: 'l6-b6', conduitIndex: 1, colIndex: 3 },
          { id: 'l6-b7', conduitIndex: 2, colIndex: 1 },
          { id: 'l6-b8', conduitIndex: 2, colIndex: 2 },
          { id: 'l6-b9', conduitIndex: 2, colIndex: 4 },
          { id: 'l6-b10', conduitIndex: 3, colIndex: 1 },
          { id: 'l6-b11', conduitIndex: 3, colIndex: 3 },
          { id: 'l6-b12', conduitIndex: 3, colIndex: 4 },
        ],
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.verifiedResult.stars, 3);
    assert.equal(res.body.data.progress.unlockedLevel, 6);
  });
});
