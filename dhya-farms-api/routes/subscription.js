import fp from 'fastify-plugin';
import prisma from '../prisma.js';
const { validateWebhookSignature } = require('razorpay/dist/utils/razorpay-utils');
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

      const orderid = `order_${Date.now()}`;

      const options = {
        amount: plan.amount * 100, // Convert amount to paise
        currency: plan.currency,
        receipt: orderid,
        notes: {},
      };

      const order = await razorpay.orders.create(options);

      reply.code(201).send(json(order))

    },
  });

  fastify.post('/subscriptions/verify-payment', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Subscriptions'],
      summary: 'Verify payment',
      body: {
        type: 'object',
        required: ['planId','amount','razorpay_order_id', 'razorpay_payment_id', 'razorpay_signature'],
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
      const {planId, amount, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const body = razorpay_order_id + "|" + razorpay_payment_id;

      // Replace with your Razorpay credentials
      const razorpay = new Razorpay({
        key_id: 'rzp_test_Y2wy8t1wD1AFaA',
        key_secret: 'zSqRMpIa2ljBBpkieFYGmfLa',
      });

      const secret = razorpay.key_secret;

    try {
      const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret);
      if (isValidSignature) {
 
        user = await prisma.User.findUnique({
          where: {
            id: req.user.id,
          },
        });
      
        const plan = await prisma.Plan.findUnique({
          where: {
            id: planId,
          },
        });

        const purchase = await prisma.Purchases.create({
          data:{
            amount: amount,
            planId: planId,
            dop: new Date(),
            razorpayPaymentId: razorpay_payment_id,
            razorpayOrderId: razorpay_order_id,
            razorpaySignature: razorpay_signature,
            // paymentMethod     String 
            // paymentStatus     String
            // transactionId     String
            // metaData          String
          
          }        
        });
        const subscription = prisma.Subscriptions.create({
          data:{
            dop: new Date(),
            planId: planId,
            userId: req.user.id,
            purchaseId: purchase.id,
            startDate:   new Date(),
            endDate:     new Date(new Date().getTime() + (plan.duration * 24 * 60 * 60 * 1000)), // Calculate end date by adding plan duration in days
            tenantId:     user.tenantId,
          }});

 
        res.status(200).json({ status: 'ok' });
        console.log("Payment verification successful");
      } else {
        res.status(400).json({ status: 'verification_failed' });
        console.log("Payment verification failed");
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ status: 'error', message: 'Error verifying payment' });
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
      const subscriptions = await prisma.Subscriptions.findMany();
      return subscriptions;
    },
  });
}


export default fp(SubscriptionRoutes);