// routes/sensor.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js'; // 👈 make sure this is using .js extension if your prisma file is CommonJS

async function sensorRoutes(fastify, options) {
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
      return prisma.sensorData.findMany({
        orderBy: { recordedAt: 'desc' },
        take: 10,
      });
    },
  });
}

export default fp(sensorRoutes);