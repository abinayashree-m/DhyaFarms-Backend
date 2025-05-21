import fp from 'fastify-plugin';
import prisma from '../prisma.js';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path, { resolve } from 'path';
import handlebars from 'handlebars';

import sendEmail from '../plugins/email.js';

async function supportRoutes(fastify, options) {
  fastify.register(async (fastify) => {
    const templatePath = path.join(process.cwd(), 'templates', 'supportMailTemplate.html');
    const templateSource = fs.readFileSync(templatePath, 'utf-8');
    const compileTemplate = handlebars.compile(templateSource);

    fastify.post('/support-tickets', {
      preHandler: [fastify.authenticate],
      schema: {
        tags: ['Support'],
        summary: 'Create a support ticket',
        body: {
          type: 'object',
          required: ['issue', 'farmId', 'pondId'],
          properties: {
            deviceId: { type: 'string' },
            issue: { type: 'string' },
            screenshotUrl: { type: 'string' },
            farmId: { type: 'string' },
            pondId: { type: 'string' }
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              mailStatus: { type: 'string' },
            },
          },
        },
      },
      handler: async (req, reply) => {
        try {
          const userId = req.user.id;
          const user = await prisma.users.findUnique({ where: { id: userId } });
          if (!user) {
            return reply.code(400).send({ error: 'Invalid user. Please register first.' });
          }

          let deviceId = null;
          if (req.body.deviceId) {
            const deviceExists = await prisma.device.findUnique({
              where: { id: req.body.deviceId }
            });
            if (!deviceExists) {
              return reply.code(400).send({ error: 'Invalid deviceId. Device not found.' });
            }
            deviceId = req.body.deviceId;
          }


          const currentDate = new Date();

          // Format: YYYYMMDDHHMM (only first 2 digits of minute)
          const year = currentDate.getFullYear();
          const month = String(currentDate.getMonth() + 1).padStart(2, '0');
          const day = String(currentDate.getDate()).padStart(2, '0');
          const hour = String(currentDate.getHours()).padStart(2, '0');
          const minute = String(currentDate.getMinutes()).padStart(2, '0').slice(0, 2); // First 2 digits
          const datePrefix = `${year}${month}${day}${hour}${minute}`;
          
          const lastTicket = await prisma.support.findFirst({
            where: { ticketno: { startsWith: datePrefix } },
            orderBy: { ticketno: 'desc' },
          });
          
          const nextTicketNumber = lastTicket
            ? (parseInt(lastTicket.ticketno.slice(-4)) + 1).toString().padStart(4, '0')
            : '0001';
          
          const ticketno = `${datePrefix}${nextTicketNumber}`;
          

          const ticket = await prisma.support.create({
            data: {
              ticketno,
              deviceId: req.body.deviceId || null,
              userId,
              issue: req.body.issue,
              screenshotUrl: req.body.screenshotUrl,
              farmId: req.body.farmId,
              pondId: req.body.pondId,
              
            },
          });
          // Email
          
          const emailHtml = compileTemplate({
            name: user.name,
            ticketno: ticket.ticketno,
            issue: ticket.issue,
            severity: ticket.severity,
            screenshotUrl: ticket.screenshotUrl,
          });

          // const mailOptions = {
          //   from: 'saravanan.rajamohan@dhya.in', // Must be verified in Resend
          //   to:'abisri2211@gmail.com', // Must be your verified/test email unless domain is verified
          //   subject: `Support Ticket Created: ${ticket.ticketno}`, 
          //   html: emailHtml,
          // };

          // await transporter.sendMail(mailOptions);

          const to = [];
          to.push(process.env.ADMIN_MAIL);
          //to.push('abisri2211@gmail.com');
          if(user.email && user.emailNotify ){
            to.push(user.email)
          }

          sendEmail(to, `Support Ticket Created: ${ticket.ticketno}`,  emailHtml );

          reply.code(201).send({
            message: 'Your support ticket has been successfully created!',
            mailStatus: 'Mail sent successfully',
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
      handler: async (req,res) => {
        return prisma.support.findMany({
          where: {
            status: { not: 'CLOSED' },
            userId: req.user.id,
          },
          orderBy: { createdAt: 'desc' },
        });
      },
    });
    fastify.put('/support-tickets/:ticketno', {
      preHandler: [fastify.authenticate],
      schema: {
        tags: ['Support'],
        summary: 'Update status, resolution, or severity of a support ticket',
        params: {
          type: 'object',
          properties: {
            ticketno: { type: 'string' },
          },
          required: ['ticketno'],
        },
        body: {
          type: 'object',
          properties: {
            severity: { type: 'string' },
            resolution: { type: 'string' },
            status: { type: 'string' },
          },
          minProperties: 1,
        },
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              updatedTicket: {
                type: 'object',
                properties: {
                  ticketno: { type: 'string' },
                  deviceId: { type: 'string' },
                  userId: { type: 'string' },
                  issue: { type: 'string' },
                  screenshotUrl: { type: 'string' },
                  severity: { type: 'string' },
                  status: { type: 'string' },
                  resolution: { type: 'string' },
                  updatedAt: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
      },
      handler: async (req, reply) => {
        const { ticketno } = req.params;
        const { severity, resolution, status } = req.body;
    
        try {
          const ticket = await prisma.support.findFirst({
            where: { ticketno },
          });
    
          if (!ticket) {
            return reply.code(404).send({ error: 'Ticket not found' });
          }
    
          const updatedTicket = await prisma.support.update({
            where: { id: ticket.id }, // ✅ Safe because ID is always unique
            data: {
              ...(severity && { severity: severity.toUpperCase() }),
              ...(status && { status: status.toUpperCase() }),
              ...(resolution && { resolution }),
              updatedAt: new Date(),
            },
          });
    
          reply.send({
            message: 'Support ticket updated successfully.',
            updatedTicket,
          });
        } catch (err) {
          console.error('Update ticket error:', err);
          reply.code(500).send({ error: 'Internal Server Error', details: err.message });
        }
      },
    });    
  });
}

export default fp(supportRoutes);
