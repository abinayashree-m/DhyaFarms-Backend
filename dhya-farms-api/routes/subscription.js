import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function SubscriptionRoutes(fastify, options) {

   fastify.get('/subscriptions/plans',{
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Subscriptions'],
      summary: 'Get all plans',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              amount: { type: 'number' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const plans = await prisma.Plan.findMany();
      return plans;
    },
   });

   fastify.post('/subscriptions/create-order', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Subscriptions'],
      summary: 'Create a new subscription',
      body: {
        type: 'object',
        required: ['name', 'price', 'duration', 'description'],
        properties: {
          planId: { type: 'number' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            price: { type: 'number' },
            duration: { type: 'number' },
            description: { type: 'string' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const { name, price, duration, description } = req.body;
      const subscription = await prisma.Subscriptions.create({
        data: {
          name,
          price,
          duration,
          description,
        },
      });
      return subscription;
    },
  });

  fastify.get('/subscriptions', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Subscriptions'],
      summary: 'Get all subscriptions',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              price: { type: 'number' },
              duration: { type: 'number' },
              description: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const subscriptions = await prisma.Subscriptions.findMany();
      return subscriptions;
    },
  });
}


export default fp(SubscriptionRoutes);