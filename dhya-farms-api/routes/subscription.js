import fp from 'fastify-plugin';
import prisma from '../prisma.js';
import Razorpay from 'razorpay';
const { validateWebhookSignature } = require('razorpay/dist/utils/razorpay-utils');

async function SubscriptionRoutes(fastify, options) {
  // Initialize Razorpay with your credentials
  const razorpay = new Razorpay({
    key_id: 'rzp_test_Y2wy8t1wD1AFaA',
    key_secret: 'zSqRMpIa2ljBBpkieFYGmfLa',
  });

  fastify.get('/subscriptions/plans', {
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
        required: ['planId'],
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
      const { planId } = req.body;
      const plan = await prisma.Plan.findUnique({
        where: {
          id: planId,
        },
      });

      if (!plan) {
        return reply.code(404).send({ error: 'Plan not found' });
      }

      const orderid = `order_${Date.now()}`;

      const options = {
        amount: plan.amount * 100, // Convert amount to paise
        currency: plan.currency || 'INR', // Default to INR if not specified
        receipt: orderid,
        notes: {},
      };

      try {
        const order = await razorpay.orders.create(options);
        return reply.code(201).send(order);
      } catch (error) {
        console.error('Error creating order:', error);
        return reply.code(500).send({ error: 'Failed to create order' });
      }
    },
  });

  fastify.post('/subscriptions/verify-payment', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Subscriptions'],
      summary: 'Verify payment',
      body: {
        type: 'object',
        required: ['planId', 'amount', 'razorpay_order_id', 'razorpay_payment_id', 'razorpay_signature'],
        properties: {
          planId: { type: 'number' },
          amount: { type: 'number' },
          razorpay_order_id: { type: 'string' },
          razorpay_payment_id: { type: 'string' },
          razorpay_signature: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const { planId, amount, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const secret = razorpay.key_secret;

      try {
        const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret);
        if (isValidSignature) {
          const user = await prisma.Users.findUnique({
            where: {
              id: req.user.id,
            },
          });
          
          if (!user) {
            return reply.code(404).send({ status: 'error', message: 'User not found' });
          }
        
          const plan = await prisma.Plan.findUnique({
            where: {
              id: planId,
            },
          });
          
          if (!plan) {
            return reply.code(404).send({ status: 'error', message: 'Plan not found' });
          }

          const purchase = await prisma.Purchases.create({
            data: {
              amount: amount,
              planId: planId,
              dop: new Date(),
              razorpayPaymentId: razorpay_payment_id,
              razorpayOrderId: razorpay_order_id,
              razorpaySignature: razorpay_signature,
              status: 'completed',
              paymentMethod: 'razorpay',
              paymentStatus: 'success',
              transactionId: razorpay_payment_id,
              metaData: JSON.stringify({
                order_id: razorpay_order_id,
                payment_id: razorpay_payment_id
              })
            }
          });
          
          await prisma.Subcription.create({
            data: {
              dop: new Date(),
              planId: planId,
              userId: req.user.id,
              purchaseId: purchase.id,
              startDate: new Date(),
              endDate: new Date(new Date().getTime() + (plan.duration * 24 * 60 * 60 * 1000)), // Calculate end date by adding plan duration in days
              tenantId: user.tenantId || '',
              status: 'active'
            }
          });

          return reply.code(200).send({ status: 'ok' });
        } else {
          return reply.code(400).send({ status: 'verification_failed' });
        }
      } catch (error) {
        console.error(error);
        return reply.code(500).send({ status: 'error', message: 'Error verifying payment' });
      }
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
      const subscriptions = await prisma.Subcription.findMany();
      return subscriptions;
    },
  });
}

export default fp(SubscriptionRoutes);