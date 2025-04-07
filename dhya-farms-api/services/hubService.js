// File: services/hubService.js

import prisma from '../prisma.js';

/**
 * Get all registered hubs
 */
export async function getAllHubsService() {
  return await prisma.hub.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      farm: true,
    },
  });
}

/**
 * Get a single hub by internal ID
 */
export async function getHubByIdService(id) {
  return await prisma.hub.findUnique({
    where: { id },
    include: {
      farm: true,
    },
  });
}

/**
 * Register or update a hub (used during MQTT/WebSocket provisioning)
 */
export async function registerOrUpdateHubService({
  hubCode,
  apiKey,
  farmId,
  version,
  ipAddress,
  metadata,
  metrics,
}) {
  const now = new Date();

  return await prisma.hub.upsert({
    where: { hubCode },
    create: {
      hubCode,
      apiKey,
      farmId,
      version,
      ipAddress,
      metadata,
      lastHeartbeat: now,
      lastMetrics: metrics || {},
      registered: true,
    },
    update: {
      version,
      ipAddress,
      metadata,
      lastHeartbeat: now,
      lastMetrics: metrics || {},
      registered: true,
    },
  });
}

/**
 * Update hub fields (from dashboard or diagnostics)
 */
export async function updateHubService(id, data) {
  return await prisma.hub.update({
    where: { id },
    data: {
      ...data,
      updatedAt: new Date(),
    },
  });
}

/**
 * Update heartbeat timestamp only
 */
export async function updateHeartbeatService(hubCode, metrics = {}) {
  return await prisma.hub.update({
    where: { hubCode },
    data: {
      lastHeartbeat: new Date(),
      lastMetrics: metrics,
    },
  });
}

/**
 * Delete a hub by internal ID
 */
export async function deleteHubService(id) {
  return await prisma.hub.delete({
    where: { id },
  });
}