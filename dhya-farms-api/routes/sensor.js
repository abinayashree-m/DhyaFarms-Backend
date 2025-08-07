// routes/sensor.js
import fp from 'fastify-plugin';
import prisma from '../prisma.js'; // 👈 make sure this is using .js extension if your prisma file is CommonJS

async function sensorRoutes(fastify, options) {

  
  fastify.post('/sensor-data/weather', {
    schema: {
      tags: ['Sensor'],
      summary: 'Store Weather data every 30 mins',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['farmId', 'station'],
        properties: {
          farmId: { type: 'string' },
          station: {
            type: 'object',
            properties:{
              deviceId: {type: 'string'},
              air_temp_c: {type: 'number'},
              wind_speed_mps: {type: 'number'},
              wind_direction_deg: {type: 'number'},
              solar_rotation_deg: {type: 'number'},
              uvi_index: {type: 'number'},
              light_intensity_lux: {type: 'number'},
              baro_pressure_hpa: {type: 'number'},
              rainfall_mm: {type: 'number'},
              battery_level: {type: 'number'},
              signal_strength: {type: 'number'},
               // location_coordinates Json
               isLive: { type: 'boolean' }
            }            
          }
        }
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    },
    preHandler: [fastify.authenticate],
    handler: async (req, res) => {
      const { farmId, station } = req.body;

      const weatherlog = await prisma.weatherLog.create({
        data:{
          deviceId: deviceId,
          // timestamp DateTime
          farmId: farmId,     
          air_temp_c: air_temp_c,
          humidity_percent: humidity_percent,
          wind_speed_mps: wind_speed_mps,
          wind_direction_deg:wind_direction_deg,
          solar_rotation_deg: solar_rotation_deg,
          uvi_index: uvi_index,
          light_intensity_lux: light_intensity_lux,
          baro_pressure_hpa: baro_pressure_hpa,
          rainfall_mm:  rainfall_mm,
        
          battery_level: battery_level,
          signal_strength: signal_strength,
          //location_coordinates: location_coordinates,
        
          isLive: isLive
        }
      });

      return weatherlog;
    }
  });



  fastify.post('/sensor-data/aqis', {
    schema: {
      tags: ['Sensor'],
      summary: 'Store AQIS data every 30 mins',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['farmId', 'devices'],
        properties: {
          farmId: { type: 'string' },
          devices: {
            type: 'array',
            items: {
              type: 'object',
              required: ['pondId', 'do_mg_l', 'temp_c', 'ph'],
              properties: {
                pondId: { type: 'string' },
                deviceId: { type: 'string' },
                do_mg_l: { type: 'number' },
                temp_c: { type: 'number' },
                ph: { type: 'number' },
                ammonia: { type: 'number' },
                nitrite: { type: 'number' },
                nitrate: { type: 'number' },
                salinity: { type: 'number' },
                turbidity: { type: 'number' },
                tds: { type: 'number' },
                orp: { type: 'number' },
                chlorine: { type: 'number' },
                water_level: { type: 'number' },
                battery_level: { type: 'number' },
                signal_strength: { type: 'number' },
                // location_coordinates Json
                isLive: { type: 'boolean' }
              }
            }
          }
        }
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    },
    preHandler: [fastify.authenticate],
    handler: async (req, res) => {
      const { farmId, devices } = req.body;
      
      const createdLogs = await Promise.all(
        devices.map(async device => {
          // Create AQIS log
          const aqisLog = await prisma.AQISLogs.create({
            data: {
              pondId: device.pondId,
              deviceId: device.deviceId,
              farmId: farmId,
              timestamp: new Date(),
              location_coordinates: {},
              do_mg_l: device.do_mg_l,
              temp_c: device.temp_c,
              ph: device.ph,
              ammonia: device.ammonia || 0,
              nitrate: device.nitrate || 0,
              nitrite: device.nitrite || 0,
              salinity: device.salinity || 0,
              turbidity: device.turbidity || 0,
              tds: device.tds || 0,
              orp: device.orp || 0,
              chlorine: device.chlorine || 0,
              water_level: device.water_level || 0,
              battery_level: device.battery_level,
              signal_strength: device.signal_strength,
              isLive: device.isLive || false
            }
          });

          // Update pond data
          const updateData = {};
          if (device.do_mg_l) updateData.do_mg_l = device.do_mg_l;
          if (device.temp_c) updateData.temp_c = device.temp_c;
          if (device.ph) updateData.ph = device.ph;
          if (device.ammonia) updateData.ammonia = device.ammonia;
          if (device.nitrate) updateData.nitrate = device.nitrate;
          if (device.nitrite) updateData.nitrite = device.nitrite;
          if (device.salinity) updateData.salinity = device.salinity;
          if (device.turbidity) updateData.turbidity = device.turbidity;
          if (device.tds) updateData.tds = device.tds;
          if (device.orp) updateData.orp = device.orp;
          if (device.chlorine) updateData.chlorine = device.chlorine;
          if (device.water_level) updateData.water_level = device.water_level;

          if (Object.keys(updateData).length > 0) {
            await prisma.Ponds.update({
              where: {
                id: device.pondId
              },
              data: updateData
            });
          }

          return aqisLog;
        })
      );

      return createdLogs;
    }
  });

  fastify.post('/sensor-data/manual', {
    schema: {
      tags: ['Sensor'],
      summary: 'Storing Manual Data for Multiple Ponds',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['farmId', 'ponds'],
        properties: {
          farmId: { type: 'string' },
          ponds: {
            type: 'array',
            items: {
              type: 'object',
              required: ['pondId'],
              properties: {
                pondId: { type: 'string' },
                water: {
                  type: 'object',
                  //required: ['do_mg_l', 'temp_c', 'ph'],
                  properties: {
                    do_mg_l: { type: 'number' },
                    temp_c: { type: 'number' },
                    ph: { type: 'number' },
                    ammonia: { type: 'number' },
                    nitrate: { type: 'number' },
                    nitrite: { type: 'number' },
                    salinity: { type: 'number' },
                    turbidity: { type: 'number' },
                    tds: { type: 'number' },
                    orp: { type: 'number' },
                    chlorine: { type: 'number' },
                    water_level: { type: 'number' },
                  }
                },
                fish: {
                  type: 'object',
                  required: ['species'],
                  properties: {
                    species: { type: 'string' },
                    feed_today: { type: 'number' },
                    days_in_cycle: { type: 'number' },
                    total_stock: { type: 'number' },
                    avg_weight: { type: 'number' }
                  }
                }
              }
            }
          }
        },
      },
      response: {
        201: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          }
        },
      },
    },
    preHandler: [fastify.authenticate],
    handler: async (req, reply) => {
      const { farmId, ponds } = req.body;
      const createdLogs = [];

      try {
        await Promise.all(
          ponds.map(async pond => {

            let updateData = {};
            if(pond.water) {
              const waterLog = await prisma.ManualLogs.create({
                data: {
                  pondId: pond.pondId,
                  farmId: farmId,
                  userId: req.user.id,
                  do_mg_l: pond.water.do_mg_l,
                  temp_c: pond.water.temp_c,
                  ph: pond.water.ph,
                  ammonia: pond.water.ammonia || 0,
                  nitrate: pond.water.nitrate || 0,
                  nitrite: pond.water.nitrite || 0,
                  salinity: pond.water.salinity || 0,
                  turbidity: pond.water.turbidity || 0,
                  tds: pond.water.tds || 0,
                  orp: pond.water.orp || 0,
                  chlorine: pond.water.chlorine || 0,
                  water_level: pond.water.water_level || 0
                }
              });

              if(pond.water.do_mg_l){
                updateData.do_mg_l = pond.water.do_mg_l; 
              }
              if(pond.water.temp_c){
                updateData.temp_c = pond.water.temp_c;
              }
              if(pond.water.ph){
                updateData.ph = pond.water.ph;
              }
              if(pond.water.ammonia){
                updateData.ammonia = pond.water.ammonia;
              }
              if(pond.water.nitrate){
                updateData.nitrate = pond.water.nitrate;
              }
              if(pond.water.nitrite){
                updateData.nitrite = pond.water.nitrite;
              }
              if(pond.water.salinity){
                updateData.salinity = pond.water.salinity;
              }
              if(pond.water.turbidity){
                updateData.turbidity = pond.water.turbidity;
              }
              if(pond.water.tds){
                updateData.tds = pond.water.tds;
              }
              if(pond.water.orp){
                updateData.orp = pond.water.orp;
              }
              if(pond.water.chlorine){
                updateData.chlorine = pond.water.chlorine;
              }
              if(pond.water.water_level){
                updateData.water_level = pond.water.water_level;
              }

              createdLogs.push(waterLog);
            }
            
            if(pond.fish) {
              const fishLog = await prisma.FishLogs.create({
                data: {
                  pondId: pond.pondId,
                  farmId: farmId,
                  userId: req.user.id,
                  species: pond.fish.species,
                  feedToday: pond.fish.feed_today,
                  daysInCycle: pond.fish.days_in_cycle,
                  totalStock: pond.fish.total_stock,
                  avgWeight: pond.fish.avg_weight,
                }
              });

            
              
              if(pond.fish.avg_weight) {
                updateData.avgWeight = pond.fish.avg_weight;
              }

              if(pond.fish.days_in_cycle) {
                updateData.daysInCycle = pond.fish.days_in_cycle;
              }

              if(pond.fish.total_stock) {
                updateData.totalStock = pond.fish.total_stock;
              }

              if(pond.fish.feed_today) {
                const pondInfo = await prisma.Ponds.findUnique({
                  where: {
                    id: pond.pondId
                  }
                });

                if (!pondInfo) {
                  throw new Error(`Pond with id ${pond.pondId} not found`);
                }

                const today = new Date();
                const lastFeed = pondInfo.lastFeed ? new Date(pondInfo.lastFeed) : today;
                const numOfDays = Math.floor((today - lastFeed) / (1000 * 60 * 60 * 24));
                
                const growthRate = (numOfDays > 0) ? pondInfo.avgWeight / numOfDays : pondInfo.growthRate;

                updateData.lastFeed = today;
                updateData.growthRate = growthRate;
                updateData.feedToday = pond.fish.feed_today;
                updateData.fcr = pond.fish.feed_today / pond.fish.avg_weight;
              }

            
              createdLogs.push(fishLog);
            }

            if(Object.keys(updateData).length > 0) {
              await prisma.Ponds.update({
                where: {
                  id: pond.pondId
                },
                data: updateData
              });
            }

          })
        );

        reply.code(201).send(createdLogs);
      } catch (error) {
        reply.code(500).send({
          error: "Failed to create logs",
          message: error.message
        });
      }
    },
  });

  fastify.get('/sensor-data/latest/:pondId', {
    schema: {
      tags: ['Sensor'],
      summary: 'Get latest 10 sensor readings for a pond',
      params: {
        type: 'object',
        required: ['pondId'],
        properties: {
          pondId: { type: 'string' }
        }
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              deviceId: { type: 'string' },
              pondId: { type: 'string' },
              do_mg_l: { type: 'number' },
              temp_c: { type: 'number' },
              ph: { type: 'number' },
              ammonia: { type: 'number' },
              nitrate: { type: 'number' },
              salinity: { type: 'number' },
              turbidity: { type: 'number' },
              tds: { type: 'number' },
              orp: { type: 'number' },
              chlorine: { type: 'number' },
              water_level: { type: 'number' },
              timestamp: { type: 'string', format: 'date-time' }
            },
          },
        },
      },
    },
    handler: async (request) => {
      return prisma.AQISLogs.findMany({
        where: {
          pondId: request.params.pondId
        },
        orderBy: { timestamp: 'desc' },
        take: 10,
      });
    },
  });

  fastify.get('/fish-data/latest/:pondId', {
    schema: {
      tags: ['Sensor'], 
      summary: 'Get latest 10 fish log records for a pond',
      params: {
        type: 'object',
        required: ['pondId'],
        properties: {
          pondId: { type: 'string' }
        }
      },
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              pondId: { type: 'string' },
              farmId: { type: 'string' },
              userId: { type: 'string' },
              species: { type: 'string' },
              feedToday: { type: 'number' },
              fcr: { type: 'number' },
              growthRate: { type: 'number' },
              daysInCycle: { type: 'number' },
              totalStock: { type: 'number' },
              avgWeight: { type: 'number' }
            }
          }
        }
      }
    },
    handler: async (request) => {
      return prisma.FishLogs.findMany({
        where: {
          pondId: request.params.pondId
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      });
    }
  });
}




export default fp(sensorRoutes);



