// prisma/seed.js
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

// Initialize PrismaClient with debug logging to help identify the issue
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function main() {
  // Clear all tables in proper order (respecting foreign key constraints)
  console.log('Starting to delete tables...');
  await prisma.deviceAlert.deleteMany();
  await prisma.deviceMetric.deleteMany();
  await prisma.lastSeen.deleteMany();
  await prisma.aQISLogs.deleteMany();
  await prisma.weatherLog.deleteMany();
  await prisma.droneSensorLog.deleteMany();
  await prisma.droneAIInsight.deleteMany();
  await prisma.rawLog.deleteMany();
  await prisma.unknownDeviceLog.deleteMany();
  await prisma.manualLogs.deleteMany();
  await prisma.fishLogs.deleteMany();
  await prisma.support.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.otp.deleteMany();
  
  await prisma.device.deleteMany();
  await prisma.address.deleteMany();
  await prisma.userRoles.deleteMany();
  await prisma.hub.deleteMany();
  await prisma.ponds.deleteMany();
  await prisma.farms.deleteMany();
  await prisma.users.deleteMany();
  
  await prisma.farmTypes.deleteMany();
  await prisma.farmSizes.deleteMany();
  await prisma.pondSizes.deleteMany();
  await prisma.waterSources.deleteMany();
  await prisma.species.deleteMany();

  console.log('All tables cleared successfully');
  
  // Create reference data
  await prisma.farmTypes.createMany({
    data: [
      { name: 'Freshwater', farmType: 'freshwater' },
      { name: 'Brackish', farmType: 'brackish' },
      { name: 'Marine', farmType: 'marine' },
      { name: 'RAS (Recirculating)', farmType: 'ras' }
    ]
  });

  await prisma.farmSizes.createMany({
    data: [
      { name: '1 acre', sizeType: '1Acre' },
      { name: '2 acre', sizeType: '2Acre' },
      { name: '5 acre', sizeType: '5Acre' },
      { name: '10+ acre', sizeType: '10+Acre' }
    ]
  });

  await prisma.pondSizes.createMany({
    data: [
      { name: '15000 Litres', sizeType: '15kL' },
      { name: '1 acre', sizeType: '1Acre' },
      { name: '0.75 acre', sizeType: '0.75Acre' },
      { name: 'Tank', sizeType: 'Tank' }
    ]
  });

  await prisma.waterSources.createMany({
    data: [
      { name: 'Borewell', srcType: 'borewell' },
      { name: 'Canal', srcType: 'canal' },
      { name: 'River', srcType: 'river' },
      { name: 'Tank', srcType: 'tank' },
      { name: 'Other', srcType: 'other' }
    ]
  });

  await prisma.species.createMany({
    data: [
      { name: 'Tilapia', speciesType: 'Tilapia' },
      { name: 'Catla', speciesType: 'Catla' },
      { name: 'Shrimp', speciesType: 'Shrimp' },
      { name: 'Rohu', speciesType: 'Rohu' },
      { name: 'Others', speciesType: 'Others' }
    ]
  });

  console.log('Reference data created successfully');

  // Create users
  const hashedPassword = await bcrypt.hash('admin@123', 10);

  const dharsan = await prisma.users.create({
    data: {
      id: uuidv4(),
      name: 'Dharsan',
      email: 'dharsan@dhya.in',
      password: hashedPassword,
      preferLang: 'en',
      latitude: '0',
      longitude: '0',
      isActive: true,
      isAdmin: false
    }
  });

  const admin = await prisma.users.create({
    data: {
      id: uuidv4(),
      name: 'Admin',
      email: 'admin@dhya.in',
      password: hashedPassword,
      preferLang: 'en',
      latitude: '0',
      longitude: '0',
      isActive: true,
      isAdmin: true
    }
  });

  // Create user roles
  await prisma.userRoles.createMany({
    data: [
      { userId: dharsan.id, role: 'FARMER' },
      { userId: admin.id, role: 'ADMIN' }
    ]
  });

  // Create farms
  const farm1 = await prisma.farms.create({
    data: {
      id: uuidv4(),
      name: 'Dhya Aqua South',
      location: 'Coimbatore',
      ownerId: dharsan.id,
      latitude: '0',
      longitude: '0',
      farmSize: '1Acre',
      farmType: 'freshwater',
      waterSrc: 'borewell',
      notes: 'Initial farm setup'
    }
  });

  const farm2 = await prisma.farms.create({
    data: {
      id: uuidv4(),
      name: 'Dhya Aqua North',
      location: 'Erode',
      ownerId: admin.id,
      latitude: '0',
      longitude: '0',
      farmSize: '1Acre',
      farmType: 'freshwater',
      waterSrc: 'borewell',
      notes: 'Initial farm setup'
    }
  });

  // Update tenantId for users
  await prisma.users.update({
    where: { id: dharsan.id },
    data: { tenantId: farm1.id }
  });

  await prisma.users.update({
    where: { id: admin.id },
    data: { tenantId: farm2.id }
  });

  // Create addresses
  await prisma.address.createMany({
    data: [
      {
        address: '123 Farm Road',
        city: 'Coimbatore',
        state: 'Tamil Nadu',
        country: 'India',
        pincode: '641001',
        latitude: '0',
        longitude: '0',
        userId: dharsan.id,
        farmId: farm1.id
      },
      {
        address: '456 Farm Road',
        city: 'Erode',
        state: 'Tamil Nadu',
        country: 'India',
        pincode: '638001',
        latitude: '0',
        longitude: '0',
        userId: admin.id,
        farmId: farm2.id
      }
    ]
  });

  // Create weather stations and logs
  const farms = await prisma.farms.findMany({
    select: { id: true, name: true }
  });

  for (const farm of farms) {
    const weatherStationId = `weather-station-${farm.name.replace(/\s+/g, '-').toLowerCase()}`;
    
    const weatherStation = await prisma.device.create({
      data: {
        id: uuidv4(),
        deviceId: weatherStationId,
        type: 'weather',
        status: 'active',
        location: 'Farm Center',
        farmId: farm.id
      }
    });

    const logsCount = 24;
    const now = new Date();
    
    for (let j = 0; j < logsCount; j++) {
      const logTime = new Date(now);
      logTime.setHours(now.getHours() - j);
      
      const baseTemp = 25 + (Math.sin(j * Math.PI / 12) * 5);
      const baseHumidity = 60 + (Math.cos(j * Math.PI / 12) * 20);
      const baseWindSpeed = 5 + (Math.random() * 3);
      
      await prisma.weatherLog.create({
        data: {
          id: uuidv4(),
          deviceId: weatherStation.deviceId,
          timestamp: logTime,
          farmId: farm.id,
          air_temp_c: parseFloat((baseTemp + (Math.random() * 2 - 1)).toFixed(2)),
          humidity_percent: parseFloat((baseHumidity + (Math.random() * 5 - 2.5)).toFixed(2)),
          wind_speed_mps: parseFloat((baseWindSpeed + (Math.random() * 2 - 1)).toFixed(2)),
          wind_direction_deg: parseFloat(((j * 15 + Math.random() * 30) % 360).toFixed(2)),
          solar_rotation_deg: parseFloat((j >= 6 && j <= 18 ? 
            180 + Math.sin((j - 6) * Math.PI / 12) * 180 : 
            0).toFixed(2)),
          uvi_index: j > 6 && j <= 18 ? 
            Math.floor(Math.sin((j - 6) * Math.PI / 12) * 10) : 
            0,
          light_intensity_lux: parseFloat((j >= 6 && j <= 18 ? 
            Math.sin((j - 6) * Math.PI / 12) * 100000 : 
            0).toFixed(2)),
          baro_pressure_hpa: parseFloat((1013 + Math.sin(j * Math.PI / 12) * 20).toFixed(2)),
          rainfall_mm: parseFloat((j >= 4 && j <= 8 ? 
            Math.random() * 5 : 
            Math.random() * 0.5).toFixed(2)),
          battery_level: Math.floor(95 + Math.random() * 5),
          signal_strength: Math.floor(90 + Math.random() * 10),
          location_coordinates: { 
            lat: parseFloat((Math.random() * 0.0001).toFixed(6)), 
            lng: parseFloat((Math.random() * 0.0001).toFixed(6))
          },
          isLive: j === 0
        }
      });
    }
    
    console.log(`✅ Created weather station ${weatherStationId} with ${logsCount} logs for farm ${farm.name}`);
  }

  // Create ponds
  const species = await prisma.species.findMany();
  const pondSizes = await prisma.pondSizes.findMany();
  const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];
  const pondsToCreate = [];
  
  const farmPondCounters = {};
  
  for (const farm of farms) {
    farmPondCounters[farm.id] = 1;
    
    const pondCount = Math.floor(Math.random() * 3) + 3;
    
    for (let i = 1; i <= pondCount; i++) {
      const randomSpecies = getRandomItem(species);
      const randomSize = getRandomItem(pondSizes);
      
      const density = Math.floor(Math.random() * 100) + 50;
      const avgWeight = parseFloat((Math.random() * 2 + 0.5).toFixed(2));
      const growthRate = parseFloat((Math.random() * 0.5 + 0.1).toFixed(2));
      const feedToday = parseFloat((Math.random() * 10 + 5).toFixed(2));
      const fcr = parseFloat((Math.random() * 1 + 1.2).toFixed(2));
      const daysInCycle = Math.floor(Math.random() * 60) + 30;
      const totalStock = parseFloat((Math.random() * 1000 + 500).toFixed(2));
      
      const lastFeed = new Date();
      lastFeed.setHours(lastFeed.getHours() - Math.floor(Math.random() * 72));
      
      pondsToCreate.push({
        id: uuidv4(),
        name: `Pond ${farm.id.substring(0, 3)}-${randomSpecies.speciesType.substring(0, 2)}${farmPondCounters[farm.id]}`,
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
      
      farmPondCounters[farm.id]++;
    }
  }
  
  const createdPonds = await Promise.all(
    pondsToCreate.map(pondData => 
      prisma.ponds.create({ data: pondData })
    )
  );

  // Create devices and sensor data
  const usedDeviceIds = new Set();

  for (const pond of createdPonds) {
    const deviceCount = Math.floor(Math.random() * 2) + 1;
    
    for (let i = 1; i <= deviceCount; i++) {
      const deviceId = `device-${pond.id.substring(0, 6)}-${i}`;
      
      if (usedDeviceIds.has(deviceId)) {
        console.log(`⚠️ Skipping duplicate device ID: ${deviceId}`);
        continue;
      }
      
      usedDeviceIds.add(deviceId);
      
      const device = await prisma.device.create({
        data: {
          id: uuidv4(),
          deviceId: deviceId,
          type: 'aqis',
          status: 'active',
          location: 'Underwater',
          pondId: pond.id,
          farmId: pond.farmId
        }
      });

      await prisma.deviceAlert.create({
        data: {
          id: uuidv4(),
          deviceId: device.deviceId,
          message: 'Sensor needs calibration'
        }
      });
      
      const logsCount = 24;
      const now = new Date();
      
      for (let j = 0; j < logsCount; j++) {
        const logTime = new Date(now);
        logTime.setHours(now.getHours() - j);
        
        const aqisLog = await prisma.aQISLogs.create({
          data: {
            id: uuidv4(),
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
            isLive: j === 0
          }
        });
        
        await prisma.ponds.update({
          where: { id: aqisLog.pondId },
          data: {
            do_mg_l: aqisLog.do_mg_l,
            temp_c: aqisLog.temp_c,
            ph: aqisLog.ph,
            ammonia: aqisLog.ammonia,
            nitrite: aqisLog.nitrite,
            nitrate: aqisLog.nitrate,
            salinity: aqisLog.salinity,
            turbidity: aqisLog.turbidity,
            tds: aqisLog.tds,
            orp: aqisLog.orp,
            chlorine: aqisLog.chlorine,
            water_level: aqisLog.water_level
          }
        });
      }
      
      console.log(`✅ Created device ${deviceId} with ${logsCount} logs for pond ${pond.name}`);
    }
  }

  // Create manual logs
  for (const pond of createdPonds) {
    for (let i = 0; i < 5; i++) {
      const logTime = new Date();
      logTime.setHours(logTime.getHours() - (i * 24));

      const manual = await prisma.manualLogs.create({
        data: {
          pondId: pond.id,
          farmId: pond.farmId,
          userId: admin.id,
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
          createdAt: logTime
        }
      });

      await prisma.ponds.update({
        where: { id: manual.pondId },
        data: {
          do_mg_l: manual.do_mg_l,
          temp_c: manual.temp_c,
          ph: manual.ph,
          ammonia: manual.ammonia,
          nitrite: manual.nitrite,
          nitrate: manual.nitrate,
          salinity: manual.salinity,
          turbidity: manual.turbidity,
          tds: manual.tds,
          orp: manual.orp,
          chlorine: manual.chlorine,
          water_level: manual.water_level
        }
      });
    }
    console.log(`✅ Created 5 manual logs for pond ${pond.name}`);
  }

  // Create notifications
  const farm1Ponds = createdPonds.filter(pond => pond.farmId === farm1.id);
  const farm2Ponds = createdPonds.filter(pond => pond.farmId === farm2.id);
  
  const randomPond2 = farm2Ponds.length > 0 ? farm2Ponds[Math.floor(Math.random() * farm2Ponds.length)] : null;

  const notifications = [
    {
      userId: admin.id,
      type: 'alert',
      farmId: farm2.id,
      pondId: randomPond2?.id || '',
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
      pondId: randomPond2?.id || '',
      notifyType: 'farm_info',
      title: 'Farm Maintenance',
      message: 'Monthly equipment maintenance due',
      severity: 'low',
      expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
      createdAt: new Date()
    }
  ];

  await Promise.all(
    notifications.map(notification => 
      prisma.notification.create({ data: notification })
    )
  );

  // Create support tickets
  await prisma.support.createMany({
    data: [
      {
        ticketno: `TICKET-${uuidv4().substring(0, 8)}`,
        status: 'OPEN',
        userId: admin.id,
        farmId: farm2.id,
        pondId: randomPond2?.id || '',
        issue: 'Sensor calibration needed',
        severity: 'MEDIUM'
      }
    ]
  });

  console.log('✅ Seed data inserted successfully');
}
// Wrap execution in an async IIFE to properly handle promise rejections
(async () => {
  try {
    console.log('Starting seed...');
    // Connect explicitly before running any operations
    await prisma.$connect();
    console.log('PrismaClient connected successfully');
    await main();
    console.log('✅ Seed completed successfully');
  } catch (e) {
    console.error('❌ Error seeding data:', e);
    // Print the full error stack for debugging
    if (e instanceof Error) {
      console.error(e.stack);
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
})();
