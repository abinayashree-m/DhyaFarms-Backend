const prisma = require('../prisma');

// Add new data
async function addSensorData(request, reply) {
  const { deviceId, topic, payload, do: dissolvedO2, ph, temp, recordedAt } = request.body;

  const data = await prisma.sensorData.create({
    data: {
      deviceId,
      topic,
      payload: payload || {},
      do: dissolvedO2,
      ph,
      temp,
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
    }
  });

  reply.code(201).send(data);
}

// Get by device
async function getByDevice(request, reply) {
  const { deviceId } = request.params;

  const data = await prisma.sensorData.findMany({
    where: { deviceId },
    orderBy: { recordedAt: 'desc' },
    take: 10,
  });

  reply.send(data);
}

// Summary (min, max, avg)
async function getSummary(_, reply) {
  const summary = await prisma.$queryRaw`
    SELECT 
      "deviceId",
      MIN("do") AS min_do,
      MAX("do") AS max_do,
      AVG("do") AS avg_do,
      MIN("ph") AS min_ph,
      MAX("ph") AS max_ph,
      AVG("ph") AS avg_ph,
      MIN("temp") AS min_temp,
      MAX("temp") AS max_temp,
      AVG("temp") AS avg_temp
    FROM "SensorData"
    GROUP BY "deviceId"
  `;

  reply.send(summary);
}

module.exports = {
  getLatest: async (_, reply) => {
    const data = await prisma.sensorData.findMany({
      orderBy: { recordedAt: 'desc' },
      take: 10,
    });
    reply.send(data);
  },
  addSensorData,
  getByDevice,
  getSummary,
};