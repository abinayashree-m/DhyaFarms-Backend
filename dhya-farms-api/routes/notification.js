import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function notificationRoutes(fastify, options) {

    fastify.get('/notifications/farm',{
        schema:{
            tags: ['Notifications'],
            summary: 'Get Farms Notifications',
            security: [{ bearerAuth: [] }],
            querystring: {
                type: 'object',
                properties: {
                farmId: { type: 'string' },
                },
            },
        },
        preHandler:[fastify.authenticate],
        handler: async(req, res)=>{
            const farmId = req.query.farmId ;
           const notifications = await prisma.Notification.findMany({
                where:{
                    farmId: farmId
                }
            });

            return notifications;
        },
    });

    fastify.get('/notifications/user',{
        schema:{
            tags: ['Notifications'],
            summary: 'Get User Notifications',
            security: [{ bearerAuth: [] }]           
        },
        preHandler:[fastify.authenticate],
        handler: async(req, res)=>{
            const userId = req.user.id ;
            const notifications = await prisma.Notification.findMany({
                where:{
                    userId: userId
                }
            });

            return notifications;
        },
    });


    fastify.post('/notifications', {
        schema: {
          tags: ['Notifications'],
          summary: 'Create a new notification',
          security: [{ bearerAuth: [] }],
          body: {
            type: 'object',
            required: ['notifyType', 'message', 'severity', 'expiresAt'],
            properties: {
              userId: { type: 'string' },
              farmId: { type: 'string' },
              pondId: { type: 'string' },
              notifyType: { type: 'string' },
              message: { type: 'string' },
              severity: { type: 'string' },
              expiresAt: { type: 'string', format: 'date-time' }
            }
          },
          response: {
            201: {
              type: 'object',
              properties: {
                id: { type: 'number' },
                userId: { type: 'string' },
                farmId: { type: 'string' },
                pondId: { type: 'string' },
                notifyType: { type: 'string' },
                message: { type: 'string' },
                severity: { type: 'string' },
                expiresAt: { type: 'string', format: 'date-time' },
                createdAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        },
        preHandler: [fastify.authenticate],
        handler: async (req, reply) => {
          const { userId, farmId, pondId, notifyType, message, severity, expiresAt } = req.body;
      
          const data = {
            notifyType,
            message,
            severity,
            expiresAt: new Date(expiresAt),
            createdAt: new Date()
          };
      
          if (userId) {
            data.user = { connect: { id: userId } };
          }
          if (farmId) {
            data.farm = { connect: { id: farmId } };
          }
          if (pondId) {
            data.pond = { connect: { id: pondId } };
          }
      
          const notification = await prisma.notification.create({ data });
      
          return reply.code(201).send(notification);
        }
      });
      
        fastify.delete('/notifications/:id', {
            schema: {
                tags: ['Notifications'],
                summary: 'Delete a notification by ID',
                security: [{ bearerAuth: [] }],
                params: {
                    type: 'object',
                    required: ['id'],
                    properties: {
                        id: { type: 'string' }
                    }
                },
                response: {
                    200: {
                        type: 'object',
                        properties: {
                            message: { type: 'string' }
                        }
                    },
                    404: {
                        type: 'object',
                        properties: {
                            message: { type: 'string' }
                        }
                    }
                }
            },
            preHandler: [fastify.authenticate],
            handler: async (req, reply) => {
                const { id } = req.params;
                
                try {
                    const notification = await prisma.Notification.delete({
                        where: {
                            id: parseInt(id)
                        }
                    });
                    
                    return reply.code(200).send({ message: 'Notification deleted successfully' });
                } catch (error) {
                    if (error.code === 'P2025') {
                        return reply.code(404).send({ message: 'Notification not found' });
                    }
                    throw error;
                }
            }
        });
    }

export default fp(notificationRoutes)