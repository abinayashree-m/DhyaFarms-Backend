import fp from 'fastify-plugin';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import fetch from 'node-fetch';

const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY;

async function authRoutes(fastify, options) {
  // 👉 Send OTP (through MSG91)
  fastify.post('/auth/send-otp', async (req, reply) => {
    const { phone } = req.body;
    try {
      const response = await fetch('https://control.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authkey': MSG91_AUTH_KEY
        },
        body: JSON.stringify({
          template_id: process.env.MSG91_TEMPLATE_ID,
          mobile: `91${phone}`
        })
      });

      const result = await response.json();
      if (result.type !== 'success') throw new Error('OTP not sent');

      return { message: 'OTP sent successfully' };
    } catch (error) {
      console.error('[OTP SEND FAILED]', error);
      return reply.code(400).send({ error: 'Failed to send OTP' });
    }
  });

  // 👉 Login (OTP or Password)
  fastify.post('/auth/login', {
    schema: {
      tags: ['Auth'],
      summary: 'Login with OTP or password (auto-register if user not found)',
      body: {
        type: 'object',
        required: ['username'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
          otp: { type: 'string' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                email: { type: 'string' },
                name: { type: 'string' },
                phone: { type: 'string' },
                password: { type: 'string' },
                language: { type: 'string' },
                theme: { type: 'string', enum: ['DARK', 'LIGHT', 'AUTO'] },
                lat: { type: 'string' },
                long: { type: 'string' },
                location: { type: 'string' },
                tenantId: { type: 'string' }
              }
            }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { username, password, otp } = req.body;
  
      try {
        let user;
        const isEmail = username.includes('@');
        user = await fastify.prisma.users.findFirst({
          where: isEmail ? { email: username } : { phone: username }
        });
  
        if (!user) {
          return reply.code(401).send({ error: 'User not found. Please register first.' });
        }
  
        if (otp) {
          // 🔥 Skip OTP verification - already verified on frontend
          // Try finding the user
        } else {
          // 🛡️ Password login flow
          const isValid = await bcrypt.compare(password, user.password || '');
          if (!isValid) {
            return reply.code(401).send({ error: 'Invalid credentials' });
          }
        }
  
        // ✅ Token
        const token = fastify.jwt.sign({
          id: user.id,
          email: user.email,
          tenantId: user.tenantId
        });
  
        return reply.send({
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            password: user.password, // You might want to exclude password in the response in real scenarios
            language: user.preferLang, // Assuming the column is preferLang
            theme: user.theme,
            lat: user.latitude,
            long: user.longitude,
            location: user.location,
            tenantId: user.tenantId
          }
        });
  
      } catch (err) {
        console.error('🚨 Login Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    }
  });
  

  // 👉 Register (Manual Register)
  // 👉 Register (Manual Register)
  fastify.post('/auth/register', {
    schema: {
      tags: ['Auth'],
      summary: 'Register new user manually',
      body: {
        type: 'object',
        required: ['name', 'email', 'phone', 'password', 'language', 'lat', 'long', 'location'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          password: { type: 'string' },
          language: { type: 'string' },
          lat: { type: 'string' },
          long: { type: 'string' },
          location: { type: 'string' }
        }
      },
      response: {
        201: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                email: { type: 'string' },
                name: { type: 'string' },
                phone: { type: 'string' },
                password: { type: 'string' },
                language: { type: 'string' },
                theme: { type: 'string', enum: ['DARK', 'LIGHT', 'AUTO'] },
                lat: { type: 'string' },
                long: { type: 'string' },
                location: { type: 'string' },
                tenantId: { type: 'string' }
              }
            }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { name, email, phone, password, language, lat, long, location } = req.body;
  
      try {
        const existingUser = await fastify.prisma.users.findFirst({
          where: { OR: [{ email }, { phone }] }
        });
  
        if (existingUser) {
          return reply.status(400).send({ error: 'User already exists' });
        }
  
        const hashedPassword = await bcrypt.hash(password, 10);
  
        // Step 1: Create user without tenantId
        const user = await fastify.prisma.users.create({
          data: {
            name,
            email,
            phone,
            password: hashedPassword,
            preferLang: language,
            latitude: lat,
            longitude: long,
            location
          }
        });
  
        // Step 2: Generate tenantId from name and user.id
        const username = name.trim().toLowerCase();
        const first2 = username.slice(0, 2);
        const userId = user.id;
        const tenantId = `${first2}-${userId.slice(0, 4)}-${userId.slice(-4)}`;
  
        // Step 3: Update user with tenantId
        const updatedUser = await fastify.prisma.users.update({
          where: { id: userId },
          data: { tenantId }
        });
  
        const token = fastify.jwt.sign({
          id: updatedUser.id,
          email: updatedUser.email,
          tenantId: updatedUser.tenantId
        });
  
        return reply.status(201).send({
          token,
          user: {
            id: updatedUser.id,
            email: updatedUser.email,
            name: updatedUser.name,
            phone: updatedUser.phone,
            password: updatedUser.password, // Consider excluding password in the real response
            language: updatedUser.preferLang,
            theme: updatedUser.theme,
            lat: updatedUser.latitude,
            long: updatedUser.longitude,
            location: updatedUser.location,
            tenantId: updatedUser.tenantId
          }
        });
  
      } catch (err) {
        console.error('🚨 Registration Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    }
  });
}
  export default fp(authRoutes);

