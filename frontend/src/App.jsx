
import { useEffect, useState } from "react";
import "./App.css";
import socket from "./socket";

function App() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMatch, setSelectedMatch] = useState(null);
  const [scorecard, setScorecard] = useState([]);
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
  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/matches/stored")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load matches");
        }
        return response.json();
      })
      .then((data) => {
        const rows = Array.isArray(data.data) ? data.data : [];

        const list = rows.map((row) => ({
          ...row.match_info,
          id: row.id,
          teams: row.match_info?.teams || [
            { name: row.team_a },
            { name: row.team_b }
          ],
          innings: row.score?.innings || [],
          result: row.score?.result || null
        }));

        setMatches(list);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // WebSocket connection
  useEffect(() => {
    socket.on("connect", () => {
      console.log("Krikbuzz WebSocket Connected:", socket.id);
    });

    socket.on("connection_test", (data) => {
      console.log("BACKEND MESSAGE:", data.message);
    });

    socket.on("disconnect", () => {
      console.log("Krikbuzz WebSocket Disconnected");
    });

    return () => {
      socket.off("connect");
      socket.off("connection_test");
      socket.off("disconnect");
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

  // Open match details
  async function openMatchDetails(match) {
    setSelectedMatch(match);
    setScorecard([]);
    setDetailsError("");
    setDetailsLoading(true);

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
  }

  // Close match details
  function closeMatchDetails() {
    setSelectedMatch(null);
    setScorecard([]);
    setDetailsError("");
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
                        {match.result ? "COMPLETED" : "MATCH"}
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

          </section>

        )}

      </main>

    </div>
  );
}

export default App;
