// routes/auth.js
import fp from 'fastify-plugin';
import bcrypt from 'bcrypt';
import prisma from '../prisma.js';
import { v4 as uuidv4 } from 'uuid';


async function authRoutes(fastify, options) {

  

  // 🔐 Register route
  fastify.post('/auth/register', {
    schema: {
      tags: ['Auth'],
      summary: 'Register a new user (Farmer onboarding)',
      body: {
        type: 'object',
        required: ['name','email', 'phone', 'password', 'language','lat', 'long', 'location'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string', patten: '[0-9]{10}' },
          password: { type: 'string', minLength: 6 },
          language: { type: 'string' },
          lat: { type: 'string' },
          long: { type: 'string' },
          location: { type: 'string' },
        },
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
                tenantId: { type: 'string' },
              },
            },
          },
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },

    handler: async (req, reply) => {
      const { name,email, phone, password, language,lat, long } = req.body;

      try {
        // 1️⃣ Check if user already exists
        const existingUser = await prisma.Users.findFirst({ where: {
          OR:[
            { email: email },
            { phone: phone }
          ]
        } });
        if (existingUser) {
          return reply.status(400).send({ error: 'User already exists' });
        }


        // 2️⃣ Create user (initially without tenantId)
        const hashedPassword = await bcrypt.hash(password, 10);
        const tenantId = `tenant_${uuidv4().split('-')[0]}`;
        const user = await prisma.Users.create({
          data: {
            name: name,      
            email: email,     
            phone: phone,    
            password: hashedPassword,
            preferLang: language,
            latitude: lat,
            longitude: long,  
            tenantId: tenantId  
            // lastLogin 
            // isActive  
            // isAdmin   
            // apiKey    
            // status    
          },
        });

        // 3️⃣ Create farm with user as owner
  
        // const farm = await prisma.farm.create({
        //   data: {
        //     id: `farm_${uuidv4().split('-')[0]}`,
        //     name: farmName,
        //     location: '',
        //     ownerId: user.id,
        //   },
        // });

        // // 4️⃣ Update user with tenantId
        // const updatedUser = await prisma.user.update({
        //   where: { id: user.id },
        //   data: { tenantId: farm.id },
        // });

        // 5️⃣ Generate JWT token
        // token = this.generateToken({
        //   id: updatedUser.id,
        //   email: updatedUser.email,
        //   tenantId: updatedUser.tenantId,
        // })

        const token = fastify.jwt.sign({
          id: user.id,
          email: user.email,
          tenantId: user.tenantId,
        });

        return reply.status(201).send({
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            tenantId: user.tenantId,
          },
        });
      } catch (err) {
        console.error('🚨 Registration Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    },
  });

  // 🔐 Login route
  fastify.post('/auth/login', {
    schema: {
      tags: ['Auth'],
      summary: 'Login and get JWT token',
      body: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
        },
        example: {
          username: 'admin@dhya.in/2342342342',
          password: 'admin@123',
        },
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
                tenantId: { type: 'string' },
              },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },

    handler: async (req, reply) => {
      const { username, password } = req.body;

      try {
        const user =  await prisma.Users.findFirst({ where: {
          OR:[
            { email: username },
            { phone: username }
          ]
        } });

        if (!user) {
          return reply.code(401).send({ error: 'Invalid credentials' });
        }

        const isValid = await bcrypt.compare(password, user.password);
        
        if (!isValid) {
          return reply.code(401).send({ error: 'Invalid credentials' });
        }

        const token = fastify.jwt.sign({
          id: user.id,
          email: user.email,
          tenantId: user.tenantId,
        });

        return reply.send({
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            tenantId: user.tenantId,
          },
        });
      } catch (err) {
        console.error('🚨 Login Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    },
  });
}

export default fp(authRoutes);