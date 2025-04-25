import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function supportRoutes(fastify, options) {
  fastify.post('/support-tickets', {
    schema: {
      tags: ['Support'],
      summary: 'Create a support ticket',
      body: {
        type: 'object',
        required: ['deviceId', 'issue', 'userId'],
        properties: {
          deviceId: { type: 'string' },
          userId: { type: 'string' },
          issue: { type: 'string' },
          screenshotUrl: { type: 'string' },
          severity: {
            type: 'string',
            enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
            default: 'LOW',
          },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            ticketno: { type: 'string' },
            deviceId: { type: 'string' },
            userId: { type: 'string' },
            issue: { type: 'string' },
            screenshotUrl: { type: 'string' },
            severity: { type: 'string' },
            status: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const ticket = await prisma.support.create({
        data: {
          ...req.body,
          status: 'OPEN',
        },
      });
      reply.code(201).send(ticket);
    },
  });

  fastify.get('/support-tickets', {
    schema: {
      tags: ['Support'],
      summary: 'Get all support tickets',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              ticketno: { type: 'string' },
              deviceId: { type: 'string' },
              userId: { type: 'string' },
              issue: { type: 'string' },
              screenshotUrl: { type: 'string' },
              severity: { type: 'string' },
              status: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              resolvedAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
    handler: async () => {
      return prisma.support.findMany({
        orderBy: { createdAt: 'desc' },
      });
    },
  });

  fastify.patch('/support-tickets/:id', {
    schema: {
      tags: ['Support'],
      summary: 'Update a support ticket',
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'number' },
        },
      },
      body: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
          },
          resolution: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            ticketno: { type: 'string' },
            status: { type: 'string' },
            resolution: { type: 'string' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const { id } = req.params;
      const updatedTicket = await prisma.support.update({
        where: { id: parseInt(id, 10) },
        data: req.body,
      });
      reply.code(200).send(updatedTicket);
    },
  });
}

export default fp(supportRoutes);
