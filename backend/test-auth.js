const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const photo = await prisma.photo.findUnique({
    where: { id: 'a7eab6cb-8729-4e7c-b7f3-e19a6caf36f2' },
    include: {
      user: { select: { id: true, username: true, displayName: true, avatar: true } },
      tags: { include: { tag: true } },
      comments: { orderBy: { createdAt: 'desc' }, take: 50 },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: 'bfdf3eb2-13a4-41c9-839e-ee3b1fedc911' }, select: { id: true } }
    }
  });
  console.log(photo);
}
main().catch(console.error).finally(() => prisma.$disconnect());
