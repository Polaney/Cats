const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { getPagination, formatPaginatedResponse, formatPhotoUrl } = require('../utils/helpers');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/collections — List user collections
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { userId } = req.query;

    const where = userId ? { userId, isPublic: true } : { isPublic: true };
    if (req.user && userId === req.user.id) {
      delete where.isPublic;
    }

    const [collections, total] = await Promise.all([
      prisma.collection.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatar: true } },
          _count: { select: { photos: true } },
          photos: {
            take: 4,
            orderBy: { addedAt: 'desc' },
            include: { photo: { select: { url: true, thumbnail: true } } },
          },
        },
      }),
      prisma.collection.count({ where }),
    ]);

    const formatted = collections.map((c) => ({
      ...c,
      photosCount: c._count.photos,
      previews: c.photos.map((cp) => formatPhotoUrl(req, cp.photo.thumbnail || cp.photo.url)),
      photos: undefined,
      _count: undefined,
    }));

    res.json(formatPaginatedResponse(formatted, total, page, limit));
  } catch (error) {
    console.error('Get collections error:', error);
    res.status(500).json({ error: 'Failed to fetch collections' });
  }
});

// GET /api/collections/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const collection = await prisma.collection.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatar: true } },
        photos: {
          orderBy: { addedAt: 'desc' },
          include: {
            photo: {
              include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                _count: { select: { likes: true, comments: true } },
              },
            },
          },
        },
      },
    });

    if (!collection) {
      return res.status(404).json({ error: 'Collection not found' });
    }

    if (!collection.isPublic && (!req.user || req.user.id !== collection.userId)) {
      return res.status(403).json({ error: 'This collection is private' });
    }

    const formatted = {
      ...collection,
      photos: collection.photos.map((cp) => ({
        ...cp.photo,
        url: formatPhotoUrl(req, cp.photo.url),
        thumbnail: formatPhotoUrl(req, cp.photo.thumbnail),
        addedAt: cp.addedAt,
        likesCount: cp.photo._count.likes,
        commentsCount: cp.photo._count.comments,
        _count: undefined,
      })),
    };

    res.json(formatted);
  } catch (error) {
    console.error('Get collection error:', error);
    res.status(500).json({ error: 'Failed to fetch collection' });
  }
});

// POST /api/collections
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Collection name is required' });
    }

    const collection = await prisma.collection.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        isPublic: isPublic !== false,
        userId: req.user.id,
      },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatar: true } },
        _count: { select: { photos: true } },
      },
    });

    res.status(201).json({ ...collection, photosCount: 0 });
  } catch (error) {
    console.error('Create collection error:', error);
    res.status(500).json({ error: 'Failed to create collection' });
  }
});

// POST /api/collections/:id/photos — Add photo to collection
router.post('/:id/photos', authenticate, async (req, res) => {
  try {
    const { photoId } = req.body;
    const collection = await prisma.collection.findUnique({ where: { id: req.params.id } });

    if (!collection) return res.status(404).json({ error: 'Collection not found' });
    if (collection.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    await prisma.collectionPhoto.create({
      data: { collectionId: req.params.id, photoId },
    });

    res.status(201).json({ message: 'Photo added to collection' });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Photo already in collection' });
    }
    console.error('Add to collection error:', error);
    res.status(500).json({ error: 'Failed to add photo' });
  }
});

// DELETE /api/collections/:id/photos/:photoId
router.delete('/:id/photos/:photoId', authenticate, async (req, res) => {
  try {
    const collection = await prisma.collection.findUnique({ where: { id: req.params.id } });
    if (!collection) return res.status(404).json({ error: 'Collection not found' });
    if (collection.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    await prisma.collectionPhoto.delete({
      where: { collectionId_photoId: { collectionId: req.params.id, photoId: req.params.photoId } },
    });

    res.json({ message: 'Photo removed from collection' });
  } catch (error) {
    console.error('Remove from collection error:', error);
    res.status(500).json({ error: 'Failed to remove photo' });
  }
});

// DELETE /api/collections/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const collection = await prisma.collection.findUnique({ where: { id: req.params.id } });
    if (!collection) return res.status(404).json({ error: 'Collection not found' });
    if (collection.userId !== req.user.id && req.user.role === 'USER') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.collection.delete({ where: { id: req.params.id } });
    res.json({ message: 'Collection deleted' });
  } catch (error) {
    console.error('Delete collection error:', error);
    res.status(500).json({ error: 'Failed to delete collection' });
  }
});

module.exports = router;
