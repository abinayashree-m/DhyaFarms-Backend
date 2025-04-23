const prisma = require('../prisma');

async function createTicket(request, reply) {
  const { deviceId, issue, screenshotUrl, severity, userId } = request.body;

  const ticket = await prisma.support.create({
    data: {
      deviceId,
      issue,
      screenshotUrl,
      severity,
      userId, // <-- Added userId here
    },
  });

  reply.code(201).send(ticket);
}

module.exports = { createTicket };
