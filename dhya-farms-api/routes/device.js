import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function deviceRoutes(fastify, options) {
  // ✅ GET all devices
  fastify.get('/devices', {
    schema: {
      tags: ['Device'],
      summary: 'Get all devices',
    },
    handler: async () => {
      return prisma.device.findMany({
        orderBy: { createdAt: 'desc' },
      });
    },
  });

  // ✅ GET devices with lastSeen info
  fastify.get('/devices-with-lastseen', {
    schema: {
      tags: ['Device'],
      summary: 'Get all devices with last seen timestamps',
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  deviceId: { type: 'string' },
                  type: { type: 'string' },
                  status: { type: 'string' },
                  pondId: { type: 'string', nullable: true },
                  lastSeen: { type: 'string', format: 'date-time', nullable: true },
                  lastData: { type: 'object', nullable: true }, // ✅ show live payload
                },
              },
            },
          },
        },
      },
    },
    handler: async () => {
      const devices = await prisma.device.findMany({
        include: {
          LastSeen: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      const formatted = devices.map((d) => ({
        deviceId: d.deviceId,
        type: d.type,
        status: d.status,
        pondId: d.pondId,
        lastSeen: d.LastSeen?.lastSeen || null,
        lastData: d.LastSeen?.lastData || null,  // ✅ add this
      }));

      return {
        success: true,
        data: formatted,
      };
    },
  });

  // ✅ GET unassigned devices
  fastify.get('/devices/available', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Device'],
      summary: 'Get unassigned devices for current user',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              deviceId: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (request) => {
      const userId = request.user.id;

      const availableDevices = await prisma.device.findMany({
        where: {
          pondId: null,
          OR: [
            { userId },
            { userId: null },
          ],
        },
        select: {
          id: true,
          deviceId: true,
        },
      });

      return availableDevices;
    },
  });

  // ✅ Register or update a device
  fastify.post('/devices', {
    schema: {
      tags: ['Device'],
      summary: 'Register new device or update existing one',
      body: {
        type: 'object',
        required: ['deviceId', 'type', 'pondId', 'userId'],
        properties: {
          deviceId: { type: 'string' },
          type: { type: 'string' },
          location: { type: 'string' },
          pondId: { type: 'string' },
          userId: { type: 'string' },
          status: { type: 'string', default: 'active' },
        },
      },
    },
    handler: async (request, reply) => {
      const { deviceId, type, location, pondId, userId, status } = request.body;

      try {
        const existingDevice = await prisma.device.findUnique({
          where: { deviceId },
        });

        if (existingDevice) {
          const updatedDevice = await prisma.device.update({
            where: { deviceId },
            data: { type, location, pondId, userId, status },
          });
          return reply.code(200).send(updatedDevice);
        }

        const newDevice = await prisma.device.create({
          data: { deviceId, type, location, pondId, userId, status },
        });

        reply.code(201).send(newDevice);
      } catch (error) {
        console.error('❌ Device registration failed:', error);
        reply.code(500).send({ error: 'Failed to register device', details: error.message });
      }
    },
  });
}

export default fp(deviceRoutes);