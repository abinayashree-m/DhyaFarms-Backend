// routes/sensor.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js'; // 👈 make sure this is using .js extension if your prisma file is CommonJS

async function sensorRoutes(fastify, options) {
  
  fastify.post('/sensor-data/manual', {
    schema: {
      tags: ['Sensor'],
      summary: 'Storing Manual Data for Multiple Ponds',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['farmId', 'ponds'],
        properties: {
          farmId: { type: 'string' },
          ponds: {
            type: 'array',
            items: {
              type: 'object',
              required: ['pondId', 'do_mg_l', 'temp_c', 'ph'],
              properties: {
                pondId: { type: 'string' },
                do_mg_l: { type: 'number' },
                temp_c: { type: 'number' },
                ph: { type: 'number' },
              }
            }
          }
        },
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          }
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req, reply) => {
      const { farmId, ponds } = req.body;

      const createdLogs = await Promise.all(
        ponds.map(pond => 
          prisma.ManualLogs.create({
            data: {
              pondId: pond.pondId,
              farmId: farmId,
              userId: req.user.id,
              do_mg_l: pond.do_mg_l,
              temp_c: pond.temp_c,
              ph: pond.ph,
            },
          })
        )
      );
     
      reply.code(201).send(createdLogs);
    },
  });

  fastify.get('/sensor-data/latest', {
    schema: {
      tags: ['Sensor'],
      summary: 'Get latest 10 sensor readings',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              deviceId: { type: 'string' },
              topic: { type: 'string' },
              payload: { type: 'object' },
              recordedAt: { type: 'string', format: 'date-time' },
              do: { type: 'number' },
              ph: { type: 'number' },
              temp: { type: 'number' },
            },
          },
        },
      },
    },
    handler: async () => {
      return prisma.AQISLogs.findMany({
        orderBy: { recordedAt: 'desc' },
        take: 10,
      });
    },
  });
}

export default fp(sensorRoutes);