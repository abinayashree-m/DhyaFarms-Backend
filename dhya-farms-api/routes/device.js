// File: routes/device.js

import fp from 'fastify-plugin';
import {
  getDevicesWithLastSeen,
  updateDevice,
  deleteDevice,
} from '../controllers/deviceController.js';
import prisma from '../prisma.js';

async function deviceRoutes(fastify, options) {
  // ✅ GET all devices with last seen data
  fastify.get('/devices', {
    schema: {
      tags: ['Device'],
      summary: 'Get all devices with last seen data',
    },
    handler: getDevicesWithLastSeen,
  });


  fastify.get('/devices/user/:userid', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Device'],
      summary: 'Get devices for a specific user',
      params: {
        type: 'object',
        properties: {
          userid: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { userid } = request.params;
      const devices = await prisma.device.findMany({
        where: {
          userId: userid,
        },
      });
      return devices;
    },
  }, async (request, reply) => {
    const { userid } = request.params;
    try {
      const devices = await fastify.prisma.device.findMany({
        where: {
          userId: userid,
        },
      });
      return reply.send(devices);
    } catch (err) {
      fastify.log.error('Error fetching devices for user:', err);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });

  // ✅ GET available (unassigned) devices for the logged-in user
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
      const availableDevices = await prisma.device.findMany({
        where: {
          pondId: null,
          OR: [
            { userId: request.user.id },
            { userId: null }, // includes unclaimed MQTT-created devices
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

  // ✅ POST register (or update) device
  fastify.post('/devices', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Device'],
      summary: 'Register or update a device',
      body: {
        type: 'object',
        required: ['deviceId', 'type', 'pondId'],
        properties: {
          deviceId: { type: 'string' },
          type: { type: 'string' },
          location: { type: 'string' },
          pondId: { type: 'string' },
          userId: { type: 'string' }, // optional override
          status: { type: 'string', default: 'active' },
        },
      },
    },
    handler: async (request, reply) => {
      const { deviceId, type, location, pondId, userId, status } = request.body;

      try {
        const existing = await prisma.device.findUnique({ where: { deviceId } });

        const data = {
          type,
          location,
          pondId,
          userId: userId || request.user.id,
          status: status || 'active',
        };

        if (existing) {
          const updated = await prisma.device.update({
            where: { deviceId },
            data,
          });
          return reply.code(200).send(updated);
        }

        const newDevice = await prisma.device.create({
          data: {
            deviceId,
            ...data,
          },
        });

        return reply.code(201).send(newDevice);
      } catch (err) {
        request.log.error(err, '❌ Failed to register or update device');
        return reply.status(500).send({ error: 'Device registration failed', details: err.message });
      }
    },
  });

  // ✅ PUT update device
  fastify.put('/devices/:deviceId', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Device'],
      summary: 'Update an existing device',
      params: {
        type: 'object',
        properties: {
          deviceId: { type: 'string' },
        },
      },
      body: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          location: { type: 'string' },
          pondId: { type: 'string' },
        },
      },
    },
    handler: updateDevice,
  });

  // ✅ DELETE device
  fastify.delete('/devices/:deviceId', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Device'],
      summary: 'Delete a device',
      params: {
        type: 'object',
        properties: {
          deviceId: { type: 'string' },
        },
      },
    },
    handler: deleteDevice,
  });

  fastify.get('/devices/farm/:farmId', {
  schema: {
    description: 'Get all devices belonging to a farm using farmId',
    tags: ['Device'],
    summary: 'Get all devices by farmId',
    params: {
      type: 'object',
      properties: {
        farmId: { type: 'string', format: 'uuid' }
      },
      required: ['farmId']
    },
    response: {
      200: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            deviceId: { type: 'string' },
            type: { type: 'string' },
            location: { type: 'string', nullable: true },
            status: { type: 'string' },
            firmwareVersion: { type: 'string', nullable: true },
            lastSyncedAt: { type: 'string', format: 'date-time', nullable: true },
            pondId: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            deletedAt: { type: 'string', format: 'date-time', nullable: true }
          },
          required: ['id', 'deviceId', 'type', 'status', 'pondId', 'userId', 'createdAt', 'updatedAt']
        }
      },
      500: {
        type: 'object',
        properties: {
          error: { type: 'string' }
        }
      }
    }
  }
}, async (request, reply) => {
  const { farmId } = request.params;

  try {
    const devices = await fastify.prisma.device.findMany({
      where: {
        pond: {
          farmId: farmId
        }
      },
      include: {
        pond: true
      }
    });

    const result = devices.map(({ pond, ...device }) => device);
    return reply.send(result);
  } catch (err) {
    fastify.log.error('Error fetching devices by farmId:', err);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
});

}

export default fp(deviceRoutes);



