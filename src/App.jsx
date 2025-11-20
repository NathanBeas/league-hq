import { useEffect, useState } from "react";
import "./index.css";
import logo from "./assets/logo.png";

function App() {
  const [activeView, setActiveView] = useState("home");
  const [players, setPlayers] = useState(() => {
    const stored = localStorage.getItem("leaguePlayers");
    if (stored) {
      return JSON.parse(stored);
    }
    return [
      { id: 1, username: "dad", displayName: "Dad", password: "test123" },
      { id: 2, username: "buddy1", displayName: "Buddy 1", password: "test123" }
    ];
  });

  useEffect(() => {
    localStorage.setItem("leaguePlayers", JSON.stringify(players));
  }, [players]);

  function handleAddPlayer(newPlayer) {
    setPlayers((prev) => [
      ...prev,
      { ...newPlayer, id: Date.now() }
    ]);
  }

  function handleDeletePlayer(id) {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div id="app">
      <header className="top-bar">
        <div className="logo-wrap">
          <img src={logo} alt="League logo" className="league-logo" />
          <div className="title-text">
            <h1>League HQ</h1>
            <p>Private league hub for your crew</p>
          </div>
        </div>

        <nav className="nav-bar">
          <button
            className={`nav-btn ${activeView === "home" ? "active" : ""}`}
            onClick={() => setActiveView("home")}
          >
            Home
          </button>
          <button
            className={`nav-btn ${activeView === "players" ? "active" : ""}`}
            onClick={() => setActiveView("players")}
          >
            Players
          </button>
          <button
            className={`nav-btn ${activeView === "standings" ? "active" : ""}`}
            onClick={() => setActiveView("standings")}
          >
            Standings
          </button>
        </nav>
      </header>

      <main>
        {activeView === "home" && <HomeView />}
        {activeView === "players" && (
          <PlayersView
            players={players}
            onAddPlayer={handleAddPlayer}
            onDeletePlayer={handleDeletePlayer}
          />
        )}
        {activeView === "standings" && <StandingsStub />}

        <footer className="app-footer">
          <p>Built for Dad & friends • v0.1</p>
        </footer>
      </main>
    </div>
  );
}

function HomeView() {
  return (
    <section className="hero-card">
      <div className="hero-header">
        <h2>Welcome to the League</h2>
        <p className="subtitle">
          Track matches, standings, and stats — all in one place.
        </p>
      </div>

      <div className="hero-grid">
        <div className="hero-panel">
          <h3>Standings</h3>
          <p>Overview of player rankings and season performance.</p>
        </div>

        <div className="hero-panel">
          <h3>Schedule</h3>
          <p>Match dates, times, and locations for the whole league.</p>
        </div>

        <div className="hero-panel">
          <h3>Results & Stats</h3>
          <p>Game results, win/loss records, and highlights.</p>
        </div>
      </div>
    </section>
  );
}

function PlayersView({ players, onAddPlayer, onDeletePlayer }) {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const trimmedUsername = username.trim();
    const trimmedDisplayName = displayName.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedDisplayName || !trimmedPassword) {
      setError("Please fill in all fields.");
      return;
    }

    const usernameTaken = players.some(
      (p) => p.username.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (usernameTaken) {
      setError("That username is already taken.");
      return;
    }

    onAddPlayer({
      username: trimmedUsername,
      displayName: trimmedDisplayName,
      password: trimmedPassword
    });

    setUsername("");
    setDisplayName("");
    setPassword("");
    setError("");
  }

  return (
    <section className="players-card">
      <div className="players-header">
        <h2>Players</h2>
        <p className="subtitle">
          Manage league members. (Passwords here are just demo data for now.)
        </p>
      </div>

      <div className="players-layout">
        <form className="player-form" onSubmit={handleSubmit}>
          <h3>Add Player</h3>

          {error && <p className="form-error">{error}</p>}

          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>

          <label>
            Display name
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </label>

          <label>
            Password (demo only)
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button type="submit" className="primary-btn">
            Add Player
          </button>
        </form>

        <div className="players-table-wrapper">
          <h3>Current Players</h3>
          {players.length === 0 ? (
            <p className="subtitle">No players yet. Add one on the left.</p>
          ) : (
            <table className="players-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Display Name</th>
                  <th>Password (demo)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {players.map((p) => (
                  <tr key={p.id}>
                    <td>{p.username}</td>
                    <td>{p.displayName}</td>
                    <td>{p.password}</td>
                    <td>
                      <button
                        type="button"
                        className="danger-btn"
                        onClick={() => onDeletePlayer(p.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}

function StandingsStub() {
  return (
    <section className="hero-card">
      <div className="hero-header">
        <h2>Standings</h2>
        <p className="subtitle">
          Standings view coming soon. We&apos;ll hook this up to player stats.
        </p>
      </div>
    </section>
  );
}

export default App;