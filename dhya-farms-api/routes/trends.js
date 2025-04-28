import fp from 'fastify-plugin';
import prisma from '../prisma.js';

async function weatherTrendsRoutes(fastify, options) {
  fastify.get('/weatherstationtrends/farm/:farmId', {
    schema: {
      tags: ['WeatherStation'],
      summary: 'Get weather station trends for a farm between two dates',
      params: {
        type: 'object',
        properties: {
          farmId: { type: 'string' },
        },
        required: ['farmId'],
      },
      querystring: {
        type: 'object',
        properties: {
          startDate: { type: 'string', format: 'date' },
          endDate: { type: 'string', format: 'date' },
        },
        required: ['startDate', 'endDate'],
      },
      response: {
        200: {
          type: 'object',
          additionalProperties: {
            type: 'object',
            properties: {
              trends: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    time: { type: 'string' },
                    temp: { type: 'number', nullable: true },
                    humidity: { type: 'number', nullable: true },
                    wind: { type: 'number', nullable: true },
                    rain: { type: 'number', nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { farmId } = request.params;
      const { startDate, endDate } = request.query;

      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return reply.status(400).send({ message: 'Invalid start or end date' });
      }

      // Set full day range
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

          result[log.deviceId].trends.push({
            time: log.createdAt.toISOString().replace('T', ' ').substring(0, 23),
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
    },
  });
}

export default fp(weatherTrendsRoutes);
