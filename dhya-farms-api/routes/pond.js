import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function pondRoutes(fastify, options) {
  // 🟢 Get all ponds (with optional farmId override)
  fastify.get('/ponds', {
    schema: {
      tags: ['Pond'],
      summary: 'Get all ponds linked to a farm (based on token or ?farmId)',
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          farmId: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              farmId: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              devices: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    deviceId: { type: 'string' },
                    type: { type: 'string' },
                    status: { type: 'string' },
                  },
                },
              },
              sensorSummary: {
                type: 'object',
                nullable: true,
                properties: {
                  avgDO: { type: 'number', nullable: true },
                  avgTemp: { type: 'number', nullable: true },
                  avgPH: { type: 'number', nullable: true },
                },
              },
            },
          },
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req) => {
      const farmId = req.query.farmId || req.user.tenantId;

      const ponds = await prisma.pond.findMany({
        where: { farmId },
        include: {
          devices: {
            select: {
              id: true,
              deviceId: true,
              type: true,
              status: true,
            },
          },
        },
      });

      const response = await Promise.all(
        ponds.map(async (pond) => {
          const deviceIds = pond.devices.map((d) => d.deviceId);
          if (deviceIds.length === 0) return { ...pond, sensorSummary: null };

          const sensorData = await prisma.sensorData.findMany({
            where: { deviceId: { in: deviceIds } },
            orderBy: { recordedAt: 'desc' },
            take: 30,
          });

          const avg = (arr) =>
            arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

          return {
            ...pond,
            sensorSummary: {
              avgDO: avg(sensorData.map((d) => d.do)),
              avgTemp: avg(sensorData.map((d) => d.temp)),
              avgPH: avg(sensorData.map((d) => d.ph)),
            },
          };
        })
      );

      return response;
    },
  });

  // 🟢 Create new pond (auto-linked to user's farm)
 // 🟢 Create new pond under specific farm
fastify.post('/ponds', {
  schema: {
    tags: ['Pond'],
    summary: 'Create a new pond under selected farm',
    security: [{ bearerAuth: [] }],
    body: {
      type: 'object',
      required: ['name', 'farmId'],
      properties: {
        name: { type: 'string' },
        farmId: { type: 'string' }, // 👈 allow farmId from frontend
      }
    },
    response: {
      201: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          farmId: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      }
    }
  },
  preHandler: [fastify.authenticate],
  handler: async (req, reply) => {
    const { name, farmId } = req.body;

    const pond = await prisma.pond.create({
      data: {
        name,
        farmId, // ✅ Use the provided farmId instead of JWT's tenantId
      }
    });

    reply.code(201).send(pond);
  }
});
}

export default fp(pondRoutes);