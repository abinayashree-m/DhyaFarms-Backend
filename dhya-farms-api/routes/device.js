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
}

export default fp(deviceRoutes);



