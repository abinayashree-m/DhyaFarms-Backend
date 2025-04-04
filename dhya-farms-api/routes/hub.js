import fp from 'fastify-plugin';
import { uploadHandler, registerHandler, heartbeatHandler } from '../controllers/hubController.js';

async function hubRoutes(fastify, options) {
  // 📦 Upload sensor batch to cloud
  fastify.post('/api/hub/upload', {
    schema: {
      tags: ['Hub'],
      summary: 'Upload batched sensor data from hub',
      description: 'Used by MQTT listener to periodically sync batches of AQIS, weather, or drone logs.',
      body: {
        type: 'object',
        required: ['hubCode', 'type', 'timestamp', 'records'],
        properties: {
          hubCode: { type: 'string', example: 'hub-123' },
          type: {
            type: 'string',
            enum: ['aqis', 'weather', 'drone'],
            example: 'aqis',
            description: 'Type of data being synced',
          },
          timestamp: {
            type: 'string',
            format: 'date-time',
            example: '2025-04-03T17:59:00.000Z',
          },
          records: {
            type: 'array',
            items: {
              type: 'object',
              required: ['device_id', 'pond_id', 'timestamp', 'data'],
              properties: {
                device_id: { type: 'string', example: 'AQIS-001' },
                pond_id: { type: 'string', example: 'pond01' },
                timestamp: { type: 'string', format: 'date-time' },
                data: {
                  type: 'object',
                  additionalProperties: true,
                  example: {
                    do_mg_l: 6.5,
                    temp_c: 28.4,
                    ph: 7.1,
                    ammonia: 0.2,
                    nitrate: 5.0,
                    salinity: 0.3,
                    battery_level: 85,
                    signal_strength: -80,
                    location_coordinates: {
                      lat: 11.02,
                      lng: 76.93,
                    },
                    isLive: true,
                  },
                },
              },
            },
          },
        },
      },
      response: {
        200: {
          description: 'Batch processed successfully',
          type: 'object',
          properties: {
            message: { type: 'string' },
            stats: {
              type: 'object',
              properties: {
                processed: { type: 'number' },
                failed: { type: 'number' },
                fallbackRaw: { type: 'number' },
              },
            },
          },
        },
        500: {
          description: 'Server error during upload',
          type: 'object',
          properties: {
            error: { type: 'string' },
            details: { type: 'string' },
          },
        },
      },
    },
    handler: uploadHandler,
  });

  // ✅ Register other hub routes
  fastify.post('/api/hub/register', { handler: registerHandler });
  fastify.post('/api/hub/heartbeat', { handler: heartbeatHandler });

  // ✅ View registered hubs
  fastify.get('/hubs', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Hub'],
      summary: 'List all registered hubs',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              hubCode: { type: 'string' },
              version: { type: 'string' },
              ipAddress: { type: 'string' },
              registered: { type: 'boolean' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
              farmId: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const hubs = await fastify.prisma.hub.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return hubs;
    },
  });
}

export default fp(hubRoutes);