// routes/support.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js'; // Ensure your prisma file uses `export default`

async function supportRoutes(fastify, options) {
  // 🆕 POST /support-tickets
  fastify.post('/support-tickets', {
    schema: {
      tags: ['Support'],
      summary: 'Create a support ticket',
      body: {
        type: 'object',
        required: ['deviceId', 'issue'],
        properties: {
          deviceId: { type: 'string' },
          issue: { type: 'string' },
          screenshotUrl: { type: 'string', nullable: true },
          severity: {
            type: 'string',
            enum: ['low', 'medium', 'high'],
            default: 'low',
          },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            deviceId: { type: 'string' },
            issue: { type: 'string' },
            screenshotUrl: { type: 'string' },
            severity: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const ticket = await prisma.supportTicket.create({ data: req.body });
      reply.code(201).send(ticket);
    },
  });

  // 📄 GET /support-tickets
  fastify.get('/support-tickets', {
    schema: {
      tags: ['Support'],
      summary: 'Get all support tickets',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              deviceId: { type: 'string' },
              issue: { type: 'string' },
              screenshotUrl: { type: 'string' },
              severity: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
    handler: async () => {
      return prisma.supportTicket.findMany({
        orderBy: { createdAt: 'desc' },
      });
    },
  });
}

export default fp(supportRoutes);