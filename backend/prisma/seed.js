const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@catcloud.com' },
    update: {},
    create: {
      email: 'admin@catcloud.com',
      username: 'admin',
      password: adminPassword,
      displayName: 'CatCloud Admin',
      role: 'ADMIN',
      bio: 'Platform administrator',
    },
  });

  // Create demo users
  const userPassword = await bcrypt.hash('user123', 12);
  const user1 = await prisma.user.upsert({
    where: { email: 'whiskers@catcloud.com' },
    update: {},
    create: {
      email: 'whiskers@catcloud.com',
      username: 'whiskers_lover',
      password: userPassword,
      displayName: 'Whiskers Fan',
      bio: '🐱 Obsessed with cats. Photographer by passion.',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'meow@catcloud.com' },
    update: {},
    create: {
      email: 'meow@catcloud.com',
      username: 'meow_master',
      password: userPassword,
      displayName: 'Meow Master',
      bio: 'Professional cat photographer 📸',
    },
  });

  // Create tags
  const tagNames = ['cute', 'fluffy', 'kitten', 'sleeping', 'playful', 'orange', 'black', 'white', 'tabby', 'persian'];
  const tags = {};
  for (const name of tagNames) {
    tags[name] = await prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // Create demo collections
  await prisma.collection.upsert({
    where: { id: 'col-1' },
    update: {},
    create: {
      id: 'col-1',
      name: 'Cute Kittens',
      description: 'The cutest kittens on the internet',
      userId: user1.id,
      isPublic: true,
    },
  });

  await prisma.collection.upsert({
    where: { id: 'col-2' },
    update: {},
    create: {
      id: 'col-2',
      name: 'Sleepy Cats',
      description: 'Cats in their most peaceful moments',
      userId: user2.id,
      isPublic: true,
    },
  });

  console.log('✅ Seed complete!');
  console.log('👤 Admin: admin@catcloud.com / admin123');
  console.log('👤 User1: whiskers@catcloud.com / user123');
  console.log('👤 User2: meow@catcloud.com / user123');
}

seed()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
