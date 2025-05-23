// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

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
  await prisma.UserAddress.deleteMany();
  await prisma.UserRoles.deleteMany();
  await prisma.Hub.deleteMany();
  
  // Delete ponds before farms
  await prisma.Ponds.deleteMany();

  // Delete subscriptions
  await prisma.Subcription.deleteMany();
  await prisma.Plan.deleteMany();
  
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
<<<<<<< HEAD
  await prisma.DeviceTypes.deleteMany();
  await prisma.SupportSeverityTypes.deleteMany();
  await prisma.SupportStatusTypes.deleteMany();
=======
  await prisma.RoleTypes.deleteMany();
  await prisma.DeviceTypes.deleteMany();
  await prisma.UserStatus.deleteMany();

>>>>>>> b68a674b9936acbb1c3cd102fdbb49a8239fd539

  await prisma.FarmTypes.createMany({data :[ {name: 'Freshwater', farmType: 'freshwater'},{name: 'Brackish', farmType: 'brackish'},{name: 'Marine', farmType: 'marine'}, {name: 'RAS (Recirculating)', farmType: 'ras'}]});

  await prisma.FarmSizes.createMany({data :[ {name: '1 acre', sizeType: '1Acre'},{name: '2 acre', sizeType: '2Acre'},{name: '5 acre', sizeType: '5Acre'}, {name: '10+ acre', sizeType: '10+Acre'}]});
  
  await prisma.PondSizes.createMany({data :[ {name: '15000 Litres', sizeType: '15kL'},{name: '1 acre', sizeType: '1Acre'},{name: '0.75 acre', sizeType: '0.75Acre'}, {name: 'Tank', sizeType: 'Tank'}]});

  await prisma.WaterSources.createMany({data :[{name: 'Borewell', srcType: 'borewell'}, {name: 'Canal', srcType: 'canal'}, {name: 'River', srcType: 'river'}, {name: 'Tank', srcType: 'tank'}, {name: 'Other', srcType: 'other'}]});

  await prisma.Species.createMany({data :[{name: 'Tilapia', speciesType: 'Tilapia'}, {name: 'Catla', speciesType: 'Catla'}, {name: 'Shrimp', speciesType: 'Shrimp'}, {name: 'Rohu', speciesType: 'Rohu'}, {name: 'Others', speciesType: 'Others'} ]});

  
  await prisma.DeviceTypes.createMany({data: [{ name: 'AQIS Water Quality Sensor', type: 'aqis' }, { name: 'Weather Station', type: 'weather' }, { name: 'Drone Sensor', type: 'drone'  }]});	

<<<<<<< HEAD
  await prisma.SupportSeverityTypes.createMany({data: [{name: 'Low Priority', severityType: 'LOW'}, {name: 'Medium Priority', severityType: 'MEDIUM'}, {name: 'High Priority', severityType: 'HIGH'}, {name: 'Critical Priority', severityType: 'CRITICAL'}]});

  await prisma.SupportStatusTypes.createMany({data: [{name: 'Open Ticket', statusType: 'OPEN'}, {name: 'In Progress', statusType: 'IN_PROGRESS'}, {name: 'Resolved', statusType: 'RESOLVED'}, {name: 'Closed', statusType: 'CLOSED'}]});
=======
  await prisma.UserStatus.createMany({data :[ { statusType: 'INCOMPLETE'}, { statusType: 'REGISTERED'}, {statusType: 'SUSPENDED'}, { statusType: 'BLOCKED'}]});

  await prisma.Plan.createMany({data :[ { 
  name: "Free",
  subscriptionType: "Basic",
  amount: 0,
  maxFarms: 1,
  maxDevices: 3,
  trialPeriod: 0}, {
    name: "₹999/month",
  subscriptionType: "Pro",
  amount: 999.00,
  maxFarms: 999999,
  maxDevices: 999999,
  trialPeriod: 30},  {
    name: "Custom",
  subscriptionType: "Enterprise",
  amount: 0,
  maxFarms: 999999,
  maxDevices: 999999,
  trialPeriod: 30}]});
