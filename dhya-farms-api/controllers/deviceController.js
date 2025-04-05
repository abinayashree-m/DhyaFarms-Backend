// File: controllers/deviceController.js

import prisma from '../prisma.js';

/**
 * Fetch all devices along with last seen info
 */
export async function getDevicesWithLastSeen(req, reply) {
  try {
    const devices = await prisma.device.findMany({
      include: {
        LastSeen: true,
        pond: {
          select: {
            name: true,
          },
        },
      },
    });

    const formatted = devices.map((device) => ({
      deviceId: device.deviceId,
      type: device.type,
      status: device.status,
      pondId: device.pondId,
      pondName: device.pond?.name || null,
      lastSeen: device.LastSeen?.lastSeen || null,
      lastData: device.LastSeen?.lastData || null,
      registeredAt: device.createdAt,
    }));

    return reply.send({ success: true, data: formatted });
  } catch (err) {
    req.log.error('❌ Failed to fetch devices:', err);
    return reply.status(500).send({ success: false, message: 'Internal server error' });
  }
}

/**
 * Register a new device (used during device onboarding)
 */
export async function registerDevice(req, reply) {
  const { deviceId, type, pondId, location, metadata = {} } = req.body;

  if (!deviceId || !type || !pondId) {
    return reply.status(400).send({ message: 'deviceId, type, and pondId are required' });
  }

  try {
    const existing = await prisma.device.findUnique({ where: { deviceId } });
    if (existing) {
      return reply.status(409).send({ message: 'Device already registered' });
    }

    const newDevice = await prisma.device.create({
      data: {
        deviceId,
        type,
        pondId,
        location,
        metadata,
        status: 'active',
      },
    });

    return reply.status(201).send({ success: true, device: newDevice });
  } catch (err) {
    req.log.error('❌ Failed to register device:', err);
    return reply.status(500).send({ success: false, message: 'Internal server error' });
  }
}

/**
 * Update device status or location
 */
export async function updateDevice(req, reply) {
  const { deviceId } = req.params;
  const { status, location, pondId } = req.body;

  try {
    const device = await prisma.device.update({
      where: { deviceId },
      data: {
        status,
        location,
        pondId,
      },
    });

    return reply.send({ success: true, device });
  } catch (err) {
    req.log.error(`❌ Failed to update device ${deviceId}:`, err);
    return reply.status(500).send({ success: false, message: 'Update failed' });
  }
}

/**
 * Delete device (soft delete recommended)
 */
export async function deleteDevice(req, reply) {
  const { deviceId } = req.params;

  try {
    await prisma.device.delete({ where: { deviceId } });
    return reply.send({ success: true, message: `Device ${deviceId} deleted` });
  } catch (err) {
    req.log.error(`❌ Failed to delete device ${deviceId}:`, err);
    return reply.status(500).send({ success: false, message: 'Delete failed' });
  }
}