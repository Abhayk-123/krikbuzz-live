
import { useEffect, useState } from "react";
import "./App.css";
import socket from "./socket";
import chatSocket from "./chatSocket";

function App() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMatch, setSelectedMatch] = useState(null);
  const [scorecard, setScorecard] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
const [deliveriesLoading, setDeliveriesLoading] = useState(false);
const [deliveriesError, setDeliveriesError] = useState("");
// Match chat states
const [chatMessages, setChatMessages] = useState([]);
const [chatInput, setChatInput] = useState("");
const [chatLoading, setChatLoading] = useState(false);
const [chatError, setChatError] = useState("");
const [chatSending, setChatSending] = useState(false); 
// Ask Match AI states
const [aiQuestion, setAiQuestion] = useState("");
const [aiAnswer, setAiAnswer] = useState("");
const [aiError, setAiError] = useState("");
const [aiLoading, setAiLoading] = useState(false);
// AI Commentary states
const [commentary, setCommentary] = useState("");
const [commentaryError, setCommentaryError] = useState("");
const [commentaryLoading, setCommentaryLoading] = useState(false);

// Prediction states
const [predictionMatch, setPredictionMatch] = useState("");
const [predictionInnings, setPredictionInnings] = useState(1);
const [predictionOver, setPredictionOver] = useState(1);
const [predictionBucket, setPredictionBucket] = useState("0-5");
const [predictionMessage, setPredictionMessage] = useState("");
const [predictionError, setPredictionError] = useState("");
const [predictionLoading, setPredictionLoading] = useState(false);
 
const [myPredictions, setMyPredictions] = useState([]);
// Admin dashboard states
const [adminMatch, setAdminMatch] = useState("");
const [adminInnings, setAdminInnings] = useState(1);
const [adminOver, setAdminOver] = useState(1);
const [adminRuns, setAdminRuns] = useState("");
const [adminMessage, setAdminMessage] = useState("");
const [adminError, setAdminError] = useState("");
const [adminLoading, setAdminLoading] = useState(false);

