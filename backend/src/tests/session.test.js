import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { io as createClient } from 'socket.io-client';
import request from 'supertest';
import { createApp } from '../app.js';
import { attachSocketServer } from '../sockets/socketServer.js';

describe('Sessions & Socket.IO Realtime Events', () => {
  const app = createApp();
  let server;
  let ioServer;
  let baseUrl;

  before(async () => {
    server = http.createServer(app);
    const attached = attachSocketServer(server);
    ioServer = attached.io;
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    ioServer?.close();
    await new Promise((resolve) => server.close(resolve));
  });

  it('POST /api/sessions and GET /api/sessions/:id manage sessions', async () => {
    const createRes = await request(app)
      .post('/api/sessions')
      .send({ levelId: 2, hostCallsign: 'OP-HOST1' });

    assert.equal(createRes.status, 201);
    const session = createRes.body.data.session;
    assert.equal(session.levelId, 2);
    assert.ok(session.sessionCode);

    const getRes = await request(app).get(`/api/sessions/${session.id}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.data.session.sessionCode, session.sessionCode);
  });

  it('connects, joins session, broadcasts progress, and reconnects over Socket.IO', async () => {
    const clientA = createClient(baseUrl, {
      auth: { callsign: 'OP-ONE' },
      transports: ['websocket'],
    });
    const clientB = createClient(baseUrl, {
      auth: { callsign: 'OP-TWO' },
      transports: ['websocket'],
    });

    await Promise.all([
      new Promise((resolve) => clientA.on('player:connected', resolve)),
      new Promise((resolve) => clientB.on('player:connected', resolve)),
    ]);

    const joinAck = await new Promise((resolve) => {
      clientA.emit('session:join', { sessionCode: 'sector-3', levelId: 3 }, resolve);
    });
    assert.equal(joinAck.status, 'ok');
    assert.equal(joinAck.data.sessionCode, 'sector-3');

    const notificationPromise = new Promise((resolve) => {
      clientB.once('progress:notification', resolve);
    });

    clientA.emit('progress:completed', {
      callsign: 'OP-ONE',
      levelId: 3,
      score: 2650,
      stars: 3,
    });

    const note = await notificationPromise;
    assert.equal(note.callsign, 'OP-ONE');
    assert.equal(note.levelId, 3);
    assert.equal(note.score, 2650);

    // Verify disconnect and reconnection lifecycle
    clientA.disconnect();
    await new Promise((resolve) => setTimeout(resolve, 40));
    const reconnected = new Promise((resolve) => clientA.once('player:connected', resolve));
    clientA.connect();
    const reconPayload = await reconnected;
    assert.equal(reconPayload.callsign, 'OP-ONE');

    clientA.disconnect();
    clientB.disconnect();
  });
});
