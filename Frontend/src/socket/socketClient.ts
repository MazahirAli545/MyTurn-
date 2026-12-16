import { io, type Socket } from 'socket.io-client';
import { config } from '../config/env';

// Socket.IO client foundation. Establishes a single shared connection; room
// joins, snapshot reconciliation, and event handling are added with the queue
// feature. No business events are wired here.
let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(config.socketUrl, {
      path: '/realtime',
      autoConnect: false,
      transports: ['websocket'],
    });
  }
  return socket;
}
