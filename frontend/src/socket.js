
import { io } from "socket.io-client";

const BACKEND_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const socket = io(BACKEND_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

export default socket;
