// File: routes/pond.js

import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function pondRoutes(fastify, options) {
  // 🟢 GET /ponds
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
    handler: async (req, reply) => {
      try {
        const farmId = req.query.farmId || req.user?.tenantId;
        if (!farmId) {
          return reply.code(400).send({ error: 'Missing farmId in query or token.' });
        }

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

        const avg = (arr) =>
          arr.length ? arr.reduce((a, b) => a + (b ?? 0), 0) / arr.length : null;

        const response = await Promise.all(
          ponds.map(async (pond) => {
            const deviceIds = pond.devices.map((d) => d.deviceId);
            if (deviceIds.length === 0) return { ...pond, sensorSummary: null };

            const aqisLogs = await prisma.aQISLog.findMany({
              where: { deviceId: { in: deviceIds } },
              orderBy: { timestamp: 'desc' },
              take: 30,
            });

            const weatherLogs = await prisma.weatherLog.findMany({
              where: { deviceId: { in: deviceIds } },
              orderBy: { timestamp: 'desc' },
              take: 30,
            });

            const droneLogs = await prisma.droneSensorLog.findMany({
              where: { deviceId: { in: deviceIds } },
              orderBy: { timestamp: 'desc' },
              take: 30,
            });

            return {
              ...pond,
              sensorSummary: {
                avgDO: avg(aqisLogs.map((log) => log.do_mg_l)),
                avgTemp: avg([
                  ...aqisLogs.map((log) => log.temp_c),
                  ...weatherLogs.map((log) => log.air_temp_c),
                  ...droneLogs.map((log) => log.temperature_c),
                ]),
                avgPH: avg(aqisLogs.map((log) => log.ph)),
              },
            };
          })
        );

        return response;
      } catch (err) {
        req.log.error(err, '🔥 Failed to fetch ponds');
        return reply.code(500).send({ error: 'Internal server error' });
      }
    },
  });

  // 🟢 POST /ponds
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
      try {
        const { name, farmId } = req.body;

        if (!name || !farmId) {
          return reply.code(400).send({ error: 'Name and farmId are required.' });
        }

        const pond = await prisma.pond.create({
          data: {
            name,
            farmId,
          },
        });

        reply.code(201).send(pond);
      } catch (err) {
        req.log.error(err, '🔥 Failed to create pond');
        return reply.code(500).send({ error: 'Failed to create pond' });
      }
    },
  });
}

export default fp(pondRoutes);