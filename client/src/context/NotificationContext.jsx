import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api, { API_BASE } from '../lib/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [toasts, setToasts] = useState([]);
  const socketRef = useRef(null);

  const pushToast = useCallback((toast) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, ...toast }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  const refresh = useCallback(async () => {
    const res = await api.get('/notifications');
    setItems(res.data.items);
    setUnread(res.data.unread);
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    refresh().catch(() => {});

    // Live alerts: Socket.io pushes to this user's private room.
    const socket = io(API_BASE || undefined, { auth: { token: localStorage.getItem('c360_token') } });
    socket.on('notification', (n) => {
      setItems((list) => [n, ...list].slice(0, 30));
      setUnread((u) => u + 1);
      pushToast({ title: n.title, message: n.message, link: n.link });
    });
    socketRef.current = socket;
    return () => socket.disconnect();
  }, [user, refresh, pushToast]);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setItems((list) => list.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };

  return (
    <NotificationContext.Provider value={{ items, unread, refresh, markRead, markAllRead, toasts, pushToast }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
