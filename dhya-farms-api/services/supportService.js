const prisma = require('../prisma');

async function createTicket(request, reply) {
  const { deviceId, issue, screenshotUrl, severity } = request.body;

  const ticket = await prisma.supportTicket.create({
    data: {
      deviceId,
      issue,
      screenshotUrl,
      severity
    }
  });

  reply.code(201).send(ticket);
}

module.exports = { createTicket };