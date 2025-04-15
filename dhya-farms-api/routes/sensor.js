// routes/sensor.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js'; // 👈 make sure this is using .js extension if your prisma file is CommonJS

async function sensorRoutes(fastify, options) {
  

  fastify.post('/sensor-data/manual', {
    schema: {
      tags: ['Sensor'],
      summary: 'Storing Manual Data',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['farmId','pondId', 'do_mg_l', 'temp_c', 'ph'],
        properties: {
          farmId: { type: 'string' },
          pondId: { type: 'string' },
          do_mg_l: { type: 'number' },
          temp_c: { type: 'number' },
          ph: { type: 'number' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req, reply) => {
      const {farmId,pondId,do_mg_l, temp_c, ph} = req.body;
      const retdata = prisma.ManualLogs.create({
        data:{
          pondId: pondId,
          farmId: farmId,
          userId: req.user.id,          
          do_mg_l: do_mg_l, 
          temp_c:  temp_c,
          ph: ph,
        },
      });
     
      reply.code(201).send(retdata);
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