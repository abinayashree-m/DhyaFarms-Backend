// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
// Explicitly mark as module
// export {}; // This is not needed in CommonJS

const prisma = new PrismaClient();

// Using a main function that we'll call with top-level await
async function main() {
  // Clear all tables in proper order (respecting foreign key constraints)
  
  // First delete logs and data that reference devices
  await prisma.DeviceAlert.deleteMany();
  await prisma.DeviceMetric.deleteMany();
  await prisma.LastSeen.deleteMany();
  await prisma.AQISLogs.deleteMany();
  await prisma.WeatherLog.deleteMany();
  await prisma.DroneSensorLog.deleteMany();
  await prisma.DroneAIInsight.deleteMany();
  await prisma.RawLog.deleteMany();
  await prisma.UnknownDeviceLog.deleteMany();
  
  // Then delete devices
  await prisma.Device.deleteMany();
  
  // Delete addresses, roles, and hubs
  await prisma.Address.deleteMany();
  await prisma.UserRoles.deleteMany();
  await prisma.Hub.deleteMany();
  
  // Delete ponds before farms
  await prisma.Ponds.deleteMany();
  
  // Delete subscription related records
  await prisma.SubcriptionHistory.deleteMany();
  await prisma.Purchases.deleteMany();
  
  // Delete farms before users
  await prisma.Farms.deleteMany();
  
  // Delete users
  await prisma.Users.deleteMany();
  
  // Delete reference data tables
  await prisma.FarmTypes.deleteMany();
  await prisma.FarmSizes.deleteMany();
  await prisma.PondSizes.deleteMany();
  await prisma.WaterSources.deleteMany();
  await prisma.Species.deleteMany();

  await prisma.FarmTypes.createMany({data :[ {name: 'Freshwater', farmType: 'freshwater'},{name: 'Brackish', farmType: 'brackish'},{name: 'Marine', farmType: 'marine'}, {name: 'RAS (Recirculating)', farmType: 'ras'}]});

  await prisma.FarmSizes.createMany({data :[ {name: '1 acre', sizeType: '1Acre'},{name: '2 acre', sizeType: '2Acre'},{name: '5 acre', sizeType: '5Acre'}, {name: '10+ acre', sizeType: '10+Acre'}]});
  
  await prisma.PondSizes.createMany({data :[ {name: '15000 Litres', sizeType: '15kL'},{name: '1 acre', sizeType: '1Acre'},{name: '0.75 acre', sizeType: '0.75Acre'}, {name: 'Tank', sizeType: 'Tank'}]});

  await prisma.WaterSources.createMany({data :[{name: 'Borewell', srcType: 'borewell'}, {name: 'Canal', srcType: 'canal'}, {name: 'River', srcType: 'river'}, {name: 'Tank', srcType: 'tank'}, {name: 'Other', srcType: 'other'}]});

  await prisma.Species.createMany({data :[{name: 'Tilapia', speciesType: 'Tilapia'}, {name: 'Catla', speciesType: 'Catla'}, {name: 'Shrimp', speciesType: 'Shrimp'}, {name: 'Rohu', speciesType: 'Rohu'}, {name: 'Others', speciesType: 'Others'} ]});
  	

  // Step 1: Create users first WITHOUT tenantId
  const dharsan = await prisma.Users.create({
    data: {
      name: 'Dharsan',
      email: 'dharsan@dhya.in',
      password: 'hashed-password-1',
      preferLang: 'en',
      latitude: '0',
      longitude: '0',
    },
  });


  const hashedPassword = await bcrypt.hash('admin@123', 10);

  const admin = await prisma.Users.create({
    data: {
      name: 'Admin',
      email: 'admin@dhya.in',
      password: hashedPassword,
      preferLang: 'en',
      latitude: '0',
      longitude: '0',
    },
  });


  // Step 2: Create farms with correct ownerId
  const farm1 = await prisma.Farms.create({
    data: {
      name: 'Dhya Aqua South',
      location: 'Coimbatore',
      ownerId: dharsan.id,
      latitude: '0',
      longitude: '0',
      farmSize: '1Acre',
      farmType: 'freshwater',
      waterSrc: 'borewell',
      notes: 'Initial farm setup',
    },
  });

  const farm2 = await prisma.Farms.create({
    data: {
      name: 'Dhya Aqua North',
      location: 'Erode',
      ownerId: admin.id,
      latitude: '0',
      longitude: '0',
      farmSize: '1Acre',
      farmType: 'freshwater',
      waterSrc: 'borewell',
      notes: 'Initial farm setup',
    },
  });

  // Step 3: Update tenantId for users
  await prisma.Users.update({
    where: { id: dharsan.id },
    data: { tenantId: farm1.id },
  });

  await prisma.Users.update({
    where: { id: admin.id },
    data: { tenantId: farm2.id },
  });


  // Step 4: Create ponds
  
  const farms = await prisma.Farms.findMany({
    select: { id: true, name: true }
  });
  
  if (farms.length === 0) {
    console.log('❌ No farms found! Please run the main seed script first.');
    return;
  }
  
  console.log(`Found ${farms.length} farms for pond assignment`);
  

  // Add this inside your main function, after creating farms but before creating pond devices
// First, create one weather station device per farm
for (const farm of farms) {
  // Create weather station device
  const weatherStationId = `weather-station-${farm.name.replace(/\s+/g, '-').toLowerCase()}`;
  
  const weatherStation = await prisma.Device.create({
    data: {
      deviceId: weatherStationId,
      type: 'weather',
      status: 'active',
      location: 'Farm Center',
      farmId: farm.id  // Associate directly with farm instead of pond
    }
  });

  // Create 24 hours of weather logs for the weather station
  const logsCount = 24;
  const now = new Date();
  
  for (let j = 0; j < logsCount; j++) {
    const logTime = new Date(now);
    logTime.setHours(now.getHours() - j);
    
    // Generate base values that will be slightly modified for each hour
    // to create more realistic patterns
    const baseTemp = 25 + (Math.sin(j * Math.PI / 12) * 5); // Temperature varies through the day
    const baseHumidity = 60 + (Math.cos(j * Math.PI / 12) * 20); // Inverse to temperature
    const baseWindSpeed = 5 + (Math.random() * 3); // Relatively stable with small variations
    
    await prisma.WeatherLog.create({
      data: {
        deviceId: weatherStation.deviceId,
        timestamp: logTime,
        farmId: farm.id,
        // Temperature varies throughout the day
        air_temp_c: parseFloat((baseTemp + (Math.random() * 2 - 1)).toFixed(2)),
        // Humidity inverse to temperature
        humidity_percent: parseFloat((baseHumidity + (Math.random() * 5 - 2.5)).toFixed(2)),
        // Wind speed with small variations
        wind_speed_mps: parseFloat((baseWindSpeed + (Math.random() * 2 - 1)).toFixed(2)),
        // Wind direction changes gradually
        wind_direction_deg: parseFloat(((j * 15 + Math.random() * 30) % 360).toFixed(2)),
        // Solar rotation based on time of day (0 at night, max during day)
        solar_rotation_deg: parseFloat((j >= 6 && j <= 18 ? 
          180 + Math.sin((j - 6) * Math.PI / 12) * 180 : 
          0).toFixed(2)),
        // UV index follows daylight pattern
        uvi_index: j > 6 && j <= 18 ? 
          Math.floor(Math.sin((j - 6) * Math.PI / 12) * 10) : 
          0,
        // Light intensity follows daylight pattern
        light_intensity_lux: parseFloat((j >= 6 && j <= 18 ? 
          Math.sin((j - 6) * Math.PI / 12) * 100000 : 
          0).toFixed(2)),
        // Barometric pressure with slight variations
        baro_pressure_hpa: parseFloat((1013 + Math.sin(j * Math.PI / 12) * 20).toFixed(2)),
        // Random rainfall with more chances early morning
        rainfall_mm: parseFloat((j >= 4 && j <= 8 ? 
          Math.random() * 5 : 
          Math.random() * 0.5).toFixed(2)),
        battery_level: Math.floor(95 + Math.random() * 5), // 95-100%
        signal_strength: Math.floor(90 + Math.random() * 10), // 90-100%
        location_coordinates: { 
          lat: parseFloat((Math.random() * 0.0001).toFixed(6)), 
          lng: parseFloat((Math.random() * 0.0001).toFixed(6))
        },
        isLive: j === 0 // Only the most recent reading is live
      }
    });
  }
  
  console.log(`✅ Created weather station ${weatherStationId} with ${logsCount} logs for farm ${farm.name}`);
}

  
  const species = await prisma.Species.findMany();
  const pondSizes = await prisma.PondSizes.findMany();
  const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];
  const pondsToCreate = [];
  for (const farm of farms) {
    // Create 3-5 ponds per farm
    const pondCount = Math.floor(Math.random() * 3) + 3;
    console.log("pond count "+ pondCount);
    
    for (let i = 1; i <= pondCount; i++) {
      const randomSpecies = getRandomItem(species);
      const randomSize = getRandomItem(pondSizes);
      
      // Calculate random values for pond metrics
      const density = Math.floor(Math.random() * 100) + 50; // 50-150
      const avgWeight = parseFloat((Math.random() * 2 + 0.5).toFixed(2)); // 0.5-2.5kg
      const growthRate = parseFloat((Math.random() * 0.5 + 0.1).toFixed(2)); // 0.1-0.6
      const feedToday = parseFloat((Math.random() * 10 + 5).toFixed(2)); // 5-15kg
      const fcr = parseFloat((Math.random() * 1 + 1.2).toFixed(2)); // 1.2-2.2
      const daysInCycle = Math.floor(Math.random() * 60) + 30; // 30-90 days
      const totalStock = parseFloat((Math.random() * 1000 + 500).toFixed(2)); // 500-1500kg
      
      // Create last feed date (random within last 3 days)
      const lastFeed = new Date();
      lastFeed.setHours(lastFeed.getHours() - Math.floor(Math.random() * 72));
      
      pondsToCreate.push({
        name: `Pond ${farm.name.substring(0, 1)}${randomSpecies.speciesType.substring(0, 2)}${i}`,
        size: randomSize.sizeType,
        density: density,
        species: randomSpecies.speciesType,
        lastFeed: lastFeed,
        avgWeight: avgWeight,
        growthRate: growthRate,
        feedToday: feedToday,
        fcr: fcr,
        daysInCycle: daysInCycle,
        totalStock: totalStock,
        farmId: farm.id
      });
    }
  }
  
  // Create all ponds in database
  const createdPonds = await Promise.all(
    pondsToCreate.map(pondData => 
      prisma.Ponds.create({ data: pondData })
    )
  );
  
  console.log(`✅ Created ${createdPonds.length} ponds across ${farms.length} farms`);

  
 
  // const [pond1, pond2] = await Promise.all([
  //   prisma.Ponds.create({ data: { 
  //     name: 'Pond A1', 
  //     farmId: farm1.id, 
  //     size: '1Acre', 
  //     density: 100, 
  //     species: 'Tilapia',
  //     lastFeed: lastFeed,
  //     avgWeight: avgWeight,
  //     growthRate: growthRate,
  //     feedToday: feedToday,
  //     fcr: fcr,
  //     daysInCycle: daysInCycle,
  //     totalStock: totalStock,
  //    } }),
  //   prisma.Ponds.create({ data: { name: 'Pond A2', farmId: farm1.id, size: '1Acre', density: 100, species: 'Rohu' } }),
  // ]);

  // const [pond3, pond4] = await Promise.all([
  //   prisma.Ponds.create({ data: { name: 'Pond B1', farmId: farm2.id, size: '1Acre', density: 100, species: 'Tilapia' } }),
  //   prisma.Ponds.create({ data: { name: 'Pond B2', farmId: farm2.id, size: '1Acre', density: 100, species: 'Catla' } }),
  // ]);

  // Step 5: Add devices + sensor data

  for (const pond of createdPonds) {
    // Create 1-2 devices per pond
    const deviceCount = Math.floor(Math.random() * 2) + 1;
    
    for (let i = 1; i <= deviceCount; i++) {
      const deviceId = `device-${pond.name.replace(/\s+/g, '-').toLowerCase()}-${i}`;
      console.log(deviceId);
      // Create the device
      const device = await prisma.Device.create({
        data: {
          deviceId: deviceId,
          type: 'aqis',
          status: 'active',
          location: 'Underwater',
          pondId: pond.id
        }
      });

         // Create DeviceAlert instead of supportTicket
    await prisma.DeviceAlert.create({
      data: {
        deviceId: device.deviceId,
        message: 'Sensor needs calibration',
      },
    });
      
      // Create some sample AQIS logs
      const logsCount = 24; // 24 hours worth of data
      const now = new Date();
      
      for (let j = 0; j < logsCount; j++) {
        const logTime = new Date(now);
        logTime.setHours(now.getHours() - j);
        
       const asqilog =  await prisma.AQISLogs.create({
          data: {
            deviceId: device.deviceId,
            timestamp: logTime,
            pondId: pond.id,
            farmId: pond.farmId,
            do_mg_l: parseFloat((Math.random() * 4 + 4).toFixed(2)),
            temp_c: parseFloat((Math.random() * 5 + 25).toFixed(2)),
            ph: parseFloat((Math.random() * 1.5 + 6.5).toFixed(2)),
            ammonia: parseFloat((Math.random() * 0.5).toFixed(2)),
            nitrite: parseFloat((Math.random() * 0.5).toFixed(2)),
            nitrate: parseFloat((Math.random() * 5).toFixed(2)),
            salinity: parseFloat((Math.random() * 0.5).toFixed(2)),
            turbidity: parseFloat((Math.random() * 10).toFixed(2)),
            tds: parseFloat((Math.random() * 100).toFixed(2)),
            orp: parseFloat((Math.random() * 100).toFixed(2)),
            chlorine: parseFloat((Math.random() * 0.1).toFixed(2)),
            water_level: parseFloat((Math.random() * 100).toFixed(2)),
            battery_level: Math.floor(Math.random() * 100),
            signal_strength: Math.floor(Math.random() * 100),
            location_coordinates: { lat: 0, lng: 0 },
            isLive: j === 0 // Only the most recent reading is live
          }
        });
        
              await prisma.ponds.update({
                where:{
                  id: asqilog.pondId
                },
                data:{
                  do_mg_l: asqilog.do_mg_l,
                  temp_c: asqilog.do_mg_l,
                  ph: asqilog.do_mg_l,
                  ammonia: asqilog.do_mg_l,
                  nitrite: asqilog.do_mg_l,
                  nitrate: asqilog.do_mg_l,
                  salinity: asqilog.do_mg_l,
                  turbidity: asqilog.do_mg_l,
                  tds: asqilog.do_mg_l,
                  orp: asqilog.do_mg_l,
                  chlorine: asqilog.do_mg_l,
                  water_level: asqilog.do_mg_l,
                }
        
              })
      }
      
      console.log(`✅ Created device ${deviceId} with ${logsCount} logs for pond ${pond.name}`);
    }
  }

  // Create manual logs for each pond
  for (const pond of createdPonds) {
    // Create 5 manual logs per pond
    for (let i = 0; i < 5; i++) {
      const logTime = new Date();
      logTime.setHours(logTime.getHours() - (i * 24)); // One log per day for the last 5 days

      const manual = await prisma.ManualLogs.create({
        data: {
          pondId: pond.id,
          farmId: pond.farmId,
          userId: admin.id, // Using admin user for manual logs
          do_mg_l: parseFloat((Math.random() * 4 + 4).toFixed(2)), // 4-8 mg/L
          temp_c: parseFloat((Math.random() * 5 + 25).toFixed(2)), // 25-30°C
          ph: parseFloat((Math.random() * 1.5 + 6.5).toFixed(2)), // 6.5-8.0
          ammonia: parseFloat((Math.random() * 0.5).toFixed(2)), // 0-0.5 mg/L
          nitrite: parseFloat((Math.random() * 0.5).toFixed(2)), // 0-0.5 mg/L
          nitrate: parseFloat((Math.random() * 5).toFixed(2)), // 0-5 mg/L
          salinity: parseFloat((Math.random() * 0.5).toFixed(2)), // 0-0.5 ppt
          turbidity: parseFloat((Math.random() * 10).toFixed(2)), // 0-10 NTU
          tds: parseFloat((Math.random() * 100).toFixed(2)), // 0-100 mg/L
          orp: parseFloat((Math.random() * 100).toFixed(2)), // 0-100 mV
          chlorine: parseFloat((Math.random() * 0.1).toFixed(2)), // 0-0.1 mg/L
          water_level: parseFloat((Math.random() * 100).toFixed(2)), // 0-100%
          createdAt: logTime
        }
      });

      await prisma.ponds.update({
        where:{
          id: manual.pondId
        },
        data:{
          do_mg_l: manual.do_mg_l,
          temp_c: manual.do_mg_l,
          ph: manual.do_mg_l,
          ammonia: manual.do_mg_l,
          nitrite: manual.do_mg_l,
          nitrate: manual.do_mg_l,
          salinity: manual.do_mg_l,
          turbidity: manual.do_mg_l,
          tds: manual.do_mg_l,
          orp: manual.do_mg_l,
          chlorine: manual.do_mg_l,
          water_level: manual.do_mg_l,
        }

      })
    }
    console.log(`✅ Created 5 manual logs for pond ${pond.name}`);
  }

  // const createDeviceWithSensorData = async (pondId, deviceId) => {
  //   const device = await prisma.Device.create({
  //     data: {
  //       deviceId,
  //       type: 'aqis',
  //       status: 'active',
  //       location: 'Underwater',
  //       pondId,
  //     },
  //   });

    // Create AQISLog entries instead of sensorData
    // const aqisLogs = Array.from({ length: 10 }).map(() => ({
    //   deviceId: device.deviceId,
    //   timestamp: new Date(),
    //   pondId: pondId,
    //   farmId: farm1.id,
    //   do_mg_l: parseFloat((Math.random() * 4 + 4).toFixed(2)),
    //   temp_c: parseFloat((Math.random() * 5 + 25).toFixed(2)),
    //   ph: parseFloat((Math.random() * 1.5 + 6.5).toFixed(2)),
    //   ammonia: parseFloat((Math.random() * 0.5).toFixed(2)),
    //   nitrite: parseFloat((Math.random() * 0.5).toFixed(2)),
    //   nitrate: parseFloat((Math.random() * 5).toFixed(2)),
    //   salinity: parseFloat((Math.random() * 0.5).toFixed(2)),
    //   turbidity: parseFloat((Math.random() * 10).toFixed(2)),
    //   tds: parseFloat((Math.random() * 100).toFixed(2)),
    //   orp: parseFloat((Math.random() * 100).toFixed(2)),
    //   chlorine: parseFloat((Math.random() * 0.1).toFixed(2)),
    //   water_level: parseFloat((Math.random() * 100).toFixed(2)),
    //   battery_level: Math.floor(Math.random() * 100),
    //   signal_strength: Math.floor(Math.random() * 100),
    //   location_coordinates: { lat: 0, lng: 0 },
    //   isLive: false
    // }));

    // Create AQISLog entries one by one since createMany requires all fields
    // for (const log of aqisLogs) {
    //   await prisma.AQISLogs.create({
    //     data: log
    //   });
    // }

    // // Create DeviceAlert instead of supportTicket
    // await prisma.DeviceAlert.create({
    //   data: {
    //     deviceId: device.deviceId,
    //     message: 'Sensor needs calibration',
    //   },
    // });
  

  // Step 6: Populate ponds
  // await Promise.all([
  //   createDeviceWithSensorData(pond1.id, 'device-a1'),
  //   createDeviceWithSensorData(pond1.id, 'device-a2'),
  //   createDeviceWithSensorData(pond2.id, 'device-a3'),
  //   createDeviceWithSensorData(pond2.id, 'device-a4'),
  //   createDeviceWithSensorData(pond3.id, 'device-b1'),
  //   createDeviceWithSensorData(pond3.id, 'device-b2'),
  //   createDeviceWithSensorData(pond4.id, 'device-b3'),
  //   createDeviceWithSensorData(pond4.id, 'device-b4'),
  // ]);

  console.log('✅ Multi-tenant seed data inserted successfully.');

  // Create notifications for admin user