// Leaderboard states
const [leaderboard, setLeaderboard] = useState([]);
const [leaderboardLoading, setLeaderboardLoading] = useState(false);
const [leaderboardError, setLeaderboardError] = useState("");
const [historyLoading, setHistoryLoading] = useState(false);
const [historyError, setHistoryError] = useState("");
const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Authentication states
  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem("krikbuzz_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Fetch cricket matches
  // Function to fetch cricket matches
async function fetchMatches() {
  try {
    const response = await fetch(
      "http://127.0.0.1:5000/api/matches/stored"
    );

    if (!response.ok) {
      throw new Error("Unable to load matches");
    }

    const data = await response.json();

    const rows = Array.isArray(data.data) ? data.data : [];

    const list = rows.map((row) => ({
      ...row.match_info,
      id: row.id,
        status: row.status,
      teams: row.match_info?.teams || [
        { name: row.team_a },
        { name: row.team_b }
      ],
      innings: row.score?.innings || [],
      result: row.score?.result || null
    }));

    setMatches(list);
    setError("");
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}

// Fetch matches when website opens
useEffect(() => {
  fetchMatches();
}, []);
  // WebSocket connection
  useEffect(() => {
    socket.on("connect", () => {
      console.log("Krikbuzz WebSocket Connected:", socket.id);
    });

    socket.on("connection_test", (data) => {
      console.log("BACKEND MESSAGE:", data.message);
    });
    socket.on("matches_updated", () => {
  console.log("New cricket matches received!");

  fetchMatches();
});

    socket.on("disconnect", () => {
      console.log("Krikbuzz WebSocket Disconnected");
    });

    return () => {
  socket.off("connect");
  socket.off("connection_test");
  socket.off("disconnect");
  socket.off("matches_updated");
};
  }, []);

  // Signup and Login
  async function handleAuthSubmit(e) {
    e.preventDefault();

    setAuthError("");
    setAuthMessage("");
    setAuthLoading(true);

    const endpoint =
      authMode === "signup" ? "signup" : "login";

    const body =
      authMode === "signup"
        ? {
            name: authName,
            email: authEmail,
            password: authPassword
          }
        : {
            email: authEmail,
            password: authPassword
          };

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (authMode === "signup") {
        setAuthMessage("Account created! Please sign in.");
        setAuthMode("login");
        setAuthPassword("");
      } else {
        sessionStorage.setItem("krikbuzz_token", data.token);

        sessionStorage.setItem(
          "krikbuzz_user",
          JSON.stringify(data.user)
        );

        setUser(data.user);
        setShowAuth(false);
        setAuthMessage("");
        setAuthPassword("");
      }
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  // Logout
  function handleLogout() {
    sessionStorage.removeItem("krikbuzz_token");
    sessionStorage.removeItem("krikbuzz_user");

    setUser(null);
    setAuthPassword("");
    setAuthMessage("You have been logged out.");
  }
// Submit match prediction
async function handlePredictionSubmit(e) {
  e.preventDefault();

  setPredictionMessage("");
  setPredictionError("");
  setPredictionLoading(true);

  try {
    const token = sessionStorage.getItem("krikbuzz_token");

    const response = await fetch(
      "http://127.0.0.1:5000/api/predictions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          matchId: predictionMatch,
          innings: Number(predictionInnings),
          overNumber: Number(predictionOver),
          bucket: predictionBucket
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Prediction submission failed");
    }

    setPredictionMessage(data.message);
    await fetchMyPredictions();
  } catch (error) {
    setPredictionError(error.message);
  } finally {
    setPredictionLoading(false);
  }
}
  // Fetch logged-in user's prediction history
async function fetchMyPredictions() {
  setHistoryLoading(true);
  setHistoryError("");

  try {
    const token = sessionStorage.getItem("krikbuzz_token");

    const response = await fetch(
      "http://127.0.0.1:5000/api/predictions/my",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load predictions");
    }

    setMyPredictions(data.predictions || []);
  } catch (error) {
    setHistoryError(error.message);
  } finally {
    setHistoryLoading(false);
  }
}
// Load prediction history when user logs in
useEffect(() => {
  if (user) {
    fetchMyPredictions();
  } else {
    setMyPredictions([]);
  }
}, [user]);
// Join selected match chat and receive messages

useEffect(() => {
  if (!selectedMatch || !user) {
    setChatMessages([]);
    return;
  }

  const matchId = selectedMatch.id;

  setChatMessages([]);
  setChatError("");
  setChatLoading(true);

  function joinRoom() {
    chatSocket.emit("join_match", { matchId });
  }

  function handleChatHistory(data) {
    if (data.matchId === matchId) {
      setChatMessages(data.messages || []);
      setChatLoading(false);
    }
  }

  function handleNewMessage(message) {
    if (message.match_id === matchId) {
      setChatMessages((previous) => [...previous, message]);
    }
  }

  function handleChatError(data) {
    setChatError(data.message || "Chat error");
    setChatLoading(false);
  }

  chatSocket.on("chat_history", handleChatHistory);
  chatSocket.on("new_message", handleNewMessage);
  chatSocket.on("chat_error", handleChatError);

  if (chatSocket.connected) {
    joinRoom();
  } else {
    chatSocket.once("connect", joinRoom);
  }

  return () => {
    chatSocket.off("connect", joinRoom);
    chatSocket.off("chat_history", handleChatHistory);
    chatSocket.off("new_message", handleNewMessage);
    chatSocket.off("chat_error", handleChatError);
  };
}, [selectedMatch, user]);

// Send match chat message
function handleChatSubmit(e) {
  e.preventDefault();

  if (!chatInput.trim() || !selectedMatch || !user) {
    return;
  }

  if (!chatSocket.connected) {
    setChatError("Chat connection lost. Please refresh.");
    return;
  }

  setChatSending(true);
  setChatError("");

  chatSocket.emit("send_message", {
    matchId: selectedMatch.id,
    message: chatInput.trim()
  });

  setChatInput("");
  setChatSending(false);
}

// Connect authenticated users to match chat
useEffect(() => {
  if (!user) {
    chatSocket.disconnect();
    return;
  }

  const token = sessionStorage.getItem("krikbuzz_token");

  if (!token) {
    console.error("CHAT ERROR: JWT token not found in sessionStorage");
    return;
  }

  // Set authentication BEFORE connecting
chatSocket.auth = (callback) => {
  const latestToken = sessionStorage.getItem("krikbuzz_token");
  callback({ token: latestToken });
};
  function handleChatConnect() {
    console.log("CHAT CONNECTED:", chatSocket.id);
  }

  function handleChatConnectError(error) {
    console.error("CHAT CONNECTION ERROR:", error.message);
  }

  chatSocket.on("connect", handleChatConnect);
  chatSocket.on("connect_error", handleChatConnectError);
console.log("CHAT TOKEN EXISTS:", !!token);
console.log("CHAT TOKEN LENGTH:", token?.length);
console.log("CHAT AUTH OBJECT:", chatSocket.auth);
  chatSocket.connect();

  return () => {
    chatSocket.off("connect", handleChatConnect);
    chatSocket.off("connect_error", handleChatConnectError);
    chatSocket.disconnect();
  };
}, [user]);

// Ask Match AI
async function handleAskAI(e) {
  e.preventDefault();

  if (!aiQuestion.trim() || !selectedMatch) {
    return;
  }

  setAiLoading(true);
  setAiError("");
  setAiAnswer("");

  const matchData = {
    teamA: selectedMatch.teams?.[0]?.name || "Team A",
    teamB: selectedMatch.teams?.[1]?.name || "Team B",
    format: selectedMatch.format || "Cricket",
    score: selectedMatch.innings?.map(
      (item) => `${item.runs}/${item.wickets}`
    ).join(" | ") || "Score unavailable",
    result: selectedMatch.result || "Result unavailable",
    competition: selectedMatch.competition?.name || "Unknown"
  };

  try {
    const response = await fetch(
      "http://127.0.0.1:5000/api/commentary/ask",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          matchData,
          question: aiQuestion.trim()
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to get AI answer");
    }

    setAiAnswer(data.answer);
    setAiQuestion("");
  } catch (error) {
    setAiError(error.message);
  } finally {
    setAiLoading(false);
  }
}

// Generate AI Cricket Commentary
async function handleGenerateCommentary() {
  if (!selectedMatch) return;

  setCommentaryLoading(true);
  setCommentaryError("");
  setCommentary("");

  const matchData = {
    teamA: selectedMatch.teams?.[0]?.name || "Team A",
    teamB: selectedMatch.teams?.[1]?.name || "Team B",
    format: selectedMatch.format || "Cricket",
    score: selectedMatch.innings?.map(
      (item) => `${item.runs}/${item.wickets}`
    ).join(" | ") || "Score unavailable",
    result: selectedMatch.result || "Result unavailable",
    competition: selectedMatch.competition?.name || "Unknown"
  };

  try {
    const response = await fetch(
      "http://127.0.0.1:5000/api/commentary",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ matchData })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to generate commentary");
    }

    setCommentary(data.commentary);
  } catch (error) {
    setCommentaryError(error.message);
  } finally {
    setCommentaryLoading(false);
  }
}
// Fetch leaderboard
async function fetchLeaderboard() {
  setLeaderboardLoading(true);
  setLeaderboardError("");

  try {
    const response = await fetch(
      "http://127.0.0.1:5000/api/predictions/leaderboard"
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load leaderboard");
    }

    setLeaderboard(data.leaderboard || []);
  } catch (error) {
    setLeaderboardError(error.message);
  } finally {
    setLeaderboardLoading(false);
  }
}

// Load leaderboard
// Admin submits actual over result
async function handleAdminResultSubmit(e) {
  e.preventDefault();

  setAdminMessage("");
  setAdminError("");
  setAdminLoading(true);

  try {
    const token = sessionStorage.getItem("krikbuzz_token");

    const response = await fetch(
      "http://127.0.0.1:5000/api/predictions/result",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          matchId: adminMatch,
          innings: Number(adminInnings),
          overNumber: Number(adminOver),
          totalRuns: Number(adminRuns)
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to submit over result");
    }

    setAdminMessage(data.message || "Over result submitted successfully!");
    setAdminRuns("");

    await fetchLeaderboard();
    await fetchMyPredictions();

  } catch (error) {
    setAdminError(error.message);
  } finally {
    setAdminLoading(false);
  }
}
useEffect(() => {
  fetchLeaderboard();
}, []);
  // Open match details
  async function openMatchDetails(match) {
    setSelectedMatch(match);
    setScorecard([]);
    setDeliveries([]);
    setDetailsError("");
    setDeliveriesError("");

    setDetailsLoading(true);
    setDeliveriesLoading(true);

    // Fetch scorecard
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/matches/${match.id}/scorecard`
      );

      if (!response.ok) {
        throw new Error("Unable to load match scorecard");
      }

      const data = await response.json();

      setScorecard(
        Array.isArray(data.data) ? data.data : []
      );
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }

    // Fetch ball-by-ball deliveries
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/matches/${match.id}/deliveries`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.details?.error?.message ||
          data.error ||
          "Unable to load ball-by-ball data"
        );
      }

      setDeliveries(
        Array.isArray(data.data)
          ? data.data
          : Array.isArray(data.deliveries)
            ? data.deliveries
            : Array.isArray(data)
              ? data
              : []
      );
    } catch (err) {
      setDeliveriesError(err.message);
    } finally {
      setDeliveriesLoading(false);
    }
  }

  // Close match details
 function closeMatchDetails() {
    setSelectedMatch(null);
    setScorecard([]);
    setDeliveries([]);
    setDetailsError("");
    setDeliveriesError("");
    setDetailsLoading(false);
    setDeliveriesLoading(false);
}

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <div className="brand">
          KR<span>●</span>KBUZZ
        </div>

        <div className="nav-links">
          <a className="active" href="#home">Home</a>
          <a href="#matches">Matches</a>
          <a href="#predictions">Predictions</a>
          <a href="#leaderboard">Leaderboard</a>
          {user?.role === "admin" && (
  <a href="#admin">Admin</a>
)}
        </div>

       {user ? (
  <div className="user-nav">
    <button
      className="login-btn"
      onClick={() => setShowProfile(true)}
    >
      Hi, {user.name} ↗
    </button>

    <button
      className="login-btn"
      onClick={handleLogout}
    >
      Logout ↗
    </button>
  </div>
) : (
          <button
            className="login-btn"
            onClick={() => {
              setAuthMode("login");
              setAuthError("");
              setAuthMessage("");
              setShowAuth(true);
            }}
          >
            Sign In ↗
          </button>
        )}
      </nav>

      {/* Authentication Modal */}
      {showAuth && (
        <div className="auth-overlay">
          <div className="auth-modal">

            <button
              className="auth-close"
              onClick={() => setShowAuth(false)}
            >
              ✕
            </button>

            <span className="section-tag">
              WELCOME TO KRIKBUZZ
            </span>

            <h2>
              {authMode === "login"
                ? "Sign In"
                : "Create Account"}
              <span>.</span>
            </h2>

            <p>
              {authMode === "login"
                ? "Login to your cricket world."
                : "Join the ultimate cricket community."}
            </p>

            <form onSubmit={handleAuthSubmit}>

              {authMode === "signup" && (
                <input
                  type="text"
                  placeholder="Your full name"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email address"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 8 characters)"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                minLength={8}
                required
              />

              {authError && (
                <p className="message error">
                  {authError}
                </p>
              )}

              {authMessage && (
                <p className="message">
                  {authMessage}
                </p>
              )}

              <button
                type="submit"
                className="login-btn"
                disabled={authLoading}
              >
                {authLoading
                  ? "PLEASE WAIT..."
                  : authMode === "login"
                    ? "SIGN IN ↗"
                    : "CREATE ACCOUNT ↗"}
              </button>

            </form>

            <p className="auth-switch">
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(
                    authMode === "login"
                      ? "signup"
                      : "login"
                  );

                  setAuthError("");
                  setAuthMessage("");
                }}
              >
                {authMode === "login"
                  ? "Sign Up"
                  : "Sign In"}
              </button>
            </p>

          </div>
        </div>
           )}

      {/* Profile Modal */}
      {showProfile && user && (
        <div className="auth-overlay">
          <div className="auth-modal">

            <button
              className="auth-close"
              onClick={() => setShowProfile(false)}
            >
              ✕
            </button>

            <span className="section-tag">
              KRIKBUZZ ACCOUNT
            </span>

            <h2>
              My Profile<span>.</span>
            </h2>

            <p>Welcome to your cricket community.</p>

            <div className="profile-info">
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>User ID:</strong> {user.id}</p>
              <p><strong>Role:</strong> {user.role}</p>
            </div>

            <button
              className="login-btn"
              onClick={() => setShowProfile(false)}
            >
              CLOSE PROFILE
            </button>

          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container" id="home">
        {!selectedMatch ? (
          <>

            {/* Hero Section */}
            <section className="hero">

              <div className="hero-content">

                <div className="eyebrow">
                  <span className="live-dot" />
                  THE GAME NEVER STOPS
                </div>

                <h1>
                  CRICKET.<br />
                  <span>UNFILTERED.</span>
                </h1>

                <p>
                  Every run. Every wicket. Every moment.<br />
                  Experience cricket in real time.
                </p>

                <a
                  href="#matches"
                  className="explore-btn"
                >
                  EXPLORE MATCHES ↗
                </a>

              </div>

              <div className="hero-art">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="cricket-ball">🏏</div>

                <div className="hero-label">
                  THE ULTIMATE<br />
                  CRICKET HUB
                </div>
              </div>

            </section>

            {/* Match Centre */}
            <section className="section" id="matches">

              <div className="section-heading">

                <div>
                  <span className="section-tag">
                    ON THE FIELD
                  </span>

                  <h2>
                    Match Centre<span>.</span>
                  </h2>
                </div>

                <span className="match-count">
                  {matches.length} MATCHES FOUND
                </span>

              </div>

              {loading && (
                <p className="message">
                  Loading cricket matches...
                </p>
              )}

              {error && (
                <p className="message error">
                  {error}
                </p>
              )}

              {!loading && !error && matches.length === 0 && (
                <p className="message">
                  No matches available from the provider.
                </p>
              )}

              <div className="match-grid">

                {matches.map((match, index) => (

                  <article
                    className="match-card"
                    key={match.id || index}
                  >

                    <div className="card-top">

                      <span className="match-type">
                        {match.format || "CRICKET MATCH"}
                      </span>

                      <span className="status">
  {String(match.status || "").toLowerCase() === "live"
    ? "LIVE"
    : String(match.status || "").toLowerCase() === "upcoming"
      ? "UPCOMING"
      : String(match.status || "").toLowerCase() === "completed" || match.result
        ? "COMPLETED"
        : "STATUS UNKNOWN"}
</span>

                    </div>

                    <div className="teams">

                      {match.teams?.map((team, teamIndex) => {

                        const innings = match.innings?.find(
                          (item) => item.team_id === team.id
                        );

                        return (

                          <div
                            className="team"
                            key={team.id || teamIndex}
                          >

                            <div className="team-icon">
                              🏏
                            </div>

                            <strong>{team.name}</strong>

                            {innings && (
                              <div className="team-score">

                                <strong>
                                  {innings.runs}/{innings.wickets}
                                </strong>

                                <span>
                                  Overs: {innings.overs}
                                </span>

                              </div>
                            )}

                          </div>

                        );

                      })}

                    </div>

                    <div className="card-bottom">

                      <span>
                        {match.date || "Match details"}
                      </span>

                      <button
                        className="view-match-btn"
                        onClick={() => openMatchDetails(match)}
                      >
                        VIEW MATCH ↗
                      </button>

                    </div>

                  </article>

                ))}

              </div>

            </section>
                    {/* Predictions Section */}
<section className="section" id="predictions">

  <div className="section-heading">
    <div>
      <span className="section-tag">PREDICT & WIN</span>
      <h2>Match Predictions<span>.</span></h2>
    </div>
  </div>

  <div className="innings-card">
    <form onSubmit={handlePredictionSubmit}>

      <label>Select Match</label>
      <select
        value={predictionMatch}
        onChange={(e) => setPredictionMatch(e.target.value)}
        required
      >
        <option value="">Choose a match</option>
        {matches.map((match) => (
          <option key={match.id} value={match.id}>
            {match.teams?.map((team) => team.name).join(" vs ")}
          </option>
        ))}
      </select>

      <label>Innings</label>
      <select
        value={predictionInnings}
        onChange={(e) => setPredictionInnings(e.target.value)}
      >
        <option value={1}>1st Innings</option>
        <option value={2}>2nd Innings</option>
      </select>

      <label>Over Number</label>
      <input
        type="number"
        min="1"
        max="50"
        value={predictionOver}
        onChange={(e) => setPredictionOver(e.target.value)}
        required
      />

      <label>Predict Runs</label>
      <select
        value={predictionBucket}
        onChange={(e) => setPredictionBucket(e.target.value)}
      >
        <option value="0-5">0–5 Runs</option>
        <option value="6-10">6–10 Runs</option>
        <option value="11-15">11–15 Runs</option>
        <option value="16+">16+ Runs</option>
      </select>

      {!user && (
        <p className="message">
          Please sign in before submitting a prediction.
        </p>
      )}

      {predictionMessage && (
        <p className="message">{predictionMessage}</p>
      )}

      {predictionError && (
        <p className="message error">{predictionError}</p>
      )}

      <button
        type="submit"
        className="login-btn"
        disabled={!user || predictionLoading}
      >
        {predictionLoading ? "SUBMITTING..." : "SUBMIT PREDICTION ↗"}
      </button>
      <div className="prediction-history">

  <h3>My Prediction History</h3>

  {historyLoading && (
    <p className="message">Loading predictions...</p>
  )}

  {historyError && (
    <p className="message error">{historyError}</p>
  )}

  {!historyLoading && !historyError && myPredictions.length === 0 && (
    <p className="message">No predictions yet.</p>
  )}

  {myPredictions.map((prediction) => (
    <div className="innings-card" key={prediction.id}>

<p>
  <strong>Match:</strong>{" "}
  {matches.find((match) => match.id === prediction.match_id)
    ?.teams?.map((team) => team.name).join(" vs ") || prediction.match_id}
</p>
      <p><strong>Innings:</strong> {prediction.innings}</p>
      <p><strong>Over:</strong> {prediction.over_number}</p>
      <p><strong>Predicted Runs:</strong> {prediction.bucket}</p>
      <p><strong>Points:</strong> {prediction.points}</p>

    </div>
  ))}

</div>

    </form>
  </div>

</section>
{/* LEADERBOARD SECTION */}
<section className="section" id="leaderboard">

  <div className="section-heading">
    <div>
      <span className="section-tag">TOP PLAYERS</span>
      <h2>Leaderboard<span>.</span></h2>
    </div>
  </div>

  <div className="innings-card leaderboard-card">

    {leaderboardLoading && (
      <p className="message">Loading leaderboard...</p>
    )}

    {leaderboardError && (
      <p className="message error">{leaderboardError}</p>
    )}

    {!leaderboardLoading && !leaderboardError && (
      <div className="leaderboard-list">

        {leaderboard.map((player) => (
          <div className="leaderboard-row" key={player.id}>

            <div className="leaderboard-rank">
              {player.rank === 1 ? "🥇" :
               player.rank === 2 ? "🥈" :
               player.rank === 3 ? "🥉" :
               `#${player.rank}`}
            </div>

            <div className="leaderboard-player">
              <h3>{player.name}</h3>
              <p>
                {player.correct_predictions} correct predictions
                {" · "}
                {player.total_predictions} total
              </p>
            </div>

            <div className="leaderboard-points">
              {player.total_points}
              <span>PTS</span>
            </div>

          </div>
        ))}

        {leaderboard.length === 0 && (
          <p className="message">No players on the leaderboard yet.</p>
        )}

      </div>
    )}

  </div>
</section>
{/* ADMIN DASHBOARD */}
{user?.role === "admin" && (
  <section className="section" id="admin">

    <div className="section-heading">
      <div>
        <span className="section-tag">CONTROL CENTRE</span>
        <h2>Admin Dashboard<span>.</span></h2>
      </div>
    </div>

    <div className="innings-card admin-card">

      <h3>Submit Actual Over Result</h3>

      <p>
        Enter the actual runs scored in an over to calculate
        prediction points.
      </p>

      <form onSubmit={handleAdminResultSubmit}>

        <label>Select Match</label>
        <select
          value={adminMatch}
          onChange={(e) => setAdminMatch(e.target.value)}
          required
        >
          <option value="">Choose a match</option>

          {matches.map((match) => (
            <option key={match.id} value={match.id}>
              {match.teams?.map((team) => team.name).join(" vs ")}
            </option>
          ))}
        </select>

        <label>Innings</label>
        <select
          value={adminInnings}
          onChange={(e) => setAdminInnings(e.target.value)}
        >
          <option value={1}>1st Innings</option>
          <option value={2}>2nd Innings</option>
        </select>

        <label>Over Number</label>
        <input
          type="number"
          min="1"
          max="50"
          value={adminOver}
          onChange={(e) => setAdminOver(e.target.value)}
          required
        />

        <label>Actual Runs Scored</label>
        <input
          type="number"
          min="0"
          value={adminRuns}
          onChange={(e) => setAdminRuns(e.target.value)}
          required
        />

        {adminMessage && (
          <p className="message">{adminMessage}</p>
        )}

        {adminError && (
          <p className="message error">{adminError}</p>
        )}

        <button
          type="submit"
          className="login-btn"
          disabled={adminLoading}
        >
          {adminLoading
            ? "SUBMITTING..."
            : "SUBMIT RESULT & CALCULATE POINTS ↗"}
        </button>

      </form>

    </div>
  </section>
)}
            {/* Footer */}
            <footer>

              <div className="brand">
                KR<span>●</span>KBUZZ
              </div>

              <p>
                BUILT FOR THE LOVE OF CRICKET.
              </p>

              <span>
                © 2026 KRIKBUZZ LIVE
              </span>

            </footer>

          </>
        ) : (

          /* Match Details */
          <section className="match-details">

            <button
              className="view-match-btn"
              onClick={closeMatchDetails}
            >
              ← BACK TO MATCHES
            </button>

            <h2>
              {selectedMatch.teams
                ?.map((team) => team.name)
                .join(" vs ")}
            </h2>

            <p>
              {selectedMatch.competition?.name}
            </p>

            <p>
              {selectedMatch.venue?.name} · {selectedMatch.date}
            </p>

            {selectedMatch.result && (
              <h3>{selectedMatch.result}</h3>
            )}
              {/* Ball-by-Ball Section */}
<div className="innings-card">
  <h3>Ball-by-Ball Commentary</h3>

  {deliveriesLoading && (
    <p className="message">
      Loading ball-by-ball data...
    </p>
  )}

  {deliveriesError && (
  <p className="message">
    Ball-by-ball commentary will be available in our Live Match Centre. Stay tuned!
  </p>
)}

  {!deliveriesLoading &&
    !deliveriesError &&
    deliveries.length === 0 && (
      <p className="message">
        No ball-by-ball data available for this match.
      </p>
    )}
</div>

{/* AI CRICKET COMMENTARY */}
<div className="innings-card match-chat">
  <h3>AI Cricket Commentary 🎙️</h3>

  <p>Experience exciting AI-generated cricket commentary.</p>

  <button
    className="login-btn"
    onClick={handleGenerateCommentary}
    disabled={commentaryLoading}
  >
    {commentaryLoading ? "GENERATING..." : "GENERATE COMMENTARY ↗"}
  </button>

  {commentaryError && (
    <p className="message error">{commentaryError}</p>
  )}

  {commentary && (
    <div className="chat-message">
      <strong>KRIKBUZZ AI COMMENTATOR</strong>
      <p>{commentary}</p>
    </div>
  )}
</div>

{detailsLoading && (
  <p className="message">
    Loading scorecard...
  </p>
)}
           

            {detailsError && (
              <p className="message error">
                {detailsError}
              </p>
            )}

            {!detailsLoading &&
              !detailsError &&
              scorecard.length === 0 && (
                <p className="message">
                  No scorecard data is available for this match.
                </p>
              )}

            {!detailsLoading && scorecard.map((innings, index) => (

              <div
                className="innings-card"
                key={innings.team_id || index}
              >

                <h3>{innings.team}</h3>

                <h2>
                  {innings.total?.runs}/{innings.total?.wickets}
                  <span>
                    {" "}({innings.total?.overs} overs)
                  </span>
                </h2>

                <h4>Batting</h4>

                <div className="scorecard-table">

                  <table>

                    <thead>
                      <tr>
                        <th>Batter</th>
                        <th>R</th>
                        <th>B</th>
                        <th>4s</th>
                        <th>6s</th>
                        <th>SR</th>
                      </tr>
                    </thead>

                    <tbody>

                      {(innings.batting || []).map((player, i) => (

                        <tr key={i}>

                          <td>
                            {player.name}

                            <small>
                              {player.dismissal?.text || "Not out"}
                            </small>
                          </td>

                          <td>{player.runs}</td>
                          <td>{player.balls}</td>
                          <td>{player.fours}</td>
                          <td>{player.sixes}</td>
                          <td>{player.strike_rate}</td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

                <p>
                  Extras: {innings.extras?.total ?? 0}
                </p>

                <h4>Bowling</h4>

                <div className="scorecard-table">

                  <table>

                    <thead>
                      <tr>
                        <th>Bowler</th>
                        <th>O</th>
                        <th>M</th>
                        <th>R</th>
                        <th>W</th>
                        <th>Econ</th>
                      </tr>
                    </thead>

                    <tbody>

                      {(innings.bowling || []).map((player, i) => (

                        <tr key={i}>
                          <td>{player.name}</td>
                          <td>{player.overs}</td>
                          <td>{player.maidens}</td>
                          <td>{player.runs}</td>
                          <td>{player.wickets}</td>
                          <td>{player.economy}</td>
                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              </div>

            ))}
            {/* MATCH CHAT */}
            {/* ASK MATCH AI */}
<div className="innings-card match-chat">

  <h3>Ask Match AI 🤖</h3>

  <p>
    Your personal AI cricket expert. Ask anything about this match.
  </p>

  <form onSubmit={handleAskAI}>

    <input
      type="text"
      placeholder="Ask about this match..."
      value={aiQuestion}
      onChange={(e) => setAiQuestion(e.target.value)}
      maxLength={500}
      required
    />

    <button
      type="submit"
      className="login-btn"
      disabled={aiLoading || !aiQuestion.trim()}
    >
      {aiLoading ? "THINKING..." : "ASK AI ↗"}
    </button>

  </form>

  {aiError && (
    <p className="message error">{aiError}</p>
  )}

  {aiAnswer && (
    <div className="chat-message">
      <strong>KRikbuzz AI</strong>
      <p>{aiAnswer}</p>
    </div>
  )}

</div>
<div className="innings-card match-chat">

  <h3>Match Chat 💬</h3>

  <p>Discuss this match with other cricket fans.</p>

  {!user ? (
    <p className="message">
      Please sign in to join the match conversation.
    </p>
  ) : (
    <>
      <div className="chat-messages">

        {chatLoading && (
          <p className="message">Loading chat messages...</p>
        )}

        {!chatLoading && chatMessages.length === 0 && (
          <p className="message">
            No messages yet. Start the conversation!
          </p>
        )}

        {chatMessages.map((message) => (
          <div className="chat-message" key={message.id}>
            <strong>{message.username || "User"}</strong>

            <p>{message.message}</p>

            <small>
              {new Date(message.created_at).toLocaleTimeString()}
            </small>
          </div>
        ))}

      </div>

      {chatError && (
        <p className="message error">{chatError}</p>
      )}

      <form onSubmit={handleChatSubmit} className="chat-form">

        <input
          type="text"
          placeholder="Write your message..."
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          maxLength={1000}
          required
        />

        <button
          type="submit"
          className="login-btn"
          disabled={!chatInput.trim() || chatSending}
        >
          SEND ↗
        </button>

      </form>
    </>
  )}

</div>

          </section>

        )}

      </main>

    </div>
  );
}

export default App;
