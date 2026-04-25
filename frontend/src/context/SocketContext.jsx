import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, store } = useAuth();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [latency, setLatency] = useState(null);

  useEffect(() => {
    const socket = io('/', {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('✅ Socket connected:', socket.id);

      if (user?.id) socket.emit('user_join', { userId: user.id });
      if (store?.id) socket.emit('store_join', { storeId: store.id });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    // Latency measurement
    const pingInterval = setInterval(() => {
      const start = Date.now();
      socket.emit('ping_time');
      socket.once('pong_time', () => setLatency(Date.now() - start));
    }, 10000);

    return () => {
      clearInterval(pingInterval);
      socket.disconnect();
    };
  }, [user?.id, store?.id]);

  const emit = (event, data) => socketRef.current?.emit(event, data);
  const on = (event, cb) => {
    socketRef.current?.on(event, cb);
    return () => socketRef.current?.off(event, cb);
  };
  const off = (event, cb) => socketRef.current?.off(event, cb);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, isConnected, latency, emit, on, off }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
