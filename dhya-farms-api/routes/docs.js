// routes/docs.js
import fp from 'fastify-plugin';

async function docsRoutes(fastify, options) {
  // 👀 Dummy GET /ws - for Swagger docs only
  fastify.get('/ws', {
    schema: {
      tags: ['WebSocket'],
      summary: 'WebSocket endpoint for hub and dashboard live data',
      description: `
This endpoint upgrades to a WebSocket connection.

- **/ws/hub** → used by on-prem hubs (uses headers: \`Authorization\`, \`X-HUB-ID\`)
- **/ws/dashboard** → used by frontend dashboard to receive real-time sensor data
      `.trim(),
      response: {
        101: {
          description: 'WebSocket Upgrade',
        },
      },
    },
    handler: async (_, reply) => {
      return reply.code(426).send({ message: 'Upgrade Required (WebSocket)' });
    },
  });

  // 👀 Dummy GET /ws/dashboard - for Swagger visibility
  fastify.get('/ws/dashboard', {
    schema: {
      tags: ['WebSocket'],
      summary: 'Dashboard WebSocket live sensor feed',
      description: `
This endpoint upgrades to a WebSocket connection for dashboards.

- Receives real-time sensor updates from all hubs
- No auth required (you may add JWT later)
      `.trim(),
      response: {
        101: {
          description: 'WebSocket Upgrade',
        },
      },
    },
    handler: async (_, reply) => {
      return reply.code(426).send({ message: 'Upgrade Required (WebSocket)' });
    },
  });
}

export default fp(docsRoutes);