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
  await prisma.Subcription.deleteMany();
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
  const [pond1, pond2] = await Promise.all([
    prisma.Ponds.create({ data: { name: 'Pond A1', farmId: farm1.id, size: '1Acre', density: 100, species: 'Tilapia' } }),
    prisma.Ponds.create({ data: { name: 'Pond A2', farmId: farm1.id, size: '1Acre', density: 100, species: 'Tilapia' } }),
  ]);

  const [pond3, pond4] = await Promise.all([
    prisma.Ponds.create({ data: { name: 'Pond B1', farmId: farm2.id, size: '1Acre', density: 100, species: 'Tilapia' } }),
    prisma.Ponds.create({ data: { name: 'Pond B2', farmId: farm2.id, size: '1Acre', density: 100, species: 'Tilapia' } }),
  ]);

  // Step 5: Add devices + sensor data
  const createDeviceWithSensorData = async (pondId, deviceId) => {
    const device = await prisma.Device.create({
      data: {
        deviceId,
        type: 'aqis',
        status: 'active',
        location: 'Underwater',
        pondId,
      },
    });

    // Create AQISLog entries instead of sensorData
    const aqisLogs = Array.from({ length: 10 }).map(() => ({
      deviceId: device.deviceId,
      timestamp: new Date(),
      pondId: pondId,
      farmId: farm1.id,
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
      isLive: false
    }));

    // Create AQISLog entries one by one since createMany requires all fields
    for (const log of aqisLogs) {
      await prisma.AQISLogs.create({
        data: log
      });
    }

    // Create DeviceAlert instead of supportTicket
    await prisma.DeviceAlert.create({
      data: {
        deviceId: device.deviceId,
        message: 'Sensor needs calibration',
      },
    });
  };

  // Step 6: Populate ponds
  await Promise.all([
    createDeviceWithSensorData(pond1.id, 'device-a1'),
    createDeviceWithSensorData(pond1.id, 'device-a2'),
    createDeviceWithSensorData(pond2.id, 'device-a3'),
    createDeviceWithSensorData(pond2.id, 'device-a4'),
    createDeviceWithSensorData(pond3.id, 'device-b1'),
    createDeviceWithSensorData(pond3.id, 'device-b2'),
    createDeviceWithSensorData(pond4.id, 'device-b3'),
    createDeviceWithSensorData(pond4.id, 'device-b4'),
  ]);

  console.log('✅ Multi-tenant seed data inserted successfully.');
}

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
