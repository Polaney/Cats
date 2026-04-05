const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');
const { emitPhotoLiked } = require('../services/socket.service');

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/likes/:photoId — Toggle like
router.post('/:photoId', authenticate, async (req, res) => {
  try {
    const { photoId } = req.params;
    const userId = req.user.id;

    const photo = await prisma.photo.findUnique({ where: { id: photoId } });
    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    const existingLike = await prisma.like.findUnique({
      where: { userId_photoId: { userId, photoId } },
    });

    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
    } else {
      await prisma.like.create({ data: { userId, photoId } });
    }

    const likesCount = await prisma.like.count({ where: { photoId } });
    const isLiked = !existingLike;

    emitPhotoLiked(photoId, likesCount, {
      userId,
      username: req.user.username,
      isLiked,
    });

    res.json({ isLiked, likesCount });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

// GET /api/likes/:photoId — Check if liked
router.get('/:photoId', authenticate, async (req, res) => {
  try {
    const { photoId } = req.params;
    const like = await prisma.like.findUnique({
      where: { userId_photoId: { userId: req.user.id, photoId } },
    });
    const likesCount = await prisma.like.count({ where: { photoId } });
    res.json({ isLiked: !!like, likesCount });
  } catch (error) {
    console.error('Check like error:', error);
    res.status(500).json({ error: 'Failed to check like status' });
  }
});

module.exports = router;
