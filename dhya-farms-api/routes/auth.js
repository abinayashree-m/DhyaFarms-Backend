// routes/auth.js
import fp from 'fastify-plugin';
import bcrypt from 'bcrypt';
import prisma from '../prisma.js';
import { v4 as uuidv4 } from 'uuid';

import TextLocalSms from '../plugins/textlocalsms.js';


async function authRoutes(fastify, options) {  

  // 📱 Send OTP route
  fastify.post('/auth/send-otp', {
    schema: {
      tags: ['Auth'],
      summary: 'Send OTP to phone number',
      body: {
        type: 'object',
        required: ['phone'],
        properties: {
          phone: { type: 'string', pattern: '[0-9]{10}' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            otpId: { type: 'string' }
          }
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    handler: async (request, reply) => {
      const { phone } = request.body;

      try {
        // Generate 6 digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000);
       
        // Store OTP with 5 min expiry
        await prisma.Otp.create({
          data: {
            phone,
            code: otp.toString(),
            expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
          }
        });

        // Send OTP via SMS
        const sms = new TextLocalSms();
        const message = `Your OTP for Dhya Farms is ${otp}. Valid for 5 minutes.`;
        await sms.sendSMS([phone], message);

        return {
          message: 'OTP sent successfully'
        };

      } catch (error) {
        console.error('Error sending OTP:', error);
        return reply.code(400).send({ error: 'Failed to send OTP' });
      }
    }
  });
/*
  // ✅ Verify OTP route
  fastify.post('/auth/verify-otp', {
    schema: {
      tags: ['Auth'],
      summary: 'Verify OTP',
      body: {
        type: 'object',
        required: ['otpId', 'code'],
        properties: {
          otpId: { type: 'string' },
          code: { type: 'string', pattern: '[0-9]{6}' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            verified: { type: 'boolean' }
          }
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    handler: async (request, reply) => {
      const { otpId, code } = request.body;

      try {
        const otp = await prisma.otp.findUnique({
          where: { id: otpId }
        });

        if (!otp) {
          return reply.code(400).send({ error: 'Invalid OTP ID' });
        }

        if (otp.expiresAt < new Date()) {
          return reply.code(400).send({ error: 'OTP has expired' });
        }

        if (otp.code !== code) {
          return reply.code(400).send({ error: 'Invalid OTP' });
        }

        // Delete used OTP
        await prisma.otp.delete({
          where: { id: otpId }
        });

        return { verified: true };

      } catch (error) {
        console.error('Error verifying OTP:', error);
        return reply.code(400).send({ error: 'Failed to verify OTP' });
      }
    }
  });

*/  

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
        required: ['username'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
          otp: { type: 'string' },
        },
        example: {
          username: 'admin@dhya.in/2342342342',
          password: 'admin@123',
          otp: '123123',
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
      const { username, password, otp } = req.body;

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

        if (otp){
           const otprec = await prisma.Otp.findFirst({ where:{
              AND:[
                {code: otp},
                {phone: username}
              ]
           }})
           
           if (!otprec) {
            return reply.code(400).send({ error: 'Invalid credentials' });
          }

          if (otprec.expiresAt < new Date()) {
            return reply.code(400).send({ error: 'OTP has expired' });
          }
  
           // Delete used OTP
          await prisma.otp.delete({
            where: { id: otpId }
          });

        }
        else {

          const isValid = await bcrypt.compare(password, user.password);
          
          if (!isValid) {
            return reply.code(401).send({ error: 'Invalid credentials' });
          }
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