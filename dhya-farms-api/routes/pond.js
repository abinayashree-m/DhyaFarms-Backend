import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function pondRoutes(fastify, options) {

  fastify.get('/ponds/sizes', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Ponds'],
      summary: 'Get all ponds Sizes',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              sizeType: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const pondSizes = await prisma.PondSizes.findMany();
      return pondSizes;
    },
  });


  fastify.get('/ponds/species', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Ponds'],
      summary: 'Get all species',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              speciesType: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const pondSizes = await prisma.Species.findMany();
      return pondSizes;
    },
  });



  // 🟢 GET all ponds with optional farmId filter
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
    },
    preHandler: [fastify.authenticate],
    handler: async (req) => {
      const farmId = req.query.farmId || req.user.tenantId;

      const ponds = await prisma.Ponds.findMany({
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

      // Build sensor summary per pond
      const response = await Promise.all(
        ponds.map(async (pond) => {
          const aqisDeviceIds = pond.devices
            .filter((d) => d.type === 'aqis')
            .map((d) => d.deviceId);

          if (aqisDeviceIds.length === 0) {
            return { ...pond, sensorSummary: null };
          }

          // Fetch recent 30 AQIS logs for all pond devices
          const aqisLogs = await prisma.AQISLogs.findMany({
            where: {
              deviceId: { in: aqisDeviceIds },
              pondId: pond.id,
            },
            orderBy: { timestamp: 'desc' },
            take: 30,
          });

          const avg = (arr) =>
            arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

          return {
            ...pond,
            sensorSummary: {
              avgDO: avg(aqisLogs.map((d) => d.do_mg_l)),
              avgTemp: avg(aqisLogs.map((d) => d.temp_c)),
              avgPH: avg(aqisLogs.map((d) => d.ph)),
            },
          };
        })
      );

      return response;
    },
  });

  // 🟢 GET single pond by ID
  fastify.get('/ponds/:id', {
    schema: {
      tags: ['Pond'],
      summary: 'Get a single pond by ID',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req) => {
      const { id } = req.params;

      const pond = await prisma.Ponds.findUnique({
        where: { id },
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

      if (!pond) {
        throw new Error('Pond not found');
      }

      const aqisDeviceIds = pond.devices
        .filter((d) => d.type === 'aqis')
        .map((d) => d.deviceId);

      if (aqisDeviceIds.length === 0) {
        return { ...pond, sensorSummary: null };
      }

      // Fetch recent 30 AQIS logs for pond devices
      const aqisLogs = await prisma.AQISLogs.findMany({
        where: {
          deviceId: { in: aqisDeviceIds },
          pondId: pond.id,
        },
        orderBy: { timestamp: 'desc' },
        take: 30,
      });

      const avg = (arr) =>
        arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

      return {
        ...pond,
        sensorSummary: {
          avgDO: avg(aqisLogs.map((d) => d.do_mg_l)),
          avgTemp: avg(aqisLogs.map((d) => d.temp_c)),
          avgPH: avg(aqisLogs.map((d) => d.ph)),
        },
      };
    },
  });

  // 🟢 Create new pond
  fastify.post('/ponds', {
    schema: {
      tags: ['Pond'],
      summary: 'Create a new pond under selected farm',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name', 'size', 'species', 'farmId'],
        properties: {
          name: { type: 'string' },
          size: { type: 'string' },
          species: { type: 'string' },
          density: { type: 'string' },
          farmId: { type: 'string' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            farmId: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req, reply) => {
      const { name,size, species, density, farmId } = req.body;

      const pond = await prisma.Ponds.create({
        data: {
          name: name,
          size: size,
          species: species,
          density: density,
          farm: {
            connect: { id: farmId },
          },
        },
      });

      reply.code(201).send(pond);
    },
  });
}

export default fp(pondRoutes);