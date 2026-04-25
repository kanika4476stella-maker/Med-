const Store = require('../models/Store');

const initSocketHandlers = (io) => {
  // Track connected stores
  const connectedStores = new Map(); // storeId -> socketId
  const connectedUsers = new Map();  // userId -> socketId

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Store joins their room
    socket.on('store_join', async (data) => {
      const { storeId, token } = data;
      if (!storeId) return;

      socket.join(`store_${storeId}`);
      connectedStores.set(storeId, socket.id);

      // Update store's socketId in DB
      try {
        await Store.findByIdAndUpdate(storeId, {
          socketId: socket.id,
          isOnline: true,
        });
        console.log(`🏪 Store ${storeId} is now online`);
      } catch (err) {
        console.error('Failed to update store socket:', err.message);
      }

      // Broadcast to all users that this store is now online
      io.emit('store_status_update', { storeId, isOnline: true });

      socket.emit('store_joined', { storeId, socketId: socket.id });
    });

    // User joins their room
    socket.on('user_join', (data) => {
      const { userId } = data;
      if (!userId) return;

      socket.join(`user_${userId}`);
      connectedUsers.set(userId, socket.id);
      console.log(`👤 User ${userId} joined`);

      socket.emit('user_joined', { userId, socketId: socket.id });
    });

    // Store updates availability status
    socket.on('store_availability', async (data) => {
      const { storeId, isOpen } = data;
      try {
        await Store.findByIdAndUpdate(storeId, { isOpen });
        io.emit('store_status_update', { storeId, isOpen });
      } catch (err) {
        console.error('Failed to update store availability:', err.message);
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);

      // Find which store this was
      for (const [storeId, socketId] of connectedStores.entries()) {
        if (socketId === socket.id) {
          connectedStores.delete(storeId);
          try {
            await Store.findByIdAndUpdate(storeId, {
              socketId: null,
              isOnline: false,
            });
            io.emit('store_status_update', { storeId, isOnline: false });
            console.log(`🏪 Store ${storeId} went offline`);
          } catch (err) {
            console.error('Failed to update store offline status:', err.message);
          }
          break;
        }
      }

      // Clean up users
      for (const [userId, socketId] of connectedUsers.entries()) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          break;
        }
      }
    });

    // Ping/pong for latency measurement
    socket.on('ping_time', () => {
      socket.emit('pong_time', Date.now());
    });
  });

  return { connectedStores, connectedUsers };
};

module.exports = { initSocketHandlers };
