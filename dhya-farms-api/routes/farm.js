// routes/farm.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function farmRoutes(fastify, options) {
  // 🧪 Get all farms for current user
  fastify.get('/farms', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Farms'],
      summary: 'Get all farms owned by the current user',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              location: { type: 'string' },
              ownerId: { type: 'string' },
              createdAt: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const farms = await prisma.farm.findMany({
        where: { ownerId: req.user.id },
        orderBy: { createdAt: 'desc' },
      });
      return farms;
    },
  });

  // 🆕 Create new farm
  fastify.post('/farms', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Farms'],
      summary: 'Create a new farm for the current user',
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          location: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            location: { type: 'string' },
            ownerId: { type: 'string' },
            createdAt: { type: 'string' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const { name, location } = req.body;

      const farm = await prisma.farm.create({
        data: {
          name,
          location,
          ownerId: req.user.id, // 🔐 extracted from JWT
        },
      });

      return farm;
    },
  });
}

export default fp(farmRoutes);