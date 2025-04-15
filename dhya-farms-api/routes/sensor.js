// routes/sensor.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js'; // 👈 make sure this is using .js extension if your prisma file is CommonJS

async function sensorRoutes(fastify, options) {
  

  fastify.post('/sensor-data/aqis', {
    schema: {
      tags: ['Sensor'],
      summary: 'Store AQIS data every 30 mins',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['farmId', 'devices'],
        properties: {
          farmId: { type: 'string' },
          devices: {
            type: 'array',
            items: {
              type: 'object',
              required: ['pondId', 'do_mg_l', 'temp_c', 'ph'],
              properties: {
                pondId: { type: 'string' },
                deviceId: { type: 'string' },
                do_mg_l: { type: 'number' },
                temp_c: { type: 'number' },
                ph: { type: 'number' },
                ammonia: { type: 'number' },
                nitrate: { type: 'number' },
                salinity: { type: 'number' },
                turbidity: { type: 'number' },
                tds: { type: 'number' },
                orp: { type: 'number' },
                chlorine: { type: 'number' },
                water_level: { type: 'number' },
                battery_level: { type: 'number' },
                signal_strength: { type: 'number' },
                // location_coordinates Json
                isLive: { type: 'boolean' }
              }
            }
          }
        }
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    },
    preHandler: [fastify.authenticate],
    handler: async (req, res) => {
      const { farmId, devices } = req.body;
      const createdLogs = await Promise.all(
        devices.map(device => 
          prisma.AQISLogs.create({
            data: {
              pondId: device.pondId,
              deviceId: device.deviceId,
              farmId: farmId,
              timestamp: new Date(),
              location_coordinates: {},
              do_mg_l: device.do_mg_l,
              temp_c: device.temp_c,
              ph: device.ph,
              ammonia: device.ammonia || 0,
              nitrate: device.nitrate || 0,
              salinity: device.salinity || 0,
              turbidity: device.turbidity || 0,
              tds: device.tds || 0,
              orp: device.orp || 0,
              chlorine: device.chlorine || 0,
              water_level: device.water_level || 0,
              battery_level: device.battery_level,
              signal_strength: device.signal_strength,
              isLive: device.isLive || false
            }
          })
        )
      );
      return createdLogs;
    }
  });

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