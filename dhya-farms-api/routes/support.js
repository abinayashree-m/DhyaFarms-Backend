import fp from 'fastify-plugin';
import prisma from '../prisma.js';

import sendEmail from '../plugins/email.js';
async function supportRoutes(fastify, options) {
  fastify.post('/support-tickets', {
    preHandler: [fastify.authenticate], // Ensure JWT is validated
    schema: {
      tags: ['Support'],
      summary: 'Create a support ticket',
      body: {
        type: 'object',
        required: ['deviceId', 'issue'],
        properties: {
          deviceId: { type: 'string' },
          issue: { type: 'string' },
          screenshotUrl: { type: 'string' },
          severity: {
            type: 'string',
            enum: ['low', 'medium', 'high', 'critical'],
            default: 'low',
          },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            ticketno: { type: 'string' },
            deviceId: { type: 'string' },
            userId: { type: 'string' },
            issue: { type: 'string' },
            screenshotUrl: { type: 'string' },
            severity: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      try {
        const userId = req.user.id;

        // // Check if user exists
        // const user = await prisma.users.findUnique({ where: { id: userId } });
        // if (!user) {
        //   return reply.code(400).send({ error: 'Invalid user. Please register first.' });
        // }

        // Generate ticket number like 202504250001
        const currentDate = new Date();
        const dateString = currentDate.toISOString().split('T')[0].replace(/-/g, '');

        const lastTicket = await prisma.support.findFirst({
          where: { ticketno: { startsWith: dateString } },
          orderBy: { ticketno: 'desc' },
        });

        const nextTicketNumber = lastTicket
          ? (parseInt(lastTicket.ticketno.slice(-4)) + 1).toString().padStart(4, '0')
          : '0001';

        const ticketno = `${dateString}${nextTicketNumber}`;

        const ticket = await prisma.support.create({
          data: {
            ticketno,
            deviceId: req.body.deviceId,
            userId,
            issue: req.body.issue,
            screenshotUrl: req.body.screenshotUrl,
            severity: req.body.severity?.toUpperCase() || 'LOW',
          },
        });

        
        // sendEmail('saravanan.rajamohan@dhya.in', 
        //   'New Support Ticket', '<p>This the test mail</p>');

        reply.code(201).send({
          ticketno: ticket.ticketno,
          deviceId: ticket.deviceId,
          userId: ticket.userId,
          issue: ticket.issue,
          screenshotUrl: ticket.screenshotUrl,
          severity: ticket.severity,
          createdAt: ticket.createdAt.toISOString(),
        });

      } catch (err) {
        console.error('Error creating ticket:', err);
        reply.code(500).send({ error: 'Internal Server Error', details: err.message });
      }
    },
  });

  fastify.get('/support-tickets', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Support'],
      summary: 'Get all support tickets',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              ticketno: { type: 'string' },
              deviceId: { type: 'string' },
              userId: { type: 'string' },
              issue: { type: 'string' },
              screenshotUrl: { type: 'string' },
              severity: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
    handler: async () => {
      return prisma.support.findMany({ orderBy: { createdAt: 'desc' } });
    },
  });
}

export default fp(supportRoutes);
