import { prisma } from '../prisma.js';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const deviceController = {
  async getDevicesWithLastSeen(req, reply) {
    try {
      const devices = await prisma.device.findMany({
        include: {
          LastSeen: true,
        },
      });

      const formatted = devices.map((device) => ({
        deviceId: device.deviceId,
        status: device.status,
        type: device.type,
        pondId: device.pondId,
        lastSeenRaw: device.LastSeen?.lastSeen || null,
        lastSeen: device.LastSeen?.lastSeen
        ? dayjs(device.LastSeen.lastSeen).fromNow()
        : null,
      }));

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      req.log.error(err);
      return reply.status(500).send({ success: false, message: 'Failed to fetch devices' });
    }
  },
};

export default deviceController;