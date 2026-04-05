const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');
const { getPagination, formatPaginatedResponse } = require('../utils/helpers');
const fs = require('fs');

const router = express.Router();
const prisma = new PrismaClient();

// All admin routes require ADMIN or MODERATOR role
router.use(authenticate, authorize('ADMIN', 'MODERATOR'));

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [usersCount, photosCount, commentsCount, likesCount] = await Promise.all([
      prisma.user.count(),
      prisma.photo.count(),
      prisma.comment.count(),
      prisma.like.count(),
    ]);

    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, username: true, displayName: true, avatar: true, createdAt: true, role: true },
    });

    res.json({
      stats: { usersCount, photosCount, commentsCount, likesCount },
      recentUsers,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { search, role } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, email: true, username: true, displayName: true,
          avatar: true, role: true, createdAt: true,
          _count: { select: { photos: true, comments: true, likes: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json(formatPaginatedResponse(users, total, page, limit));
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/admin/photos
router.get('/photos', async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [photos, total] = await Promise.all([
      prisma.photo.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatar: true } },
          _count: { select: { likes: true, comments: true } },
        },
      }),
      prisma.photo.count(),
    ]);
    res.json(formatPaginatedResponse(photos, total, page, limit));
  } catch (error) {
    console.error('Admin get photos error:', error);
    res.status(500).json({ error: 'Failed to fetch photos' });
  }
});

// PUT /api/admin/users/:id/role
router.put('/users/:id/role', authorize('ADMIN'), async (req, res) => {
  try {
    const { role } = req.body;
    if (!['USER', 'MODERATOR', 'ADMIN'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
      select: { id: true, username: true, displayName: true, role: true },
    });

    res.json(user);
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: 'Failed to update role' });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', authorize('ADMIN'), async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete yourself' });
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// DELETE /api/admin/photos/:id
router.delete('/photos/:id', async (req, res) => {
  try {
    const photo = await prisma.photo.findUnique({ where: { id: req.params.id } });
    if (!photo) return res.status(404).json({ error: 'Photo not found' });

    try {
      if (photo.url && fs.existsSync(photo.url)) fs.unlinkSync(photo.url);
      if (photo.thumbnail && fs.existsSync(photo.thumbnail)) fs.unlinkSync(photo.thumbnail);
    } catch {}

    await prisma.photo.delete({ where: { id: req.params.id } });
    res.json({ message: 'Photo deleted by admin' });
  } catch (error) {
    console.error('Admin delete photo error:', error);
    res.status(500).json({ error: 'Failed to delete photo' });
  }
});

// DELETE /api/admin/comments/:id
router.delete('/comments/:id', async (req, res) => {
  try {
    await prisma.comment.delete({ where: { id: req.params.id } });
    res.json({ message: 'Comment deleted by admin' });
  } catch (error) {
    console.error('Admin delete comment error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

module.exports = router;