>>>>>>> b68a674b9936acbb1c3cd102fdbb49a8239fd539

  const roleTypes = [
    { roleType: 'ADMIN', description: 'Administrator with full access' },
    { roleType: 'SUPPORT', description: 'Support staff access' },
    { roleType: 'FARMER-ADMIN', description: 'Admin for a farmer account' },
    { roleType: 'FARM-MANAGER', description: 'Manager role within a farm' },
  ];

  for (const role of roleTypes) {
    await prisma.roleTypes.upsert({
      where: { roleType: role.roleType },
      update: {},
      create: role,
    });
  }

  console.log('Seeded role types.');

  // Step 1: Create users first WITHOUT tenantId
  const dharsan = await prisma.Users.create({
    data: {
      name: 'Dharsan',
      email: 'dharsan@dhya.in',
      password: 'hashed-password-1',
      preferLang: 'en',
      latitude: '0',
      longitude: '0',
      status: 'Active'  // Added status
    },
  });

  const roleuser = await prisma.UserRoles.create({
    data: {
      role: 'FARMER-ADMIN',
      userId: dharsan.id,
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
      status: 'Active'  // Added status
    },
  });

  const userRole = await prisma.UserRoles.create({
    data: {
      role: 'ADMIN',
      userId: admin.id,
    },
  });

  const supportPassword = await bcrypt.hash('support@123', 10);
  const farmerAdminPassword = await bcrypt.hash('farmeradmin@123', 10);

  const supportUser = await prisma.Users.create({
    data: {
      name: 'Support User',
      email: 'support@dhya.in',
      password: supportPassword,
      preferLang: 'en',
      latitude: '0',
      longitude: '0',
      status: 'Active'  // Added status
    },
  });

  await prisma.UserRoles.create({
    data: {
      role: 'SUPPORT',
      userId: supportUser.id,
    },
  });

  const farmerAdminUser = await prisma.Users.create({
    data: {
      name: 'Farmer Admin',
      email: 'farmeradmin@dhya.in',
      password: farmerAdminPassword,
      preferLang: 'en',
      latitude: '0',
      longitude: '0',
      status: 'Active'  // Added status
    },
  });

  await prisma.UserRoles.create({
    data: {
      role: 'FARMER-ADMIN',
      userId: farmerAdminUser.id,
    },
  });

  console.log('✅ Created users: support and farmer-admin');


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
        farmId: farm.id,  // Associate directly with farm instead of pond
        userId: farm.ownerId, // Associate with the farm owner
      }
    });      // Create 24 hours of weather logs for the weather station
    const logsCount = 24;
    const now = new Date('2025-05-23T12:00:00Z'); // Current date
    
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
  
  // Create a unique counter for each farm to ensure pond names are unique
  const farmPondCounters = {};
  
  for (const farm of farms) {
    // Initialize counter for this farm
    farmPondCounters[farm.id] = 1;
    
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
      
      // Use farm ID in the pond name to ensure uniqueness across farms
      pondsToCreate.push({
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
      
      // Increment counter for this farm
      farmPondCounters[farm.id]++;
    }
  }
  
  // Create all ponds in database
  const createdPonds = await Promise.all(
    pondsToCreate.map(pondData => 
      prisma.Ponds.create({ data: pondData })
    )
  );
  
  console.log(`✅ Created ${createdPonds.length} ponds across ${farms.length} farms`);

  // Step 5: Add devices + sensor data
  // Maintain a set of already used device IDs to prevent duplicates
  const usedDeviceIds = new Set();

  for (const pond of createdPonds) {
    // Create 1-2 devices per pond
    const deviceCount = Math.floor(Math.random() * 2) + 1;

      // Get the farm owner's ID for this pond
    const farm = await prisma.Farms.findUnique({
      where: { id: pond.farmId },
      select: { ownerId: true }
    });
    
    for (let i = 1; i <= deviceCount; i++) {
      // Create a unique device ID using pond ID which is guaranteed to be unique
      const deviceId = `device-${pond.id.substring(0, 6)}-${i}`;
      
      // Check if this device ID is already used
      if (usedDeviceIds.has(deviceId)) {
        console.log(`⚠️ Skipping duplicate device ID: ${deviceId}`);
        continue;
      }
      
      // Add to used device IDs set
      usedDeviceIds.add(deviceId);
      
      console.log(deviceId);
      // Create the device
      const device = await prisma.Device.create({
        data: {
          deviceId: deviceId,
          type: 'aqis',
          status: 'active',
          location: 'Underwater',
          pondId: pond.id,
          farmId: pond.farmId,  // Assign to farm
          userId: farm.ownerId, // Assign to farm owner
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
      const now = new Date('2025-05-23T12:00:00Z'); // Current date
      
      for (let j = 0; j < logsCount; j++) {
        const logTime = new Date(now);
        logTime.setHours(now.getHours() - j);
        
        const asqilog = await prisma.AQISLogs.create({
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
            temp_c: asqilog.temp_c, // Fixed: was copying do_mg_l to all fields
            ph: asqilog.ph,
            ammonia: asqilog.ammonia,
            nitrite: asqilog.nitrite,
            nitrate: asqilog.nitrate,
            salinity: asqilog.salinity,
            turbidity: asqilog.turbidity,
            tds: asqilog.tds,
            orp: asqilog.orp,
            chlorine: asqilog.chlorine,
            water_level: asqilog.water_level,
          }
        });
      }
      
      console.log(`✅ Created device ${deviceId} with ${logsCount} logs for pond ${pond.name}`);
    }
  }

  // Create manual logs for each pond
  for (const pond of createdPonds) {    // Create 5 manual logs per pond
    for (let i = 0; i < 5; i++) {
      const logTime = new Date('2025-05-23T12:00:00Z'); // Current date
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
          temp_c: manual.temp_c, // Fixed: was copying do_mg_l to all fields 
          ph: manual.ph,
          ammonia: manual.ammonia,
          nitrite: manual.nitrite,
          nitrate: manual.nitrate,
          salinity: manual.salinity,
          turbidity: manual.turbidity,
          tds: manual.tds,
          orp: manual.orp,
          chlorine: manual.chlorine,
          water_level: manual.water_level,
        }
      });
    }
    console.log(`✅ Created 5 manual logs for pond ${pond.name}`);
  }

  console.log('✅ Multi-tenant seed data inserted successfully.');



