// plugins/jwt.js
import fp from 'fastify-plugin';
import fastifyJwt from '@fastify/jwt';

async function jwtPlugin(fastify) {
  fastify.register(fastifyJwt, {
    secret: process.env.JWT_SECRET || 'supersecret123',
    sign: {
      expiresIn: '1d'
    }
  });


  fastify.decorate('generateToken', function(payload) {
    return this.jwt.sign(payload)
  })


  fastify.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.send(err);
    }
  });
}

export default fp(jwtPlugin);