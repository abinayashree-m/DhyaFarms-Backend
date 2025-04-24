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


  fastify.get('/ponds/:id/logs', {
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
      querystring: {
        type: 'object',
        properties: {
          seldate: { type: 'string'},
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req) => {
      const { id } = req.params;
      const seldate = req.query.seldate;

      let retval = {};
      
      if(seldate == 'today'){
        const aqisLogs = await prisma.AQISLogs.findMany({
          where: {
            pondId: id,
            createdAt: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)), // Start of today
              lte: new Date(new Date().setHours(23, 59, 59, 999)) // End of today
            }
          },
          select: {
            id: true,
            createdAt: true,
            do_mg_l: true,
            temp_c: true,
            ph: true,
            ammonia: true,
            nitrite: true,
            nitrate: true,
            salinity: true,
            turbidity: true,
            tds: true,
            orp: true,
            chlorine: true,
            water_level: true,
            type: true
          },
          orderBy: { createdAt: 'desc' }
        });

        const manualLogs = await prisma.ManualLogs.findMany({
          where: {
            pondId: id,
            createdAt: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)), // Start of today
              lte: new Date(new Date().setHours(23, 59, 59, 999)) // End of today
            }
          },
          select: {
            id: true,
            createdAt: true,
            do_mg_l: true,
            temp_c: true,
            ph: true,
            ammonia: true,
            nitrite: true,
            nitrate: true,
            salinity: true,
            turbidity: true,
            tds: true,
            orp: true,
            chlorine: true,
            water_level: true,
            type: true
          },
          orderBy: { createdAt: 'desc' }
        });

        // Combine and sort all logs
        const allLogs = [...aqisLogs, ...manualLogs].sort((a, b) => b.createdAt - a.createdAt);
        retval.logs = allLogs;

      } else if(seldate == 'last7'){
        const aqisLogs = await prisma.AQISLogs.findMany({
          where: {
            pondId: id,
            createdAt: {
              gte: new Date(new Date().setDate(new Date().getDate() - 7)), // 7 days ago
              lte: new Date(new Date().setHours(23, 59, 59, 999)) // End of today
            }
          },
          select: {
            id: true,
            createdAt: true,
            do_mg_l: true,
            temp_c: true,
            ph: true,
            ammonia: true,
            nitrite: true,
            nitrate: true,
            salinity: true,
            turbidity: true,
            tds: true,
            orp: true,
            chlorine: true,
            water_level: true,
            type: true
          },
          orderBy: { createdAt: 'desc' }
        });

        const manualLogs = await prisma.ManualLogs.findMany({
          where: {
            pondId: id,
            createdAt: {
              gte: new Date(new Date().setDate(new Date().getDate() - 7)), // 7 days ago
              lte: new Date(new Date().setHours(23, 59, 59, 999)) // End of today
            }
          },
          select: {
            id: true,
            createdAt: true,
            do_mg_l: true,
            temp_c: true,
            ph: true,
            ammonia: true,
            nitrite: true,
            nitrate: true,
            salinity: true,
            turbidity: true,
            tds: true,
            orp: true,
            chlorine: true,
            water_level: true,
            type: true
          },
          orderBy: { createdAt: 'desc' }
        });

        // Combine and sort all logs
        const allLogs = [...aqisLogs, ...manualLogs].sort((a, b) => b.createdAt - a.createdAt);
        retval.logs = allLogs;
      }

      return retval;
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
          density: { type: 'number' },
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
          farmId: farmId
        },
      });

      reply.code(201).send(pond);
    },
  });

  // 🔴 DELETE pond by ID
  fastify.delete('/ponds/:id', {
    schema: {
      tags: ['Pond'],
      summary: 'Delete a pond by ID',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req, reply) => {
      const { id } = req.params;

      // First check if pond exists
      const pond = await prisma.Ponds.findUnique({
        where: { id },
      });

      if (!pond) {
        throw new Error('Pond not found');
      }

      // Delete the pond
      await prisma.Ponds.delete({
        where: { id },
      });

      return { message: 'Pond deleted successfully' };
    },
  });
}

export default fp(pondRoutes);