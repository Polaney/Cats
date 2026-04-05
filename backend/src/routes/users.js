const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { optionalAuth } = require('../middleware/auth');
const { formatPhotoUrl } = require('../utils/helpers');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/users/:username
router.get('/:username', optionalAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.params.username },
      select: {
        id: true, username: true, displayName: true, avatar: true, bio: true, createdAt: true,
        _count: { select: { photos: true, likes: true, collections: true } },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get recent photos
    const recentPhotos = await prisma.photo.findMany({
      where: { userId: user.id },
      take: 12,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { likes: true, comments: true } },
        tags: { include: { tag: true } },
      },
    });

    const totalLikesReceived = await prisma.like.count({
      where: { photo: { userId: user.id } },
    });

    res.json({
      ...user,
      photosCount: user._count.photos,
      likesCount: user._count.likes,
      collectionsCount: user._count.collections,
      totalLikesReceived,
      recentPhotos: recentPhotos.map((p) => ({
        ...p,
        url: formatPhotoUrl(req, p.url),
        thumbnail: formatPhotoUrl(req, p.thumbnail),
        tags: p.tags.map((pt) => pt.tag),
        likesCount: p._count.likes,
        commentsCount: p._count.comments,
        _count: undefined,
      })),
      _count: undefined,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
