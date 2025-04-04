// services/hubService.js

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Register or update a Hub
 * @param {Object} params
 * @param {string} params.hub_id
 * @param {string} [params.version]
 * @param {string} [params.ip_address]
 * @param {object} [params.metadata]
 */
export async function registerHub({ hub_id, version, ip_address, metadata }) {
    if (!hub_id) throw new Error('hub_id is required');
  
    return prisma.hub.upsert({
      where: { hubCode: hub_id },
      update: {
        version: version ?? undefined,
        ipAddress: ip_address ?? undefined,
        metadata: metadata ?? undefined,
        registered: true,
        updatedAt: new Date(),
      },
      create: {
        hubCode: hub_id,
        version: version ?? undefined,
        ipAddress: ip_address ?? undefined,
        metadata: metadata ?? undefined,
        registered: true,
        apiKey: process.env.CLOUD_API_KEY || 'default-secret',
  
        // ✅ NEW: create or connect farm (adjust farmCode if dynamic)
        farm: {
          connectOrCreate: {
            where: { farmCode: 'default-farm' },
            create: {
              farmCode: 'default-farm',
              name: 'Default Farm',
              location: metadata?.location || 'unknown',
            },
          },
        },
      },
    });
  }

/**
 * Record a heartbeat signal from a Hub
 * @param {Object} params
 * @param {string} params.hub_id
 * @param {string | Date} params.timestamp
 * @param {object} params.metrics
 */
export async function recordHeartbeat({ hub_id, timestamp, metrics }) {
  if (!hub_id) {
    throw new Error('hub_id is required for recording heartbeat');
  }

  return prisma.hub.update({
    where: { hubCode: hub_id },
    data: {
      lastHeartbeat: new Date(timestamp),
      lastMetrics: metrics,
    },
  });
}

/**
 * Save a batch of raw logs (5-min window)
 * @param {Object} params
 * @param {string} params.hub_id
 * @param {string | Date} params.timestamp
 * @param {Array} params.batch
 */
export async function uploadBatch({ hub_id, timestamp, batch }) {
  if (!Array.isArray(batch) || batch.length === 0) {
    throw new Error('Empty or invalid batch data');
  }

  const inserts = batch.map((entry) =>
    prisma.rawLog.create({
      data: {
        deviceId: entry.device_id,
        topic: `dhya/sync/${hub_id}/${entry.type}/${entry.device_id}`,
        rawPayload: entry,
        timestamp: new Date(entry.timestamp),
      },
    })
  );

  return Promise.all(inserts);
}