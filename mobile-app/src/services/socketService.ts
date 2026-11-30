import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from '../api/apiClient';


// Socket.IO URL - use same machine as API
// Android Emulator: 10.0.2.2 (maps to host localhost)
// iOS Emulator: localhost
// Physical Devices: machine's local IP
const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || new URL(API_BASE_URL).origin;

// Singleton socket instance
let socket: Socket | null = null;

// Socket event types matching backend
export enum SocketEvent {
  ReadingNew = 'reading:new',
  MonitoringStatus = 'monitoring:status',
  AlertCreated = 'alert:created',
  AlertCleared = 'alert:cleared',
  DeviceStatus = 'device:status',
  NotificationUpdated = 'notification:updated',
  InitialState = 'initial:state',
}

// Callback type for socket event listeners
type SocketEventCallback = (payload: any) => void;

// List of event listeners (using string keys for flexibility)
const listeners: Map<string, SocketEventCallback[]> = new Map();

// Register a callback for a socket event
export const on = (event: string, callback: SocketEventCallback) => {
  if (!listeners.has(event)) {
    listeners.set(event, []);
  }
  listeners.get(event)!.push(callback);
};

// Notify all listeners for an event
const notifyListeners = (event: string, payload: any) => {
  const eventListeners = listeners.get(event);
  if (eventListeners) {
    eventListeners.forEach((callback) => {
      try {
        callback(payload);
      } catch (e) {
        console.error('Error in socket event listener:', e);
      }
    });
  }
};

// Get the current socket instance
export const getSocket = (): Socket | null => {
  return socket;
};

/**
 * Initialize Socket.IO connection (call once in App.tsx)
 */
export const initSocketIo = (): Socket => {
  if (socket) return socket;

  socket = io(SOCKET_URL, {
    transports: ['polling', 'websocket'],
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    timeout: 20000,
  });

  socket.on('connect', () => {
    console.log('Socket.IO connected:', socket?.id);
  });

  socket.on('connect_error', (err) => {
    console.error('Socket.IO connection error:', err);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket.IO disconnected:', reason);
  });

  // Handle initial state from server
  socket.on('initial:state', (payload: any) => {
    console.log('Received initial state from server', payload);
  });

  // New reading event from ESP32
  socket.on('reading:new', (payload: any) => {
    console.log('New reading received via Socket.IO', payload);
    notifyListeners(SocketEvent.ReadingNew, payload);
  });

  // Monitoring status change
  socket.on('monitoring:status', (payload: any) => {
    console.log('Monitoring status changed', payload);
    notifyListeners(SocketEvent.MonitoringStatus, payload);
  });

  // Alert created
  socket.on('alert:created', (payload: any) => {
    console.log('Alert created', payload);
    notifyListeners(SocketEvent.AlertCreated, payload);
  });

  // Alert cleared
  socket.on('alert:cleared', (payload: any) => {
    console.log('Alert cleared', payload);
    notifyListeners(SocketEvent.AlertCleared, payload);
  });

  // Device status update
  socket.on('device:status', (payload: any) => {
    console.log('Device status updated', payload);
    notifyListeners(SocketEvent.DeviceStatus, payload);
  });

  // Notification updated
  socket.on('notification:updated', (payload: any) => {
    console.log('Notification updated', payload);
    notifyListeners(SocketEvent.NotificationUpdated, payload);
  });

  return socket;
};

/**
 * Emit an event to the server
 * @param event - Socket event name (string)
 * @param data - Data to send
 */
export const emit = (event: string, data: any) => {
  const s = socket;
  if (s && s.connected) {
    s.emit(event, data);
  }
};

/**
 * Check if connected
 */
export const isConnected = (): boolean => {
  return socket?.connected === true;
};

/**
 * Force reconnection
 */
export const forceReconnect = () => {
  const s = socket;
  if (s) {
    s.connect();
  }
};

/**
 * Disconnect the socket
 */
export const disconnect = () => {
  const s = socket;
  if (s) {
    s.disconnect();
    socket = null;
    listeners.clear();
  }
};

/**
 * Hook for receiving Socket.IO events in React components
 * @param events - Event name or array of event names (as strings)
 * @param callback - Function called when event is received (receives payload)
 */
export const useSocketEvents = (
  events: string | string[],
  callback: (payload: any) => void
) => {
  useEffect(() => {
    const eventList = Array.isArray(events) ? events : [events];

    // Register callbacks for each event
    eventList.forEach((event) => {
      on(event, callback);
    });

    // Cleanup on unmount
    return () => {
      eventList.forEach((event) => {
        if (listeners.has(event)) {
          const eventListeners = listeners.get(event);
          if (eventListeners) {
            listeners.set(event, eventListeners.filter((cb) => cb !== callback));
          }
        }
      });
    };
  }, [events, callback]);
};
