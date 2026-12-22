
import { io } from "socket.io-client";

const socket = io("http://127.0.0.1:5000", {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

export default socket;
