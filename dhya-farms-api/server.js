// ✅ Use import instead of require
import dotenv from 'dotenv';
dotenv.config();

import Fastify from 'fastify';
import cors from '@fastify/cors';
import swaggerPlugin from './plugins/swagger.js';
import jwtPlugin from './plugins/jwt.js';
import sensorRoutes from './routes/sensor.js';
import supportRoutes from './routes/support.js';
import authRoutes from './routes/auth.js';
import farmRoutes from './routes/farm.js';
import pondRoutes from './routes/pond.js';
import deviceRoutes from './routes/device.js';
import prisma from './prisma.js'; // ✅ Also update this if using ES module exports
import userRoutes from './routes/user.js';


// ✅ Create Fastify instance
const fastify = Fastify({
  logger: true,
  ajv: {
    customOptions: {
      strict: false,
    },
  },
});

// ✅ Enable CORS for frontend origin
await fastify.register(cors, {
  origin: ['http://localhost:5173', 'https://dhya-farms-front-end.vercel.app'],  credentials: true,
});

// ✅ Register plugins
fastify.register(swaggerPlugin);
fastify.register(jwtPlugin);

// ✅ Register routes
fastify.register(authRoutes);
fastify.register(sensorRoutes);
fastify.register(supportRoutes);
fastify.register(farmRoutes);
fastify.register(pondRoutes);
fastify.register(deviceRoutes);
fastify.register(userRoutes); // Add this after authRoutes, etc.
// ✅ Health check endpoint
fastify.get('/', async () => {
  return { message: '🌿 Dhya Farms API is live!' };
});
// ✅ Start server
const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' });    
    console.log('🚀 API running at http://localhost:3000');
    console.log('📚 Swagger docs at http://localhost:3000/docs');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();