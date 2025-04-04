// File: plugins/websocket.js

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

  const hubConnections = new Map();              // Map<HubID, WebSocket>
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

  // Broadcast to typed clients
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
  fastify.log.info(`🚀 Upgrade requested for: ${request.url}`); // <--- Add this
  fastify.log.info(`🔄 Upgrade requested: ${request.url}`);
  
  const { url } = request;

    // 1️⃣ Hub connection: /ws/hub
    if (url === '/ws/hub') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        const hubId = request.headers['x-hub-id'];
        const token = request.headers['authorization']?.replace('Bearer ', '');

        if (!hubId || !token) {
          socket.destroy(); // Properly destroy socket if missing auth
          return;
        }

        hubConnections.set(hubId, ws);
        fastify.log.info(`🔌 Hub connected: ${hubId}`);

        ws.on('message', async (raw) => {
          try {
            const msg = JSON.parse(raw);
        
            if (msg.type === 'heartbeat') {
              fastify.log.info(`💓 Heartbeat from ${hubId}`);
            }
        
            else if (msg.type === 'live_data') {
              const payload = msg.data;
              const type = payload?.type;
              const deviceId = payload?.device_id;
              const timestamp = payload?.timestamp || new Date().toISOString();
        
              fastify.log.info(`📡 Live data from ${hubId} (${type})`);
        
              // 1️⃣ Broadcast to all dashboards
              fastify.liveBroadcast(payload);
        
              // 2️⃣ Broadcast to type-specific dashboards
              if (type && fastify.dashboardTypeClients[type]) {
                fastify.broadcastToType(type, payload);
              }
        
              // 3️⃣ Save to LastSeen table
              if (deviceId && payload?.data) {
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
                } catch (dbErr) {
                  fastify.log.error(dbErr, `❌ Failed to save LastSeen for ${deviceId}`);
                }
              }
            }
          } catch (err) {
            fastify.log.warn(`⚠️ Invalid hub message`);
          }
        });

        ws.on('close', () => {
          hubConnections.delete(hubId);
          fastify.log.warn(`❌ Hub disconnected: ${hubId}`);
        });
      });

      return;
    }

    // 2️⃣ Dashboard all: /ws/dashboard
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

    // 3️⃣ Dashboard by type: /ws/dashboard/:type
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

    // ❌ Unknown WebSocket path
    socket.destroy();
  });
// ✅ Add this inside the websocketPlugin function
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
  done();
}

export default fp(websocketPlugin);