
import fp from 'fastify-plugin';

async function healthRoutes(fastify, options) {
  // Health check route
  fastify.get('/health', {
    schema: {
      tags: ['health'],
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  }, async (request, reply) => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString()
    };
  });

  fastify.get('/health/keepalive',{
      schema: {
      tags: ['health'],
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },            
          }
        }
      }
    }
  } , async () => {
  await new Promise(resolve => setTimeout(resolve, 100)); // simulate work
  return { status: 'alive' };
});
}


export default fp(healthRoutes);
