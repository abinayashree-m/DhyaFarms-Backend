import fp from 'fastify-plugin';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUI from '@fastify/swagger-ui';

async function swaggerPlugin(fastify, opts) {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

  fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Dhya Farms API',
        description: 'Sensor data, support, and farm device management',
        version: '1.0.0',
      },
      servers: [{ url: baseUrl }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      security: [
        {
          bearerAuth: [],
        },
      ],
    },
  });

  fastify.register(fastifySwaggerUI, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
    },
    staticCSP: true,
  });

  fastify.ready(err => {
    if (err) throw err;
    fastify.swagger(); // ✅ ensures generation before docs route
  });
}

export default fp(swaggerPlugin);