import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function alertRoutes(fastify, options) {

    fastify.get('/alerts/farm',{
        schema:{
            tags: ['Alerts'],
            summary: 'Get Farm Alerts',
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
            alerts = await prisma.Alerts.findMany({
                where:{
                    farmId: farmId
                }
            });

            return alerts;
        },
    });

    fastify.get('/alerts/user',{
        schema:{
            tags: ['Alerts'],
            summary: 'Get User Alerts',
            security: [{ bearerAuth: [] }],
            querystring: {
                type: 'object',
                properties: {
                userId: { type: 'string' },
                },
            },
        },
        preHandler:[fastify.authenticate],
        handler: async(req, res)=>{
            const userId = req.query.userId ;
            alerts = await prisma.Alerts.findMany({
                where:{
                    userId: userId
                }
            });

            return alerts;
        },
    });


    fastify.post('/alerts',{
        schema: {
            tags: ['Alerts'],
            summary: 'Create a new alert',
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                required: ['userId', 'farmId', 'pondId', 'alertType', 'message', 'severity', 'expiresAt'],
                properties: {
                    userId: { type: 'string' },
                    farmId: { type: 'string' },
                    pondId: { type: 'string' },
                    alertType: { type: 'string' },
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
                        alertType: { type: 'string' },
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
            const { userId, farmId, pondId, alertType, message, severity, expiresAt } = req.body;
            
            const alert = await prisma.Alerts.create({
                data: {
                    userId,
                    farmId,
                    pondId,
                    alertType,
                    message,
                    severity,
                    expiresAt: new Date(expiresAt),
                    createdAt: new Date()
                }
            });

            return reply.code(201).send(alert);
        }
    });
    
    fastify.delete('/alerts/:id', {
        schema: {
            tags: ['Alerts'],
            summary: 'Delete an alert by ID',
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
                const alert = await prisma.Alerts.delete({
                    where: {
                        id: parseInt(id)
                    }
                });
                
                return reply.code(200).send({ message: 'Alert deleted successfully' });
            } catch (error) {
                if (error.code === 'P2025') {
                    return reply.code(404).send({ message: 'Alert not found' });
                }
                throw error;
            }
        }
    });
}

export default fp(alertRoutes)