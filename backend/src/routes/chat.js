const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { optionalAuth, authenticate } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { getIO } = require('../services/socket.service');

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/chat/upload - Upload file and send as chat message
router.post('/upload', authenticate, upload.single('photo'), handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const imageUrl = `/uploads/${req.user.id}/${req.file.filename}`;
    const content = req.body.content || '';

    const message = await prisma.message.create({
      data: {
        content: content.trim() || null,
        imageUrl: imageUrl,
        userId: req.user.id,
      },
      include: {
        user: {
          select: { id: true, username: true, displayName: true, avatar: true, role: true }
        }
      }
    });

    try {
      const io = getIO();
      io.to('global_chat').emit('chat_message', message);
    } catch (ioError) {
      console.warn('Socket error on chat upload:', ioError);
    }

    res.status(201).json(message);
  } catch (error) {
    console.error('Chat upload error:', error);
    res.status(500).json({ error: 'Failed to upload chat file' });
  }
});

// GET /api/chat - Get chat history
router.get('/', optionalAuth, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    
    // Fetch latest messages order by descending, but we will return them ascending
    // so the client sees them in chronological order.
    const messages = await prisma.message.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
            role: true,
          }
        }
      }
    });

    res.json(messages.reverse());
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

module.exports = router;
