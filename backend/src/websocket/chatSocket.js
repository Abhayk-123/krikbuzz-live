
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

function setupChatSocket(io) {
  const chatIo = io.of("/chat");

  // Authenticate chat connections
  chatIo.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
socket.user = decoded;
      next();

    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  chatIo.on("connection", (socket) => {

    console.log(
      "Authenticated chat user connected:",
      socket.user.id
    );

    // Join match chat room
    socket.on("join_match", async ({ matchId }) => {
      try {
        if (
          typeof matchId !== "string" ||
          !matchId.trim() ||
          matchId.length > 200
        ) {
          return socket.emit("chat_error", {
            message: "Invalid match ID"
          });
        }

        
const room = `match_${matchId}`;

await socket.join(room);


        const result = await pool.query(
          `SELECT
              cm.id,
              cm.user_id,
              u.name AS username,
              cm.match_id,
              cm.message,
              cm.created_at
           FROM chat_messages cm
           JOIN users u ON u.id = cm.user_id
           WHERE cm.match_id = $1
             AND (
               cm.moderation_status IS NULL
               OR cm.moderation_status = 'approved'
             )
           ORDER BY cm.created_at DESC
           LIMIT 50`,
          [matchId]
        );

        socket.emit("chat_history", {
          matchId,
          messages: result.rows.reverse()
        });

      } catch (error) {
        console.error("Chat history error:", error.message);

        socket.emit("chat_error", {
          message: "Unable to load chat history"
        });
      }
    });

    // Send chat message
    socket.on("send_message", async ({ matchId, message }) => {
      try {
        if (
          typeof matchId !== "string" ||
          !matchId.trim() ||
          matchId.length > 200
        ) {
          return socket.emit("chat_error", {
            message: "Invalid match ID"
          });
        }

        if (
          typeof message !== "string" ||
          !message.trim() ||
          message.trim().length > 1000
        ) {
          return socket.emit("chat_error", {
            message: "Message must contain 1–1000 characters"
          });
        }

        const room = `match_${matchId}`;

        if (!socket.rooms.has(room)) {
          return socket.emit("chat_error", {
            message: "Join the match chat before sending messages"
          });
        }

        const result = await pool.query(
          `INSERT INTO chat_messages
             (user_id, match_id, message, moderation_status)
           VALUES ($1, $2, $3, 'approved')
           RETURNING id, user_id, match_id, message, created_at`,
          [socket.user.id, matchId, message.trim()]
        );

        const userResult = await pool.query(
          "SELECT name FROM users WHERE id = $1",
          [socket.user.id]
        );

        const chatMessage = {
          ...result.rows[0],
          username: userResult.rows[0]?.name || "User"
        };

        chatIo.to(room).emit("new_message", chatMessage);

      } catch (error) {
        console.error("Send chat message error:", error.message);

        socket.emit("chat_error", {
          message: "Unable to send message"
        });
      }
    });

  });
}

module.exports = setupChatSocket;
