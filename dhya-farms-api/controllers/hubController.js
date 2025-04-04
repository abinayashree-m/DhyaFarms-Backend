// File: controllers/hubController.js
import { registerHub, recordHeartbeat } from '../services/hubService.js';
import { processSyncDump } from '../services/syncService.js';
import prisma from '../prisma.js';

/**
 * POST /api/hub/register
 */
export async function registerHandler(req, reply) {
  const { hubCode, version, ipAddress, metadata = {} } = req.body;
  const apiKey = req.headers.authorization?.replace('Bearer ', '');

  if (!apiKey) {
    return reply.status(401).send({ message: 'Missing or invalid API key' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { apiKey } });
    if (!user) return reply.status(400).send({ message: 'Invalid API key' });

    const existingFarm = await prisma.farm.findFirst({ where: { ownerId: user.id } });
    if (!existingFarm) return reply.status(400).send({ message: 'No farm linked to this user' });

    const hub = await prisma.hub.upsert({
      where: { hubCode },
      update: { version, ipAddress, metadata, registered: true, updatedAt: new Date() },
      create: {
        hubCode,
        apiKey,
        version,
        ipAddress,
        metadata,
        registered: true,
        farmId: existingFarm.id,
      },
    });

    return reply.send({ message: 'Hub registered successfully', hub });
  } catch (error) {
    req.log.error(error, '❌ Hub registration failed');
    return reply.status(500).send({ message: 'Hub registration failed' });
  }
}

/**
 * POST /api/hub/heartbeat
 */
export async function heartbeatHandler(req, reply) {
  try {
    const { hubCode, status, connectedDevices, ip } = req.body;

    const result = await recordHeartbeat({ hubCode, status, connectedDevices, ip });

    reply.code(200).send({
      message: '📡 Heartbeat received',
      data: result,
    });
  } catch (err) {
    req.log.error('❌ Heartbeat processing failed:', err);
    reply.code(500).send({ error: 'Failed to process heartbeat', details: err.message });
  }
}

/**
 * POST /api/hub/upload
 */
export async function uploadHandler(req, reply) {
  const apiKey = req.headers.authorization?.replace('Bearer ', '');
  if (!apiKey) return reply.status(401).send({ error: 'Unauthorized - Missing API Key' });

  try {
    const user = await prisma.user.findUnique({ where: { apiKey } });
    if (!user) return reply.status(403).send({ error: 'Forbidden - Invalid API Key' });

    const { hubId, type, records, timestamp } = req.body;
    if (!hubId || !type || !records || !Array.isArray(records)) {
      return reply.status(400).send({ error: 'Invalid payload structure' });
    }

    const result = await processSyncDump({
      hub_id: hubId,
      timestamp,
      type,
      records,
      userId: user.id,
    });

    reply.code(200).send({
      message: `🗂️ Synced ${result.processed} ${type} entries from ${hubId}`,
      stats: result,
    });
  } catch (err) {
    req.log.error('❌ Data sync failed:', err);
    reply.code(500).send({ error: 'Failed to sync data', details: err.message });
  }
}