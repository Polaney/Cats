const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { getPagination, formatPaginatedResponse, formatPhotoUrl } = require('../utils/helpers');
const { emitNewPhoto, emitPhotoDeleted } = require('../services/socket.service');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/photos — Feed with pagination
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { tag, search, userId, sort } = req.query;

    const where = {};
    if (tag) {
      where.tags = { some: { tag: { name: tag } } };
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (userId) {
      where.userId = userId;
    }

    const orderBy = sort === 'popular'
      ? { likes: { _count: 'desc' } }
      : { createdAt: 'desc' };

    const [photos, total] = await Promise.all([
      prisma.photo.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: { select: { id: true, username: true, displayName: true, avatar: true } },
          tags: { include: { tag: true } },
          _count: { select: { likes: true, comments: true } },
          ...(req.user ? { likes: { where: { userId: req.user.id }, select: { id: true } } } : {}),
        },
      }),
      prisma.photo.count({ where }),
    ]);

    const formatted = photos.map((photo) => ({
      ...photo,
      url: formatPhotoUrl(req, photo.url),
      thumbnail: formatPhotoUrl(req, photo.thumbnail),
      tags: photo.tags.map((pt) => pt.tag),
      isLiked: req.user ? photo.likes?.length > 0 : false,
      likesCount: photo._count.likes,
      commentsCount: photo._count.comments,
      likes: undefined,
      _count: undefined,
    }));

    res.json(formatPaginatedResponse(formatted, total, page, limit));
  } catch (error) {
    console.error('Get photos error:', error);
    res.status(500).json({ error: 'Failed to fetch photos' });
  }
});

// GET /api/photos/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    console.log(`[API GET] /api/photos/${req.params.id}`);
    const photo = await prisma.photo.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatar: true } },
        tags: { include: { tag: true } },
        comments: {
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: {
            user: { select: { id: true, username: true, displayName: true, avatar: true } },
          },
        },
        _count: { select: { likes: true, comments: true } },
        ...(req.user ? { likes: { where: { userId: req.user.id }, select: { id: true } } } : {}),
      },
    });

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    res.json({
      ...photo,
      url: formatPhotoUrl(req, photo.url),
      thumbnail: formatPhotoUrl(req, photo.thumbnail),
      tags: photo.tags.map((pt) => pt.tag),
      isLiked: req.user ? photo.likes?.length > 0 : false,
      likesCount: photo._count.likes,
      commentsCount: photo._count.comments,
      likes: undefined,
      _count: undefined,
    });
  } catch (error) {
    console.error('Get photo error:', error);
    res.status(500).json({ error: 'Failed to fetch photo' });
  }
});

// POST /api/photos — Upload
router.post('/', authenticate, upload.single('photo'), handleUploadError, async (req, res) => {
  try {
    const { title, description, tags } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Photo file is required' });
    }

    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // Get image dimensions
    let width, height;
    try {
      const metadata = await sharp(file.path).metadata();
      width = metadata.width;
      height = metadata.height;
    } catch {}

    // Create thumbnail
    let thumbnailPath = null;
    try {
      const thumbDir = path.join(path.dirname(file.path), 'thumbs');
      fs.mkdirSync(thumbDir, { recursive: true });
      thumbnailPath = path.join(thumbDir, `thumb_${file.filename}`);
      await sharp(file.path).resize(400, 400, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(thumbnailPath);
    } catch (e) {
      console.error('Thumbnail creation failed:', e);
    }

    // Parse tags
    let tagNames = [];
    if (tags) {
      tagNames = typeof tags === 'string' ? tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean) : tags;
    }

    const photo = await prisma.photo.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        url: file.path,
        thumbnail: thumbnailPath,
        width,
        height,
        fileSize: file.size,
        mimeType: file.mimetype,
        userId: req.user.id,
        tags: tagNames.length > 0 ? {
          create: tagNames.map((name) => ({
            tag: { connectOrCreate: { where: { name }, create: { name } } },
          })),
        } : undefined,
      },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatar: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    const formatted = {
      ...photo,
      url: formatPhotoUrl(req, photo.url),
      thumbnail: formatPhotoUrl(req, photo.thumbnail),
      tags: photo.tags.map((pt) => pt.tag),
      isLiked: false,
      likesCount: 0,
      commentsCount: 0,
      _count: undefined,
    };

    emitNewPhoto(formatted);
    res.status(201).json(formatted);
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ error: 'Failed to upload photo' });
  }
});

// DELETE /api/photos/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const photo = await prisma.photo.findUnique({ where: { id: req.params.id } });

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    if (photo.userId !== req.user.id && req.user.role === 'USER') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Delete files
    try {
      if (photo.url && fs.existsSync(photo.url)) fs.unlinkSync(photo.url);
      if (photo.thumbnail && fs.existsSync(photo.thumbnail)) fs.unlinkSync(photo.thumbnail);
    } catch {}

    await prisma.photo.delete({ where: { id: req.params.id } });

    emitPhotoDeleted(req.params.id);
    res.json({ message: 'Photo deleted' });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({ error: 'Failed to delete photo' });
  }
});

module.exports = router;
