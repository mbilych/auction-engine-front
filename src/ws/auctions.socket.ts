import { io, Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_API_URL || 'http://localhost:8555';

export const socket: Socket = io(WS_URL, {
  autoConnect: false,
});
