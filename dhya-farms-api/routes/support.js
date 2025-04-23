import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function supportRoutes(fastify, options) {
  fastify.post('/support-tickets', {
    schema: {
      tags: ['Support'],
      summary: 'Create a support ticket',
      body: {
        type: 'object',
        required: ['deviceId', 'issue', 'userId'],
        properties: {
          deviceId: { type: 'string' },
          userId: { type: 'string' }, // <-- Added userId
          issue: { type: 'string' },
          screenshotUrl: { type: 'string' },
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
            id: { type: 'number' },
            deviceId: { type: 'string' },
            userId: { type: 'string' },
            issue: { type: 'string' },
            screenshotUrl: { type: 'string' },
            severity: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const ticket = await prisma.support.create({ data: req.body });
      reply.code(201).send(ticket);
    },
  });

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
              id: { type: 'number' },
              deviceId: { type: 'string' },
              userId: { type: 'string' },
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
      return prisma.support.findMany({ orderBy: { createdAt: 'desc' } });
    },
  });
}

export default fp(supportRoutes);