const notifications = [
  // Farm notifications
  {
    userId: admin.id,
    type: 'alert',
    farmId: farm2.id,
    notifyType: 'farm_alert',
    title: 'Weather Warning',
    message: 'Heavy rain expected in next 24 hours',
    severity: 'high',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    createdAt: new Date()
  },
  {
    userId: admin.id,
    type: 'info', 
    farmId: farm2.id,
    notifyType: 'farm_info',
    title: 'Farm Maintenance',
    message: 'Monthly equipment maintenance due',
    severity: 'low',
    expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
    createdAt: new Date()
  },
  // User notifications
  {
    userId: admin.id,
    type: 'alert',
    notifyType: 'user_alert',
    title: 'Account Security',
    message: 'Please update your password',
    severity: 'high',
    expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    createdAt: new Date()
  },
  {
    userId: admin.id,
    type: 'info',
    notifyType: 'user_info', 
    title: 'Welcome',
    message: 'Welcome to Dhya Aqua! Complete your profile setup.',
    severity: 'low',
    expiresAt: new Date(Date.now() + 168 * 60 * 60 * 1000),
    createdAt: new Date()
  }
];

await prisma.Notification.createMany({
  data: notifications
});  }

// Use top-level await for ES modules
try {
  await main();
  console.log('✅ Seed completed successfully');
} catch (e) {
  console.error('❌ Error seeding data:', e instanceof Error ? e.message : String(e));
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
