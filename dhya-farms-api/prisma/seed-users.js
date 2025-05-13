// Add these lines after creating the admin user in seed.js

// Create support user
const supportUser = await prisma.Users.create({
  data: {
    name: 'Support Team',
    email: 'support@dhya.in',
    password: hashedPassword,
    preferLang: 'en',
    latitude: '0',
    longitude: '0',
  },
});

const supportRole = await prisma.UserRoles.create({
  data: {
    role: 'support',
    userId: supportUser.id,
  },
});

// Create farmer-admin user
const farmerAdmin = await prisma.Users.create({
  data: {
    name: 'Farmer Admin',
    email: 'farmeradmin@dhya.in',
    password: hashedPassword,
    preferLang: 'en',
    latitude: '0',
    longitude: '0',
  },
});

const farmerAdminRole = await prisma.UserRoles.create({
  data: {
    role: 'farmer-admin',
    userId: farmerAdmin.id,
  },
});

// Update tenantId for new users
await prisma.Users.update({
  where: { id: supportUser.id },
  data: { tenantId: farm1.id },
});

await prisma.Users.update({
  where: { id: farmerAdmin.id },
  data: { tenantId: farm2.id },
});