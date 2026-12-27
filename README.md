 
# 🏏 Krikbuzz Live

**A Full-Stack Cricket Platform with AI-Powered Match Insights**

Krikbuzz Live is a full-stack cricket application designed to bring cricket fans closer to the game through match information, predictions, real-time communication, and AI-powered cricket insights.

## 🚀 Features

- **Cricket Match Updates:** Fetches cricket match information through a cricket data API.
- **Match Scorecards:** View match scores, batting and bowling statistics.
- **Match Predictions:** Submit over-wise run predictions and earn points.
- **Leaderboard:** Compare player rankings based on prediction points.
- **Admin Dashboard:** Admin can submit actual over results and manage prediction scoring.
- **Match Chat:** Real-time match-specific communication using Socket.IO.
- **AI Cricket Commentary:** Generate AI-powered cricket commentary using Groq.
- **Ask Match AI:** Ask questions about match information and receive AI-generated answers.
- **User Authentication:** Secure registration and login using JWT and password hashing.
- **PostgreSQL Database:** Store users, matches, predictions, chat messages, and results.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcryptjs |
| Real-time Communication | Socket.IO |
| AI Integration | Groq API |
| Cricket Data | OpenCricket API |
| Development Tools | VS Code, Git, GitHub |

## 🏗️ Project Architecture

```text
krikbuzz-live/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── websocket/
│   │   └── server.js
│   │
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── socket.js
│   │   └── chatSocket.js
│   │
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Abhayk-123/krikbuzz-live.git
```

```bash
cd krikbuzz-live
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
GROQ_API_KEY=your_groq_api_key
CRICKET_API_BASE_URL=https://opencricketapi.com
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

http://localhost:5173

## 🔐 Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based admin authorization.
- Environment variables for sensitive credentials.
- Protected API routes.
- Input validation for predictions and chat messages.

**Important:** Never upload your `.env` file or API keys to GitHub.

## 📡 API and Data Availability

Krikbuzz Live uses OpenCricket API for cricket data.

The currently configured Starter API plan provides match summaries and scorecards. Genuine live scores and ball-by-ball delivery access require a higher API subscription.

## 🎯 Project Objectives

- Build a complete full-stack sports application.
- Implement real-time communication using WebSockets.
- Integrate AI into cricket-related user experiences.
- Develop a prediction and leaderboard system.
- Implement secure authentication and admin authorization.
- Work with relational database design and REST APIs.

## 🔮 Future Improvements

- Genuine live ball-by-ball updates with an appropriate API plan.
- Online deployment and cloud hosting.
- Improved AI match analysis.
- Enhanced prediction analytics.
- Mobile-responsive user experience.

## 👨‍💻 Developer

**Abhay Kumar**

B.Tech – Information Technology  
National Institute of Technology, Srinagar

GitHub: https://github.com/Abhayk-123

---

⭐ If you find this project interesting, consider giving the repository a star!