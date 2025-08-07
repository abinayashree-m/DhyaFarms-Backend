// routes/farm.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function farmRoutes(fastify, options) {

  fastify.get('/farms/watersrcs', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Farms'],
      summary: 'Get all water sources',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              srcType: { type: 'string' },
            },
          },
        },
      },
    },
      handler: async (req, reply) => {
        const watersrcs = await prisma.WaterSources.findMany();
        return watersrcs;
      },
    });
    
  fastify.get('/farms/:farmId/overview', {
    schema: {
      tags: ['Farms'],
      summary: 'Get overview of a specific farm',
      params: {
        type: 'object',
        required: ['farmId'],
        properties: {
          farmId: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            pond: {
              type: 'object',
              properties: {
                do_mg_l: { type: 'number' },
                temp_c: { type: 'number' },
                total: { type: 'number' },
                devices: { type: 'number' },
                updatedAt: { type: 'string' },
              },
            },
            fish: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  species: { type: 'string' },
                  avgWeight: { type: 'number' },
                  growthRate: { type: 'number' },
                  totalStock: { type: 'number' },
                  fcr: { type: 'number' },
                  feedToday: { type: 'number' },
                  daysInCycle: { type: 'number' },
                  lastFeed: { type: 'string' },
                },
              },
            },
          },
        },
        404: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
        500: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { farmId } = request.params;
      let latestUpdatedAt = null; 

      try {
        const ponds = await prisma.Ponds.findMany({
          where: { farmId },
          include: {
            devices: true,
          },
        });

        if (!ponds || ponds.length === 0) {
          return reply.code(404).send({ message: 'No ponds found for this farm' });
        }

        // Variables for calculating averages and counts
        let doSum = 0, doCount = 0;
        let tempSum = 0, tempCount = 0;
        let totalDevices = 0;
        const fish = [];

        for (const pond of ponds) {
          if (typeof pond.do_mg_l === 'number') {
            doSum += pond.do_mg_l;
            doCount++;
          }

          if (typeof pond.temp_c === 'number') {
            tempSum += pond.temp_c;
            tempCount++;
          }

          if (!latestUpdatedAt || new Date(pond.updatedAt) > new Date(latestUpdatedAt)) {
            latestUpdatedAt = pond.updatedAt;
            
          }

          const pondDeviceCount = pond.devices?.length || 0;
          totalDevices += pondDeviceCount;

          const today = new Date();
          const lastFeed = pond.lastFeed ? new Date(pond.lastFeed) : today;
          const numOfDays = Math.floor((today - lastFeed) / (1000 * 60 * 60 * 24));
          
          const growthRate = (numOfDays > 0) ? pond.avgWeight / numOfDays : pond.growthRate;

          fish.push({
            species: pond.species,
            avgWeight: pond.avgWeight,
            growthRate: growthRate,
            totalStock: pond.totalStock,
            fcr: pond.fcr,
            feedToday: pond.feedToday,
            daysInCycle: pond.daysInCycle,
            lastFeed: pond.lastFeed,
            
          });
        }

        const avgDO = doCount ? doSum / doCount : 0;
        const avgTemp = tempCount ? tempSum / tempCount : 0;
      

        const response = {
          pond: {
            do_mg_l: parseFloat(avgDO.toFixed(2)),
            temp_c: parseFloat(avgTemp.toFixed(2)),
            total: ponds.length,
            devices: totalDevices,
            updatedAt: latestUpdatedAt || null, 
          },
          fish: fish,
        };
        

        return reply.send(response);
      } catch (error) {
        console.error('Error fetching farm overview:', error);
        return reply.code(500).send({ message: 'Internal Server Error' });
      }
    },
  });

  
  fastify.get('/farms/types', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Farms'],
      summary: 'Get all farms Typs',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' }, 
              farmType: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const farmTypes = await prisma.FarmTypes.findMany();
      return farmTypes;
    },
  });


  fastify.get('/farms/sizes', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Farms'],
      summary: 'Get all farms sizes',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              sizeType: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const farmTypes = await prisma.FarmSizes.findMany();
      return farmTypes;
    },
  });


  // 🧪 Get all farms for current user
  fastify.get('/farms', {
    preHandler: [fastify.authenticate], // 🔐 JWT auth
    schema: {
      tags: ['Farms'],
      summary: 'Get all farms owned by the current user',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              location: { type: 'string' },
              ownerId: { type: 'string' },
              farmType: { type: 'string' },
              farmSize: { type: 'string' },
              waterSrc: { type: 'string' },
              notes: { type: 'string' },
              createdAt: { type: 'string' },
            },
          },
        },
      },
    },
    handler: async (req, reply) => {
      let farms = await prisma.Farms.findMany({
        where: { ownerId: req.user.id },
        orderBy: { createdAt: 'asc' },
      });


      if (!farms || farms.length === 0) {
        const associations = await prisma.UserFarmAssociation.findMany({
          where: { userId: req.user.id },
          select: { farmId: true }
        });
        if (!associations || associations.length === 0) {
          return [];
        }
        const farmIds = associations.map(a => a.farmId);
        farms = await prisma.Farms.findMany({
          where: { id: { in: farmIds } },
          orderBy: { createdAt: 'asc' }
        });
        if (!farms || farms.length === 0) {
          return [];
        }
      }


      return farms;
    },
  });

  // Get average sensor data for last 30 minutes
  fastify.get('/farms/:farmId/sensor-avg', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Farms'],
      summary: 'Get average sensor data for last 30 minutes',
      params: {
        type: 'object',
        required: ['farmId'],
        properties: {
          farmId: { type: 'string' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            do_mg_l: { type: 'number' },
            temp_c: { type: 'number' },
            ph: { type: 'number' },
            timestamp: { type: 'string' }
          }
        }
      }
    },
    handler: async (req, reply) => {
      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
      
      // Get AQIS logs
      const aqisLogs = await prisma.AQISLogs.findMany({
        where: {
          farmId: req.params.farmId,
          timestamp: {
            gte: thirtyMinutesAgo
          }
        },
        select: {
          do_mg_l: true,
          temp_c: true,
          ph: true
        }
      });

      // Get manual logs 
      const manualLogs = await prisma.ManualLogs.findMany({
        where: {
          farmId: req.params.farmId,
          createdAt: {
            gte: thirtyMinutesAgo
          }
        },
        select: {
          do_mg_l: true,
          temp_c: true,
          ph: true
        }
      });

      // Combine logs
      const allLogs = [...AQISLogss, ...manualLogs];

      if (allLogs.length === 0) {
        return {
          do_mg_l: 0,
          temp_c: 0,
          ph: 0,
          timestamp: new Date().toISOString()
        };
      }

      // Calculate averages
      const avgData = {
        do_mg_l: allLogs.reduce((sum, log) => sum + log.do_mg_l, 0) / allLogs.length,
        temp_c: allLogs.reduce((sum, log) => sum + log.temp_c, 0) / allLogs.length,
        ph: allLogs.reduce((sum, log) => sum + log.ph, 0) / allLogs.length,
        timestamp: new Date().toISOString()
      };

      return avgData;
    }
  });

  // 🆕 Create new farm
  fastify.post('/farms', {
    preHandler: [fastify.authenticate],
    schema: {
      tags: ['Farms'],
      summary: 'Create a new farm for the current user',
      body: {
        type: 'object',
        required: ['name', 'size', 'type', 'watersrc'],
        properties: {
          name: { type: 'string' },
          size: { type: 'string' },
          type: { type: 'string' },
          watersrc: { type: 'string' },
          latitude: { type: 'string' },
          longitude: { type: 'string' },
          location: { type: 'string' },
          notes: { type: 'string' },
          device: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            location: { type: 'string' },
            ownerId: { type: 'string' },
            createdAt: { type: 'string' },
          },
        },
      },
    },
    handler: async (req, reply) => {
      const { name, size, type, watersrc, latitude, longitude, location, notes, device } = req.body;

      // Check if user has FARMER-ADMIN role
      if (!req.user || req.user.role !== 'FARMER-ADMIN') {
        return reply.code(403).send({ message: 'Only FARMER-ADMIN can create farms' });
      }

      const farm = await prisma.Farms.create({
        data: {
          // id: `farm_${uuidv4().split('-')[0]}`,
          name: name,       
          latitude: latitude,  
          longitude: longitude,
          location: location, 
          farmSize: size, 
          farmType: type,
          waterSrc: watersrc,
          notes: notes,     
          ownerId: req.user.id, // 🔐 extracted from JWT
        },
      });

      return farm;
    },
  });
}



export default fp(farmRoutes);