// Get a random pond for each farm
// Get a random pond for each farm
const farm1Ponds = createdPonds.filter(pond => pond.farmId === farm1.id);
const farm2Ponds = createdPonds.filter(pond => pond.farmId === farm2.id);

const randomPond1 = farm1Ponds.length > 0 ? farm1Ponds[Math.floor(Math.random() * farm1Ponds.length)] : null;
const randomPond2 = farm2Ponds.length > 0 ? farm2Ponds[Math.floor(Math.random() * farm2Ponds.length)] : null;

// Create notifications according to the schema requirements
const notifications = [
  // User-only notifications (userId is required, farmId and pondId are optional)
  {
    userId: admin.id,
    type: 'alert',
    farmId: null,
    pondId: null,
    notifyType: 'user_alert',
    title: 'Account Security',
    message: 'Please update your password',
    severity: 'high',
    expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours from now
    createdAt: new Date()
  },
  {
    userId: admin.id,
    type: 'info',
    farmId: null,
    pondId: null,
    notifyType: 'user_info',
    title: 'Welcome',
    message: 'Welcome to Dhya Aqua! Complete your profile setup.',
    severity: 'low',
    expiresAt: new Date(Date.now() + 168 * 60 * 60 * 1000), // 7 days from now
    createdAt: new Date()
  },

  // Farm-related notifications (userId is still required)
  {
    userId: admin.id, // Must include userId
    type: 'alert',
    farmId: farm2.id,
    pondId: null,
    notifyType: 'farm_alert',
    title: 'Weather Warning',
    message: 'Heavy rain expected in next 24 hours',
    severity: 'high',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    createdAt: new Date()
  },
  {
    userId: admin.id, // Must include userId
    type: 'info',
    farmId: farm2.id,
    pondId: null,
    notifyType: 'farm_info',
    title: 'Farm Maintenance',
    message: 'Monthly equipment maintenance due',
    severity: 'low',
    expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000), // 3 days from now
    createdAt: new Date()
  },

  // Pond-related notifications (userId is still required)
  ...(randomPond2 ? [
    {
      userId: admin.id, // Must include userId
      type: 'alert',
      farmId: farm2.id, // Added farmId for context
      pondId: randomPond2.id,
      notifyType: 'pond_alert',
      title: 'Water Quality Issue',
      message: 'Ammonia levels are high in Pond B.',
      severity: 'medium',
      expiresAt: new Date(Date.now() + 36 * 60 * 60 * 1000), // 36 hours from now
      createdAt: new Date()
    }
  ] : []),
  
  // Add notifications for dharsan user as well
  {
    userId: dharsan.id,
    type: 'info',
    farmId: farm1.id,
    pondId: randomPond1 ? randomPond1.id : null,
    notifyType: 'farm_info',
    title: 'Feed Schedule Update',
    message: 'Feed schedule has been updated for all ponds',
    severity: 'low',
    expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    createdAt: new Date()
  }
];

