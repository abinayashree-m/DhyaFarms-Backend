// File: controllers/hubController.js

import prisma from '../prisma.js';

/**
 * ✅ Get all hubs (with basic metadata)
 */
export async function getAllHubs(request, reply) {
  try {
    const hubs = await prisma.hub.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return hubs;
  } catch (error) {
    request.log.error(error, '❌ Failed to fetch hubs');
    reply.status(500).send({ error: 'Failed to fetch hubs' });
  }
}

/**
 * ✅ Get a single hub by ID
 */
export async function getHubById(request, reply) {
  const { id } = request.params;
  try {
    const hub = await prisma.hub.findUnique({ where: { id } });
    if (!hub) return reply.status(404).send({ error: 'Hub not found' });
    return hub;
  } catch (error) {
    request.log.error(error, '❌ Failed to fetch hub');
    reply.status(500).send({ error: 'Failed to fetch hub' });
  }
}

/**
 * ✅ Register a new hub or update existing one
 * - Called by WebSocket or REST route
 */
export async function registerOrUpdateHub(request, reply) {
  const { hubId, name, location, userId, status, ip, version } = request.body;

  if (!hubId) return reply.code(400).send({ error: 'hubId is required' });

  try {
    const existing = await prisma.hub.findUnique({ where: { hubId } });

    if (existing) {
      const updated = await prisma.hub.update({
        where: { hubId },
        data: {
          name,
          location,
          userId,
          status: status || 'active',
          ip,
          version,
          lastSeenAt: new Date(),
        },
      });
      return reply.code(200).send(updated);
    }

    const created = await prisma.hub.create({
      data: {
        hubId,
        name,
        location,
        userId,
        status: status || 'active',
        ip,
        version,
        lastSeenAt: new Date(),
      },
    });
    return reply.code(201).send(created);
  } catch (error) {
    request.log.error(error, '❌ Failed to register/update hub');
    reply.status(500).send({ error: 'Hub registration failed', details: error.message });
  }
}

/**
 * ✅ Update hub by ID
 */
export async function updateHub(request, reply) {
  const { id } = request.params;
  const { name, location, status, ip, version } = request.body;

  try {
    const updated = await prisma.hub.update({
      where: { id },
      data: {
        name,
        location,
        status,
        ip,
        version,
      },
    });
    return updated;
  } catch (error) {
    request.log.error(error, '❌ Failed to update hub');
    reply.status(500).send({ error: 'Hub update failed', details: error.message });
  }
}

/**
 * ✅ Delete hub by ID
 */
export async function deleteHub(request, reply) {
  const { id } = request.params;

  try {
    await prisma.hub.delete({ where: { id } });
    return reply.send({ message: 'Hub deleted successfully' });
  } catch (error) {
    request.log.error(error, '❌ Failed to delete hub');
    reply.status(500).send({ error: 'Hub deletion failed', details: error.message });
  }
}