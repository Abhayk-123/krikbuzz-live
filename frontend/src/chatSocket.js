import { io } from "socket.io-client";

const chatSocket = io("http://127.0.0.1:5000/chat", {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000
});

export default chatSocket;