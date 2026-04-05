const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

let io = null;

const initializeSocket = (server) => {
  const { Server } = require('socket.io');
  const { frontendUrl } = require('../config');

  io = new Server(server, {
    cors: {
      origin: frontendUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Auth middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (token) {
        const decoded = jwt.verify(token, jwtSecret);
        socket.userId = decoded.userId;
      }
      next();
    } catch {
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} (user: ${socket.userId || 'anonymous'})`);

    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.join('feed');

    socket.on('join_photo', (photoId) => {
      socket.join(`photo:${photoId}`);
    });

    socket.on('leave_photo', (photoId) => {
      socket.leave(`photo:${photoId}`);
    });

    socket.on('join_chat', () => {
      socket.join('global_chat');
    });

    socket.on('leave_chat', () => {
      socket.leave('global_chat');
    });

    socket.on('send_chat_message', async (content) => {
      if (!socket.userId || !content || typeof content !== 'string' || !content.trim()) return;

      try {
        const message = await prisma.message.create({
          data: {
            content: content.trim(),
            userId: socket.userId,
          },
          include: {
            user: { select: { id: true, username: true, displayName: true, avatar: true, role: true } },
          },
        });
        io.to('global_chat').emit('chat_message', message);
      } catch (error) {
        console.error('Failed to process chat message:', error);
      }
    });

    socket.on('delete_chat_message', async (messageId) => {
      if (!socket.userId || !messageId) return;

      try {
        const user = await prisma.user.findUnique({ where: { id: socket.userId } });
        if (!user || (user.role !== 'ADMIN' && user.role !== 'MODERATOR')) return;

        await prisma.message.delete({ where: { id: messageId } });
        io.to('global_chat').emit('message_deleted', messageId);
      } catch (error) {
        console.error('Failed to delete chat message:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

const emitPhotoLiked = (photoId, likesCount, likedBy) => {
  if (io) {
    io.to('feed').emit('photo_liked', { photoId, likesCount, likedBy });
    io.to(`photo:${photoId}`).emit('photo_liked', { photoId, likesCount, likedBy });
  }
};

const emitNewComment = (photoId, comment) => {
  if (io) {
    io.to(`photo:${photoId}`).emit('new_comment', { photoId, comment });
    io.to('feed').emit('new_comment', { photoId, commentCount: comment.commentCount });
  }
};

const emitNewPhoto = (photo) => {
  if (io) {
    io.to('feed').emit('new_photo_uploaded', { photo });
  }
};

const emitPhotoDeleted = (photoId) => {
  if (io) {
    io.to('feed').emit('photo_deleted', { photoId });
  }
};

module.exports = {
  initializeSocket,
  getIO,
  emitPhotoLiked,
  emitNewComment,
  emitNewPhoto,
  emitPhotoDeleted,
};
