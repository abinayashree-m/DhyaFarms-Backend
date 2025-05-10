// File: server.js

import dotenv from 'dotenv';
dotenv.config();

import Fastify from 'fastify';
import cors from '@fastify/cors';
import prismaPlugin from './plugins/prisma.js';



// ✅ Plugins
import swaggerPlugin from './plugins/swagger.js';
import jwtPlugin from './plugins/jwt.js';
import websocketPlugin from './plugins/websocket.js';

// ✅ Routes
import authRoutes from './routes/auth.js';
import sensorRoutes from './routes/sensor.js';
import supportRoutes from './routes/support.js';
import farmRoutes from './routes/farm.js';
import pondRoutes from './routes/pond.js';
import deviceRoutes from './routes/device.js';
import userRoutes from './routes/user.js';
import hubRoutes from './routes/hub.js';
import weatherTrends from './routes/trends.js'; 
import notificationRoutes from './routes/notification.js';
import healthRoutes from './routes/health.js';


// ✅ Fastify Instance
const fastify = Fastify({
  logger: true,
  ajv: { customOptions: { strict: false } },
});

(async () => {
  try {
    // ✅ CORS
    await fastify.register(cors, {
      origin: [
        'http://localhost:5173',
        'https://dhya.in',
        'https://dhya.co.in',
        'https://www.dhya.in',
        'https://www.dhya.co.in',
        'https://dhya-farms-front-end.vercel.app',
        'http://192.168.0.102',
        'https://dhyafarms-backend.onrender.com'
      ],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    });

    // ✅ Plugins
    await fastify.register(swaggerPlugin);
    await fastify.register(jwtPlugin);
    await fastify.register(websocketPlugin);
    await fastify.register(prismaPlugin);

    // ✅ Routes
    await fastify.register(authRoutes);
    await fastify.register(sensorRoutes);
    await fastify.register(supportRoutes);
    await fastify.register(farmRoutes);
    await fastify.register(pondRoutes);
    await fastify.register(deviceRoutes);
    await fastify.register(userRoutes);
    await fastify.register(hubRoutes);
    await fastify.register(weatherTrends); 
    await fastify.register(notificationRoutes);
    await fastify.register(healthRoutes);

    // ✅ Health route
    fastify.get('/', async () => {
      return { message: '🌿 Dhya Farms API is live!' };
    });

    // ✅ 404 Handler
    fastify.setNotFoundHandler((req, reply) => {
      reply.code(404).send({ error: 'Route not found' });
    });

    // ✅ Error Handler
    fastify.setErrorHandler((err, req, reply) => {
      fastify.log.error(err);
      reply.code(err.statusCode || 500).send({
        error: err.message || 'Internal Server Error',
      });
    });

    const gracefulShutdown = async () => {
      console.log('Shutting down gracefully...')
      
      try {
        // Close the server, stop accepting new connections
        await fastify.close()
        console.log('Server closed successfully')
        process.exit(0)
      } catch (err) {
        console.error('Error during shutdown:', err)
        process.exit(1)
      }
    }

        // Listen for termination signals
    process.on('SIGTERM', gracefulShutdown)
    process.on('SIGINT', gracefulShutdown)

    // ✅ Start server
    const PORT = Number(process.env.PORT) || 3000;
    await fastify.listen({ port: PORT, host: '0.0.0.0' });

    const addr = fastify.server.address();
    const actualPort = typeof addr === 'object' ? addr.port : PORT;

    console.log(`🚀 API running at http://localhost:${actualPort}`);
    console.log(`📚 Swagger docs at http://localhost:${actualPort}/docs`);
    fastify.log.info(fastify.printRoutes());
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
})();
