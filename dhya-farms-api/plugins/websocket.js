import fp from 'fastify-plugin';
import { WebSocketServer, WebSocket } from 'ws';

/**
 * WebSocket plugin for:
 * - /ws/hub              → Hubs send live data
 * - /ws/dashboard        → Dashboards receive all data
 * - /ws/dashboard/:type  → Dashboards receive specific type (aqis, weather, drone)
 */
function websocketPlugin(fastify, opts, done) {
  const wss = new WebSocketServer({ noServer: true });

  const hubConnections = new Map();              // Map<HubCode, WebSocket>
  const dashboardClients = new Set();            // All dashboards
  const dashboardTypeClients = {};               // Map<string, Set<WebSocket>>

  fastify.decorate('wss', wss);
  fastify.decorate('hubConnections', hubConnections);
  fastify.decorate('dashboardClients', dashboardClients);
  fastify.decorate('dashboardTypeClients', dashboardTypeClients);

  // Broadcast to all dashboards
  fastify.decorate('liveBroadcast', (data) => {
    const payload = JSON.stringify(data);
    for (const client of dashboardClients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  });

  // Broadcast to type-specific dashboards
  fastify.decorate('broadcastToType', (type, data) => {
    const payload = JSON.stringify(data);
    const clients = dashboardTypeClients[type] || new Set();
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  });

  fastify.log.info('🔧 WebSocket upgrade handler registered');

  fastify.server.on('upgrade', (request, socket, head) => {
    const { url } = request;

    // 1️⃣ Hub connection
    if (url === '/ws/hub') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        const hubCode = request.headers['x-hub-id'];
        const token = request.headers['authorization']?.replace('Bearer ', '');

        if (!hubCode || !token) {
          socket.destroy();
          return;
        }

        hubConnections.set(hubCode, ws);
        fastify.log.info(`🔌 Hub connected: ${hubCode}`);

        ws.on('message', async (raw) => {
          try {
            fastify.log.info(`📨 Raw hub message: ${raw}`);
            const msg = JSON.parse(raw);

            if (msg.type === 'heartbeat') {
              await fastify.prisma.hub.update({
                where: { hubCode },
                data: {
                  lastHeartbeat: new Date(),
                  lastMetrics: msg.metrics || {},
                },
              });
              fastify.log.info(`💓 Heartbeat from ${hubCode}`);
            }

            else if (msg.type === 'live_data') {
              const payload = msg.data;

              if (!payload || typeof payload !== 'object') {
                fastify.log.warn(`⚠️ Invalid live_data: Missing or malformed payload`);
                return;
              }

              const { type, device_id: deviceId, timestamp = new Date().toISOString() } = payload;

              fastify.log.info(`📡 Live data from ${hubCode} (${type})`);

              // 1️⃣ Broadcast to all dashboards
              fastify.liveBroadcast(payload);

              // 2️⃣ Type-specific broadcast
              if (type && fastify.dashboardTypeClients[type]) {
                fastify.broadcastToType(type, payload);
              }

              // 3️⃣ Update LastSeen
          // 3️⃣ Update LastSeen
if (deviceId && payload && typeof payload.data === 'object') {
  try {
    await fastify.prisma.lastSeen.upsert({
      where: { deviceId },
      create: {
        deviceId,
        lastSeen: new Date(timestamp),
        lastData: payload.data,
      },
      update: {
        lastSeen: new Date(timestamp),
        lastData: payload.data,
      },
    });
  } catch (err) {
    fastify.log.error(err, `❌ Failed to update LastSeen for device: ${deviceId}`);
  }
} else {
  fastify.log.warn(`⚠️ Skipping LastSeen update for deviceId=${deviceId} due to missing data`);
}

              // 4️⃣ Update DeviceMetric
              const minute = new Date(timestamp);
              minute.setSeconds(0, 0);

              await fastify.prisma.deviceMetric.upsert({
                where: {
                  deviceId_timestamp: {
                    deviceId,
                    timestamp: minute,
                  },
                },
                create: {
                  deviceId,
                  timestamp: minute,
                  messageCount: 1,
                },
                update: {
                  messageCount: { increment: 1 },
                },
              });
            }
          } catch (err) {
            fastify.log.warn(`⚠️ Invalid hub message: ${err.message}`);
          }
        });

        ws.on('close', () => {
          hubConnections.delete(hubCode);
          fastify.log.warn(`❌ Hub disconnected: ${hubCode}`);
        });
      });

      return;
    }

    // 2️⃣ Dashboard (all)
    if (url === '/ws/dashboard') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        dashboardClients.add(ws);
        fastify.log.info('🖥️ Dashboard connected (all)');

        ws.on('close', () => {
          dashboardClients.delete(ws);
          fastify.log.warn('🖥️ Dashboard disconnected (all)');
        });

        ws.on('error', (err) => {
          fastify.log.error(err, '🚨 WebSocket error on dashboard (all)');
        });
      });

      return;
    }

    // 3️⃣ Dashboard by type
    const typeMatch = url?.match(/^\/ws\/dashboard\/(aqis|weather|drone)$/);
    if (typeMatch) {
      const type = typeMatch[1];

      wss.handleUpgrade(request, socket, head, (ws) => {
        if (!dashboardTypeClients[type]) {
          dashboardTypeClients[type] = new Set();
        }

        dashboardTypeClients[type].add(ws);
        fastify.log.info(`🖥️ Dashboard connected to type: ${type}`);

        ws.on('close', () => {
          dashboardTypeClients[type].delete(ws);
          fastify.log.warn(`🖥️ Dashboard disconnected from type: ${type}`);
        });

        ws.on('error', (err) => {
          fastify.log.error(err, `🚨 WebSocket error on dashboard (${type})`);
        });
      });

      return;
    }

    // ❌ Unknown path
    socket.destroy();
  });

  // Optional: WebSocket health route
  fastify.get('/ws-health', {
    schema: {
      tags: ['WebSocket'],
      summary: 'Health check for WebSocket plugin',
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            message: { type: 'string' },
          },
        },
      },
    },
    handler: async (_, reply) => {
      reply.send({ status: 'ok', message: 'WebSocket server active' });
    },
  });
  fastify.log.info(`🔍 Prisma available: ${!!fastify.prisma}`);
  done();
}

export default fp(websocketPlugin);