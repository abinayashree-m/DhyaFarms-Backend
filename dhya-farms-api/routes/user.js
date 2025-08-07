// routes/user.js
import fp from 'fastify-plugin';
import bcrypt from 'bcrypt';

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

  fastify.put('/user/change-phone', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['User'],
      summary: 'Change user phone number using authenticated user ID',
      body: {
        type: 'object',
        required: ['newPhone'],
        properties: {
          newPhone: { type: 'string' }
        }
      },
      response: {
        200: {
          description: 'Phone number successfully changed',
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        },
        404: {
          description: 'User not found',
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          description: 'Internal server error',
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { newPhone } = req.body;
      const userId = req.user.id;
  
      try {
        const user = await fastify.prisma.users.findUnique({
          where: { id: userId }
        });
  
        if (!user) {
          return reply.status(404).send({ error: 'User not found' });
        }
  
        await fastify.prisma.users.update({
          where: { id: userId },
          data: { phone: newPhone }
        });
  
        return reply.send({ message: 'Successfully changed new phone number' });
      } catch (err) {
        req.log.error('🚨 Phone Change Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    }
  });
  
  

  fastify.put('/user/change-password', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['User'],
      summary: 'Change user password using user ID from JWT and old password',
      body: {
        type: 'object',
        required: ['oldPassword', 'newPassword'],
        properties: {
          oldPassword: { type: 'string' },
          newPassword: { type: 'string' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        },
        401: {
          description: 'Unauthorized - password mismatch',
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        404: {
          description: 'User not found',
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          description: 'Internal server error',
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { oldPassword, newPassword } = req.body;
      const userId = req.user.id;
  
      try {
        const user = await fastify.prisma.users.findUnique({
          where: { id: userId }
        });
  
        if (!user) {
          return reply.status(404).send({ error: 'User not found' });
        }
  
        const passwordMatch = await bcrypt.compare(oldPassword, user.password);
        if (!passwordMatch) {
          return reply.status(401).send({ error: 'Old password is incorrect' });
        }
  
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
  
        await fastify.prisma.users.update({
          where: { id: userId },
          data: { password: hashedNewPassword }
        });
  
        return reply.send({ message: 'Password changed successfully' });
      } catch (err) {
        req.log.error('Password Change Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    }
  });
      // Protect the route using JWT

  fastify.get('/user/settings', {
    preHandler: [fastify.authenticate],
    schema: {
      description: 'Get the current authenticated user\'s settings',
      tags: ['User'],
      summary: 'Get user settings',
      response: {
        200: {
          description: 'User settings successfully returned',
          type: 'object',
          properties: {
            name: { type: 'string', nullable: true },
            email: { type: 'string', format: 'email' },
            tenantId: { type: 'string' }
          }
        },
        404: {
          description: 'User not found',
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          description: 'Internal server error',
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
  const userId = request.user.id;
  // console.log('Decoded JWT user:', request.user); // Debug

  try {
    const user = await fastify.prisma.users.findUnique({  // 👈 Note `users` here
      where: { id: userId },
      select: {
        name: true,
        email: true,
        tenantId: true
      }
    });

    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    return user;

  } catch (err) {
    fastify.log.error('Settings API error:', err);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
});
 
fastify.patch('/user/settings', {
  preHandler: [fastify.authenticate],
  schema: {
    tags: ['User'],
    summary: 'Update user settings',
    body: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
        phone: { type: 'string' },
        password: { type: 'string' },
        preferLang: { type: 'string' },
        theme: { type: 'string', enum: ['DARK', 'LIGHT', 'AUTO'] },
        lat: { type: 'string' },
        long: { type: 'string' },
        location: { type: 'string' },
        tenantId: { type: 'string' },
        emailNotify: { type: 'boolean' } // 👈 New field
      }
    },
    response: {
      200: {
        description: 'User settings updated',
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string', nullable: true },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string', nullable: true },
          preferLang: { type: 'string', nullable: true },
          theme: { type: 'string', enum: ['DARK', 'LIGHT', 'AUTO'], nullable: true },
          latitude: { type: 'string', nullable: true },
          longitude: { type: 'string', nullable: true },
          location: { type: 'string', nullable: true },
          tenantId: { type: 'string' },
          emailNotify: { type: 'boolean' }
        }
      }
    }
  }
}, async (request, reply) => {
  const userId = request.user.id;
  const {
    name,
    email,
    phone,
    password,
    preferLang,
    theme,
    lat,
    long,
    location,
    tenantId,
    emailNotify
  } = request.body;

  try {

    const updatedUser = await fastify.prisma.users.update({
      where: { id: userId },
      data: {
        name,
        email,
        phone,
        preferLang,
        theme,
        emailNotify,
        latitude: lat,
        longitude: long,
        location,
        tenantId,
        updatedAt: new Date()
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        preferLang: true,
        theme: true,
        latitude: true,
        longitude: true,
        location: true,
        tenantId: true,
        emailNotify: true
      }
    });
    return reply.send(updatedUser);

  } catch (err) {
    fastify.log.error('Update settings error:', err);
    return reply.code(500).send({ error: 'Failed to update user settings', details: err.message });
  }
});

  fastify.put('/user/settings/:tenantId', {
    schema: {
      tags: ['User'],
      summary: 'Update user settings by tenantId',
      params: {
        type: 'object',
        properties: {
          tenantId: { type: 'string' }
        },
        required: ['tenantId']
      },
      body: {
        type: 'object',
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
      }
    },
    handler: async (req, reply) => {
      const { tenantId } = req.params;
      const { name, email, phone, password, language, lat, long, location } = req.body;
  
      try {
        const user = await fastify.prisma.users.findFirst({
          where: { tenantId }
        });
  
        if (!user) {
          return reply.status(404).send({ error: 'Tenant not found' });
        }
  
        const dataToUpdate = {
          ...(name && { name }),
          ...(email && { email }),
          ...(phone && { phone }),
          ...(language && { preferLang: language }),
          ...(lat && { latitude: lat }),
          ...(long && { longitude: long }),
          ...(location && { location })
        };
  
        if (password) {
          const hashedPassword = await bcrypt.hash(password, 10);
          dataToUpdate.password = hashedPassword;
        }
  
        const updatedUser = await fastify.prisma.users.update({
          where: { id: user.id },
          data: dataToUpdate
        });
  
        return reply.send({ message: 'User settings updated successfully', user: updatedUser });
  
      } catch (err) {
        console.error('🚨 Settings Update Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    }
  });

  fastify.put('/user/change-phonet', { 
    schema: {
      tags: ['User'],
      summary: 'Change user phone number using tenantId and old phone number',
      body: {
        type: 'object',
        required: ['tenantId', 'oldPhone', 'newPhone'],
        properties: {
          tenantId: { type: 'string' },
          oldPhone: { type: 'string' },
          newPhone: { type: 'string' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { tenantId, oldPhone, newPhone } = req.body;
  
      try {
        const user = await fastify.prisma.users.findFirst({
          where: {
            tenantId,
            phone: oldPhone
          }
        });
  
        if (!user) {
          return reply.status(404).send({
            error: 'User with provided tenantId and old phone number not found'
          });
        }
  
        await fastify.prisma.users.update({
          where: { id: user.id },
          data: { phone: newPhone }
        });
  
        return reply.send({ message: 'Successfully changed new phone number' });
      } catch (err) {
        console.error('🚨 Phone Change Error:', err);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    }
  });

  fastify.post('/user/create-manager', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['User'],
      summary: 'Create a new user with FARM-MANAGER role',
      body: {
        type: 'object',
        required: ['name', 'email', 'password', 'tenantId'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
          tenantId: { type: 'string' },
          phone: { type: 'string' }
        }
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            tenantId: { type: 'string' },
            role: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { name, email, password, tenantId, phone } = req.body;
      try {

      if (!req.user || req.user.role !== 'FARMER-ADMIN') {
        return reply.code(403).send({ message: 'Only FARMER-ADMIN can create User' });
      }


        // Check if user already exists
        const existingUser = await fastify.prisma.users.findFirst({
          where: {
            OR: [
              { email },
              { phone }
            ]
          }
        });
        if (existingUser) {
          return reply.code(400).send({ error: 'User with this email or phone already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = await fastify.prisma.users.create({
          data: {
            name,
            email,
            password: hashedPassword,
            tenantId,
            phone,
            status:'REGISTERED',
            createdAt: new Date(),
            updatedAt: new Date()
          }
        });

        // Assign FARM-MANAGER role in UserRoles table
        const userRole = await fastify.prisma.userRoles.create({
          data: {
            userId: newUser.id,
            role: 'FARM-MANAGER'
          }
        });

        return reply.code(201).send({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          tenantId: newUser.tenantId,
          role: userRole.role,
          createdAt: newUser.createdAt
        });
      } catch (err) {
        req.log.error('User creation error:', err);
        return reply.code(500).send({ error: 'Failed to create user' });
      }
    }
  });


  fastify.post('/user/add-manager', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['User'],
      summary: 'add user with FARM-MANAGER role',
      body: {
        type: 'object',
        required: ['userid', 'tenantId'],
        properties: {
          userId: { type: 'string' },
          tenantId: { type: 'string' }
        }
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            tenantId: { type: 'string' },
            role: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { userId, tenantId } = req.body;
      try {

      if (!req.user || req.user.role !== 'FARMER-ADMIN') {
        return reply.code(403).send({ message: 'Only FARMER-ADMIN can add User' });
      }


        // Check if user already exists
        const existingUser = await fastify.prisma.users.findFirst({
          where: {
            userId: userId,
          }
        });

        if (!existingUser) {
          return reply.code(400).send({ error: 'User with this ID not exists' });
        }

        // Update user tenantId
        await fastify.prisma.users.update({
          where: { id: existingUser.id },
          data: { tenantId }
        });



        // Assign FARM-MANAGER role in UserRoles table
        const userRole = await fastify.prisma.userRoles.create({
          data: {
            userId: existingUser.id,
            role: 'FARM-MANAGER'
          }
        });

        return reply.code(201).send({
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          tenantId: existingUser.tenantId,
          role: userRole.role,
          createdAt: existingUser.createdAt
        });
      } catch (err) {
        req.log.error('User creation error:', err);
        return reply.code(500).send({ error: 'Failed to create user' });
      }
    }
  });




  fastify.post('/user/assign-farm', {
    schema: {
      preHandler: [fastify.authenticate],
      tags: ['User'],
      summary: 'Assign a farm to a user',
      body: {
        type: 'object',
        required: ['userId', 'farmId'],
        properties: {
          userId: { type: 'string' },
          farmId: { type: 'string' }
        }
      },
      response: {
        201: {
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const { userId, farmId } = req.body;

      try {

      if (!req.user || req.user.role !== 'FARMER-ADMIN') {
        return reply.code(403).send({ message: 'Only FARMER-ADMIN can assign farms' });
      }


        // Check if association already exists
        const existing = await fastify.prisma.userFarmAssociation.findFirst({
          where: {
            userId,
            farmId
          }
        });

        if (existing) {
          return reply.code(400).send({ error: 'User is already assigned to this farm' });
        }

        // Create new association
        await fastify.prisma.userFarmAssociation.create({
          data: {
            userId,
            farmId
          }
        });

        return reply.code(201).send({ message: 'Farm assigned successfully' });

      } catch (err) {
        req.log.error('Farm assignment error:', err);
        return reply.code(500).send({ error: 'Failed to assign farm' });
      }
    }
  });

  
}

export default fp(userRoutes);
