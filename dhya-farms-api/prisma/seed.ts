// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Clear all tables
  await prisma.supportTicket.deleteMany();
  await prisma.sensorData.deleteMany();
  await prisma.device.deleteMany();
  await prisma.pond.deleteMany();
  await prisma.farm.deleteMany();
  await prisma.user.deleteMany();

  // Step 1: Create users first WITHOUT tenantId
  const dharsan = await prisma.user.create({
    data: {
      name: 'Dharsan',
      email: 'dharsan@dhya.in',
      password: 'hashed-password-1',
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@dhya.in',
      password: 'hashed-password-2',
    },
  });

  // Step 2: Create farms with correct ownerId
  const farm1 = await prisma.farm.create({
    data: {
      name: 'Dhya Aqua South',
      location: 'Coimbatore',
      ownerId: dharsan.id,
    },
  });

  const farm2 = await prisma.farm.create({
    data: {
      name: 'Dhya Aqua North',
      location: 'Erode',
      ownerId: admin.id,
    },
  });

  // Step 3: Update tenantId for users
  await prisma.user.update({
    where: { id: dharsan.id },
    data: { tenantId: farm1.id },
  });

  await prisma.user.update({
    where: { id: admin.id },
    data: { tenantId: farm2.id },
  });

  // Step 4: Create ponds
  const [pond1, pond2] = await Promise.all([
    prisma.pond.create({ data: { name: 'Pond A1', farmId: farm1.id } }),
    prisma.pond.create({ data: { name: 'Pond A2', farmId: farm1.id } }),
  ]);

  const [pond3, pond4] = await Promise.all([
    prisma.pond.create({ data: { name: 'Pond B1', farmId: farm2.id } }),
    prisma.pond.create({ data: { name: 'Pond B2', farmId: farm2.id } }),
  ]);

  // Step 5: Add devices + sensor data
  const createDeviceWithSensorData = async (pondId: string, deviceId: string) => {
    const device = await prisma.device.create({
      data: {
        deviceId,
        type: 'sensor',
        status: 'active',
        location: 'Underwater',
        pondId,
      },
    });

    const sensorData = Array.from({ length: 10 }).map(() => ({
      deviceId: device.deviceId,
      topic: `dhya/farm/${pondId}/device/${device.deviceId}/data`,
      payload: {},
      do: parseFloat((Math.random() * 4 + 4).toFixed(2)),
      ph: parseFloat((Math.random() * 1.5 + 6.5).toFixed(2)),
      temp: parseFloat((Math.random() * 5 + 25).toFixed(2)),
    }));

    await prisma.sensorData.createMany({ data: sensorData });

    await prisma.supportTicket.create({
      data: {
        deviceId: device.deviceId,
        issue: 'Sensor needs calibration',
        severity: 'low',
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

main()
  .catch((e) => {
    console.error('❌ Error seeding data:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());