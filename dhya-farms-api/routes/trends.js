import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const weatherTrends = async (fastify, options) => {
  fastify.get('/weatherstationtrends/:farmId/:startDate/:endDate', async (request, reply) => {
    const { farmId, startDate, endDate } = request.params;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return reply.status(400).send({ message: 'Invalid start or end date' });
    }

    // Include full days
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    try {
      const logs = await prisma.weatherLog.findMany({
        where: {
          farmId,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
        orderBy: [
          { deviceId: 'asc' },
          { createdAt: 'asc' },
        ],
        select: {
          deviceId: true,
          createdAt: true,

          air_temp_c: true,
          humidity_percent: true,
          wind_speed_mps: true,
          rainfall_mm: true,
        },
      });

      if (logs.length === 0) {
        return reply.status(404).send({ message: 'No data found for the given farm and date range' });
      }

      const result = {};

      logs.forEach((log) => {
        if (!result[log.deviceId]) {
          result[log.deviceId] = { trends: [] };
        }

        // Use raw ISO string format for timestamp
        result[log.deviceId].trends.push({
          time: log.createdAt.toISOString().replace('T', ' ').substring(0, 23), // e.g., "2025-04-24 07:32:17.238"
          temp: log.air_temp_c,
          humidity: log.humidity_percent,
          wind: log.wind_speed_mps,
          rain: log.rainfall_mm,
        });
      });

      return reply.send(result);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: 'Internal server error' });
    }
  });
};

export default weatherTrends;
 