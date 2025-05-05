import fp from 'fastify-plugin';
import prisma from '../prisma.js';
import Razorpay from 'razorpay';
import validateWebhookSignature from 'razorpay/dist/utils/razorpay-utils.js';

async function SubscriptionRoutes(fastify, options) {
  // Initialize Razorpay with your credentials
 const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});


  fastify.post('/subscriptions/create-plan', {
  preHandler: [fastify.authenticate], // 🔐 JWT auth
  schema: {
    tags: ['Subscriptions'], 
    summary: 'Create a new plan',
    body: {
      type: 'object',
      required: ['name', 'subscriptionType', 'amount', 'interval', 'period'],
      properties: {
        name: { type: 'string' },
        subscriptionType: { type: 'string' },
        amount: { type: 'number' },
        totalCount: { type: 'number' },
        maxFarms: { type: 'number' },
        maxDevices: { type: 'number' },
        trialPeriod: { type: 'number' },
        interval: { type: 'number' },
        period: { type: 'string' },
        duration: { type: 'number' },
        currency: { type: 'string' }
      }
    },
    response: {
      201: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              name: { type: 'string' },
              subscriptionType: { type: 'string' },
              razorpayPlanId: { type: 'string' },
              razorpayResponse: { type: 'string' },
              amount: { type: 'number' },
              maxFarms: { type: 'number' },
              maxDevices: { type: 'number' },
              trialPeriod: { type: 'number' },
              duration: { type: 'number' },
              currency: { type: 'string' }
            }
          }
        }
      }
    }
  },
  handler: async (req, reply) => {
    try {
      const { 
        name, 
        subscriptionType, 
        amount, 
        totalCount,
        maxFarms, 
        maxDevices, 
        trialPeriod,
        interval,
        period,
        duration = 30,
        currency = 'INR'
      } = req.body;

      // Validate required fields
      if (!name || !subscriptionType || !amount || !interval || !period) {
        return reply.status(400).send({ 
          success: false, 
          message: 'Missing required fields' 
        });
      }

      // Convert amount to paise (Razorpay requires amount in smallest currency unit)
      const amountInPaise = Math.round(amount * 100);

      // Create plan in Razorpay
      const razorpayPlan = await razorpay.plans.create({
        period: period,
        interval: interval,
        item: {
          name: name,
          amount: amountInPaise,
          currency: currency
        },
        notes: {
          subscriptionType: subscriptionType,
          maxFarms: maxFarms,
          maxDevices: maxDevices,
          trialPeriod: trialPeriod,
          duration: duration
        }
      });

      // Save plan to database
      const plan = await prisma.plan.create({
        data: {
          name,
          subscriptionType,
          amount,
          totalCount,
          maxFarms,
          maxDevices,
          trialPeriod,
          duration,
          currency,
          razorpayPlanId: razorpayPlan.id,
          razorpayResponse: JSON.stringify(razorpayPlan)
        }
      });

      return reply.status(201).send({
        success: true,
        data: plan
      });
      
    } catch (error) {
      console.error('Error creating plan:', error);
      
      // Handle specific Razorpay errors
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.error.description || 'Razorpay API error'
        });
      }

      return reply.status(500).send({
        success: false,
        message: 'Server Error',
        error: error.message
      });
    }
  }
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

  fastify.post('/subscriptions/create-subscription', {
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
      try {
        // Validate user exists
        const userId = req.user.id;
        if (!userId) {
          return reply.code(400).send({ error: 'User ID is required' });
        }

        const user = await prisma.users.findUnique({
          where: { id: req.user.id }
        });

        if (!user) {
          return reply.code(404).send({ error: 'User not found' });
        }

        // Validate plan exists
        const { planId } = req.body;
        if (!planId) {
          return reply.code(400).send({ error: 'Plan ID is required' });
        }

        const plan = await prisma.Plan.findUnique({
          where: {
            id: planId,
          },
        });

        if (!plan) {
          return reply.code(404).send({ error: 'Plan not found' });
        }

        // Validate required user fields
        if (!user.name || !user.email || !user.phone) {
          return reply.code(400).send({ error: 'User name, email and phone are required' });
        }

        // Create Razorpay customer
        // let customerId;
        // try {
        //   const customer = await razorpay.customers.create({
        //     name: user.name,
        //     email: user.email, 
        //     contact: user.phone,
        //     notes: {
        //       userId: user.id,
        //       tenantId: user.tenantId
        //     }
        //   });
        //   customerId = customer.id;
        // } catch (error) {
        //   fastify.log.error('Error creating Razorpay customer:', error);
        //   return reply.code(500).send({
        //     success: false,
        //     message: 'Error creating Razorpay customer',
        //     error: error.message
        //   });
        // }

        // Validate subscription options
        const subscriptionOptions = {
          plan_id: plan.razorpayPlanId,
          // customer_id: customerId,
          total_count: plan.totalCount,
          quantity: 1,
          customer_notify:1,
          notes: {
            userId,
            tenantId: user.tenantId,
            planId,
            userName: user.name,
            userEmail: user.email,
            userPhone: user.phone,
            trialPeriod: plan.trialPeriod
          }
        };

        // Create Razorpay subscription
        const razorpaySubscription = await razorpay.subscriptions.create(subscriptionOptions);

        // Calculate dates
        const currentDate = new Date();
        let startDate = currentDate;
        let endDate = null;
        
        if (razorpaySubscription.start_at) {
          startDate = new Date(razorpaySubscription.start_at * 1000);
        }
        
        if (razorpaySubscription.total_count && razorpaySubscription.current_start) {
          const monthsToAdd = razorpaySubscription.total_count;
          endDate = new Date(startDate);
          endDate.setMonth(endDate.getMonth() + monthsToAdd);
        }

        // Create subscription in database
        const subscription = await prisma.subscription.create({
          data: {
            userId,
            planId,
            tenantId: user.tenantId,
            amount: plan.amount,
            startDate,
            endDate,
            subscriptionId: razorpaySubscription.id,
            // razorpayCustomerId: customerId,
            razorSubscriptionResponse: JSON.stringify(razorpaySubscription),
            razorpaySubscriptionId: razorpaySubscription.id,
            status: razorpaySubscription.status,
            trialPeriod: plan.trialPeriod,
          }
        });
        
        return reply.status(201).send({
          success: true,
          data: subscription
        });

      } catch (error) {
        console.log(error);
        fastify.log.error('Error creating subscription:', error);
        return reply.code(500).send({
          success: false,
          message: 'Error creating subscription',
          error: error.message
        });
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
        required: ['subscriptionId', 'razorpay_subscription_id', 'razorpay_payment_id', 'razorpay_signature'],
        properties: {
          subscriptionId: { type: 'number' }, // Fixed type
          razorpay_subscription_id: { type: 'string' },
          razorpay_payment_id: { type: 'string' },
          razorpay_signature: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'number' },
                status: { type: 'string' },
                razorpayPaymentId: { type: 'string' },
                razorpaySignature: { type: 'string' },
                paymentDate: { type: 'string' },
                razorpayresponse: { type: 'string' }
              }
            }
          }
        },
        400: {
          type: 'object',
          properties: {
            status: { type: 'string' }
          }
        },
        404: {
          type: 'object', 
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            message: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { subscriptionId, razorpay_subscription_id, razorpay_payment_id, razorpay_signature } = req.body;
      
      if (!subscriptionId || !razorpay_subscription_id || !razorpay_payment_id || !razorpay_signature) {
        return reply.code(400).send({ status: 'error', message: 'Missing required fields' });
      }

      const body = razorpay_subscription_id + "|" + razorpay_payment_id;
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
        
          const subscription = await prisma.subscription.findUnique({
            where: { id: subscriptionId }
          });

          if (!subscription) {
            return reply.code(404).send({
              success: false,
              message: 'Subscription not found'
            });
          }

          const payment = await razorpay.payments.fetch(razorpay_payment_id);
      
          const updatedSubscription = await prisma.subscription.update({
            where: { id: subscriptionId },
            data: {
              razorpayPaymentId: razorpay_payment_id,
              razorpaySignature: razorpay_signature,
              paymentDate: new Date(),
              status: payment.status === 'captured' ? 'active' : 'inactive',
              razorpayresponse: JSON.stringify(payment)
            }
          });

          return reply.send({
            success: true,
            data: updatedSubscription
          });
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