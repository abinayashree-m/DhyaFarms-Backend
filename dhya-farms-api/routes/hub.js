// File: routes/hub.js

import fp from 'fastify-plugin';
import {
  getAllHubs,
  getHubById,
  registerOrUpdateHub,
  updateHub,
  deleteHub,
} from '../controllers/hubController.js';

async function hubRoutes(fastify, options) {
  // ✅ Get all hubs
  fastify.get('/hubs', {
    schema: {
      tags: ['Hub'],
      summary: 'Get all registered hubs',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              hubCode: { type: 'string' },
              farmId: { type: 'string' },
              version: { type: 'string' },
              ipAddress: { type: 'string' },
              registered: { type: 'boolean' },
              lastHeartbeat: { type: 'string' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' },
            },
          },
        },
      },
    },
    handler: getAllHubs,
  });

  // ✅ Get a hub by ID
  fastify.get('/hubs/:id', {
    schema: {
      tags: ['Hub'],
      summary: 'Get a hub by internal ID',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
    },
    handler: getHubById,
  });

  // ✅ Register or update hub (by hubCode)
  fastify.post('/hubs', {
    schema: {
      tags: ['Hub'],
      summary: 'Register or update a hub by hubCode',
      body: {
        type: 'object',
        required: ['hubCode', 'farmId'],
        properties: {
          hubCode: { type: 'string' },
          farmId: { type: 'string' },
          version: { type: 'string' },
          ipAddress: { type: 'string' },
          metadata: { type: 'object' },
        },
      },
    },
    handler: registerOrUpdateHub,
  });

  // ✅ Update hub by internal DB ID
  fastify.put('/hubs/:id', {
    schema: {
      tags: ['Hub'],
      summary: 'Update hub details by internal ID',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
      body: {
        type: 'object',
        properties: {
          version: { type: 'string' },
          ipAddress: { type: 'string' },
          metadata: { type: 'object' },
          registered: { type: 'boolean' },
        },
      },
    },
    handler: updateHub,
  });

  // ✅ Delete hub
  fastify.delete('/hubs/:id', {
    schema: {
      tags: ['Hub'],
      summary: 'Delete hub by internal ID',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
    },
    handler: deleteHub,
  });
}

export default fp(hubRoutes);