// Insert notifications into the database
for (const notification of notifications) {
  try {
    await prisma.Notification.create({
      data: notification
    });
    console.log(`✅ Created notification: ${notification.title}`);
  } catch (error) {
    console.error(`❌ Failed to create notification: ${error.message}`);
    if (error.message.includes('Unknown')) {
      const notificationModel = await prisma.$queryRaw`
        SELECT column_name FROM information_schema.columns 
        WHERE table_name = 'Notification'
      `;
      console.log('Available Notification fields:', notificationModel);
    }
  }
}

const issueDescriptions = [
  'AQIS device showing wrong temperature values.',
  'Unable to view historical data in the dashboard.',
  'Sensor calibration assistance required.',
  'Weather station data seems delayed.',
  'App crashes when opening farm settings.',
  'How do I reset the device manually?',
  'Notification alerts not appearing on dashboard.',
  'Pond data not syncing correctly.',
  'Need help with user roles.',
  'Battery level readings seem incorrect.',
];

const severityLevels = ['LOW', 'MEDIUM', 'HIGH'];

const users = await prisma.Users.findMany({ select: { id: true } });
const farmsAll = await prisma.Farms.findMany({ select: { id: true } });
const pondsAll = await prisma.Ponds.findMany({ select: { id: true } });
const devicesAll = await prisma.Device.findMany({ select: { deviceId: true } });

function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

for (let i = 0; i < issueDescriptions.length; i++) {
  const userId = getRandom(users).id;
  const farmId = getRandom(farmsAll).id;
  const pondId = getRandom(pondsAll).id;
  const deviceId = devicesAll.length > 0 ? getRandom(devicesAll).deviceId : null;

  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = String(currentDate.getMonth() + 1).padStart(2, '0');
  const day = String(currentDate.getDate()).padStart(2, '0');
  const hour = String(currentDate.getHours()).padStart(2, '0');
  const minute = String(currentDate.getMinutes()).padStart(2, '0').slice(0, 2);
  const datePrefix = `${year}${month}${day}${hour}${minute}`;

  const lastTicket = await prisma.support.findFirst({
    where: { ticketno: { startsWith: datePrefix } },
    orderBy: { ticketno: 'desc' },
  });

  const nextTicketNumber = lastTicket
    ? (parseInt(lastTicket.ticketno.slice(-4)) + 1).toString().padStart(4, '0')
    : '0001';

  const ticketno = `${datePrefix}${nextTicketNumber}`;

  await prisma.support.create({
    data: {
      ticketno,
      userId,
      farmId,
      pondId,
      deviceId,
      issue: issueDescriptions[i],
      severity: getRandom(severityLevels),
      status: 'OPEN',
    },
  });

  console.log(`✅ Created support ticket: ${ticketno}`);
}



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