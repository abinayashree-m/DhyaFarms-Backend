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
      return prisma.device.findMany({ orderBy: { createdAt: 'desc' } });
    },
  });

  // ✅ GET available devices from sensor data (not yet registered)
 // ✅ Get devices that are registered but not yet assigned to any pond
fastify.get('/devices/available', {
  preHandler: [fastify.authenticate], // extract user from JWT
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
          { userId: request.user.id },
          { userId: null }, // <-- allow mqtt-created devices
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

  // ✅ POST register device
  fastify.post('/devices', {
    schema: {
      tags: ['Device'],
      summary: 'Register new device',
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
          // 🔄 Update existing device (e.g., from MQTT provisioned)
          const updatedDevice = await prisma.device.update({
            where: { deviceId },
            data: {
              type,
              location,
              pondId,
              userId,
              status,
            },
          });
          return reply.code(200).send(updatedDevice);
        }
    
        // ➕ Create new device
        const newDevice = await prisma.device.create({
          data: {
            deviceId,
            type,
            location,
            pondId,
            userId,
            status,
          },
        });
    
        reply.code(201).send(newDevice);
      } catch (error) {
        console.error('❌ Device create/update failed:', error);
        reply.code(500).send({ error: 'Failed to register device', details: error.message });
      }
    },
  });
}

export default fp(deviceRoutes);