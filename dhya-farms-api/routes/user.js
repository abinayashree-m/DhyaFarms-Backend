// File: routes/user.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function userRoutes(fastify, options) {
  // 🔐 Get My API Key (authenticated route)
  fastify.get('/users/me/api-key', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['User'],
      summary: 'Get current user API key',
      response: {
        200: {
          type: 'object',
          properties: {
            apiKey: { type: 'string' },
          },
        },
      },
    },
    handler: async (req) => {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { apiKey: true },
      });
      return { apiKey: user?.apiKey ?? null };
    },
  });

  // 👤 Get all users (admin/debug)
  fastify.get('/users', {
    schema: {
      tags: ['User'],
      summary: 'List all users',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string' },
              tenantId: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
    handler: async () => {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          tenantId: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      return users;
    },
  });
}

export default fp(userRoutes);
