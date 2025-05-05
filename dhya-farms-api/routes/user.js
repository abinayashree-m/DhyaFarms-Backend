// routes/user.js
import fp from 'fastify-plugin';

async function userRoutes(fastify, options) {
  console.log('✅ userRoutes plugin loaded');

  // Public route: GET /users
  fastify.get('/users', {
    schema: {
      tags: ['User'],
      summary: 'List all users',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string' },
              tenantId: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      try {
        const users = await fastify.prisma.users.findMany({
          select: {
            id: true,
            name: true,
            email: true,
            tenantId: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        });
        return users;
      } catch (err) {
        fastify.log.error(err);
        return reply.code(500).send({ error: 'Failed to fetch users' });
      }
    },
  });

  // Protected route: GET /user (current user info)
  fastify.get('/user', {
    schema: {
      tags: ['User'],
      summary: 'Get current authenticated user',
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            tenantId: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          }
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    preValidation: async (req, reply) => {
      try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.code(401).send({ error: 'Missing or invalid Authorization header' });
        }

        const token = authHeader.split(' ')[1];
        const user = await fastify.jwt.verify(token);
        req.user = user;
      } catch (err) {
        return reply.code(401).send({ error: 'Unauthorized' });
      }
    },
    handler: async (req, reply) => {
      try {
        const userData = await fastify.prisma.users.findUnique({
          where: { id: req.user.id },
          select: {
            id: true,
            name: true,
            email: true,
            tenantId: true,
            createdAt: true,
          }
        });

        if (!userData) {
          return reply.code(404).send({ error: 'User not found' });
        }

        return userData;
      } catch (err) {
        fastify.log.error(err);
        return reply.code(500).send({ error: 'Failed to fetch user' });
      }
    }
  });
}

export default fp(userRoutes);
