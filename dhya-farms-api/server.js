import dotenv from 'dotenv';
dotenv.config();

import Fastify from 'fastify';
import cors from '@fastify/cors';

console.log('⚙️ Starting Fastify setup...');

import swaggerPlugin from './plugins/swagger.js';
import jwtPlugin from './plugins/jwt.js';
import websocketPlugin from './plugins/websocket.js';

console.log('📦 Loading routes...');
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import farmRoutes from './routes/farm.js';
import pondRoutes from './routes/pond.js';
import deviceRoutes from './routes/device.js';
import sensorRoutes from './routes/sensor.js';
import supportRoutes from './routes/support.js';
import hubRoutes from './routes/hub.js';
import docsRoutes from './routes/docs.js';

const fastify = Fastify({
  logger: true,
  ajv: { customOptions: { strict: false } },
});

(async () => {
  try {
    console.log('🧩 Registering CORS...');
    await fastify.register(cors, {
      origin: ['http://localhost:5173', 'https://dhya-farms-front-end.vercel.app'],
      credentials: true,
    });

    console.log('🧩 Registering Swagger...');
    await fastify.register(swaggerPlugin);

    console.log('🧩 Registering WebSocket...');
    await fastify.register(websocketPlugin);

    console.log('🧩 Registering JWT...');
    await fastify.register(jwtPlugin);

    console.log('🛣️ Registering routes...');
    await fastify.register(authRoutes);
    await fastify.register(userRoutes);
    await fastify.register(farmRoutes);
    await fastify.register(pondRoutes);
    await fastify.register(deviceRoutes);
    await fastify.register(sensorRoutes);
    await fastify.register(supportRoutes);
    await fastify.register(hubRoutes);
    await fastify.register(docsRoutes);

    console.log('✅ All plugins and routes registered');

    fastify.get('/', async () => ({ message: '🌿 Dhya Farms API is live!' }));

    fastify.setNotFoundHandler((req, reply) => {
      reply.code(404).send({ error: 'Route not found' });
    });

    fastify.setErrorHandler((err, req, reply) => {
      fastify.log.error(err);
      reply.code(err.statusCode || 500).send({ error: err.message || 'Internal Server Error' });
    });
    const PORT = Number(process.env.PORT) || 3000;
    console.log(`🟡 Starting Fastify.listen() on port ${PORT}...`);
    
 
      await fastify.listen({ port: PORT, host: '0.0.0.0' });
      const addr = fastify.server.address();
      const actualPort = typeof addr === 'object' ? addr?.port : PORT;
      console.log(`✅ API running at http://localhost:${actualPort}`);
      console.log(`📚 Swagger docs at http://localhost:${actualPort}/docs`);
      fastify.log.info(fastify.printRoutes());
    } catch (err) {
      console.error('❌ Fastify.listen() failed:', err);
      process.exit(1);
    }
  })();