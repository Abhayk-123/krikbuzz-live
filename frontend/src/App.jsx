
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

  
  // Fetch cricket matches
  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/matches")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load matches");
        }
        return response.json();
      })
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data.matches || data.data || [];

        setMatches(Array.isArray(list) ? list : []);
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
      socket.off("disconnect");
    };
  }, []);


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
      setScorecard(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  function closeMatchDetails() {
    setSelectedMatch(null);
    setScorecard([]);
    setDetailsError("");
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">KR<span>●</span>KBUZZ</div>

        <div className="nav-links">
          <a className="active" href="#home">Home</a>
          <a href="#matches">Matches</a>
          <a href="#predictions">Predictions</a>
          <a href="#leaderboard">Leaderboard</a>
        </div>

        <button className="login-btn">Sign In ↗</button>
      </nav>

      <main className="container" id="home">

        {!selectedMatch ? (
          <>
            <section className="hero">
              <div className="hero-content">
                <div className="eyebrow">
                  <span className="live-dot" /> THE GAME NEVER STOPS
                </div>

                <h1>CRICKET.<br /><span>UNFILTERED.</span></h1>

                <p>
                  Every run. Every wicket. Every moment.<br />
                  Experience cricket in real time.
                </p>

                <a href="#matches" className="explore-btn">
                  EXPLORE MATCHES ↗
                </a>
              </div>

              <div className="hero-art">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="cricket-ball">🏏</div>
                <div className="hero-label">
                  THE ULTIMATE<br />CRICKET HUB
                </div>
              </div>
            </section>

            <section className="section" id="matches">
              <div className="section-heading">
                <div>
                  <span className="section-tag">ON THE FIELD</span>
                  <h2>Match Centre<span>.</span></h2>
                </div>

                <span className="match-count">
                  {matches.length} MATCHES FOUND
                </span>
              </div>

              {loading && (
                <p className="message">Loading cricket matches...</p>
              )}

              {error && <p className="message error">{error}</p>}

              {!loading && !error && matches.length === 0 && (
                <p className="message">
                  No matches available from the provider.
                </p>
              )}

              <div className="match-grid">
                {matches.map((match, index) => (
                  <article className="match-card" key={match.id || index}>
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
                          <div className="team" key={team.id || teamIndex}>
                            <div className="team-icon">🏏</div>
                            <strong>{team.name}</strong>

                            {innings && (
                              <div className="team-score">
                                <strong>
                                  {innings.runs}/{innings.wickets}
                                </strong>
                                <span>Overs: {innings.overs}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="card-bottom">
                      <span>{match.date || "Match details"}</span>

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

            <footer>
              <div className="brand">KR<span>●</span>KBUZZ</div>
              <p>BUILT FOR THE LOVE OF CRICKET.</p>
              <span>© 2026 KRIKBUZZ LIVE</span>
            </footer>
          </>
        ) : (
          <section className="match-details">
            <button
              className="view-match-btn"
              onClick={closeMatchDetails}
            >
              ← BACK TO MATCHES
            </button>

            <h2>
              {selectedMatch.teams?.map((team) => team.name).join(" vs ")}
            </h2>

            <p>{selectedMatch.competition?.name}</p>
            <p>
              {selectedMatch.venue?.name} · {selectedMatch.date}
            </p>

            {selectedMatch.result && (
              <h3>{selectedMatch.result}</h3>
            )}

            {detailsLoading && (
              <p className="message">Loading scorecard...</p>
            )}

            {detailsError && (
              <p className="message error">{detailsError}</p>
            )}

            {!detailsLoading && !detailsError && scorecard.length === 0 && (
              <p className="message">
                No scorecard data is available for this match.
              </p>
            )}

            {!detailsLoading && scorecard.map((innings, index) => (
              <div className="innings-card" key={innings.team_id || index}>
                <h3>{innings.team}</h3>

                <h2>
                  {innings.total?.runs}/{innings.total?.wickets}
                  <span> ({innings.total?.overs} overs)</span>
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

                <p>Extras: {innings.extras?.total ?? 0}</p>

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
