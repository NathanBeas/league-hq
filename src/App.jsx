import { useEffect, useState } from "react";
import "./index.css";
import logo from "./assets/logo.png";

const API_BASE_URL = "http://localhost:3000";

function App() {
  const [activeView, setActiveView] = useState("home");
  const [players, setPlayers] = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(true);
  const [playersError, setPlayersError] = useState("");

  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState("");

  // Decide who is an organizer (frontend-only for now)
  const isOrganizer =
    currentUser &&
    (currentUser.username.toLowerCase() === "bob" ||
      currentUser.username.toLowerCase() === "admin");

  // Load players from backend on first render
  useEffect(() => {
    async function fetchPlayers() {
      try {
        setLoadingPlayers(true);
        setPlayersError("");

        const res = await fetch(`${API_BASE_URL}/api/players`);
        if (!res.ok) {
          throw new Error(`Server error ${res.status}`);
        }

        const data = await res.json();
        const playersWithStats = data.map((p) => ({
          id: p.id,
          username: p.username,
          displayName: p.display_name,
          wins: 0,
          losses: 0
        }));

        setPlayers(playersWithStats);
      } catch (err) {
        console.error("Failed to fetch players:", err);
        setPlayersError("Could not load players from server.");
      } finally {
        setLoadingPlayers(false);
      }
    }

    fetchPlayers();
  }, []);

  // Create player via backend
  async function handleAddPlayer(newPlayerInput) {
    try {
      setPlayersError("");

      const res = await fetch(`${API_BASE_URL}/api/players`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newPlayerInput.username,
          displayName: newPlayerInput.displayName,
          password: newPlayerInput.password
        })
      });

      if (res.status === 409) {
        throw new Error("That username is already taken on the server.");
      }

      if (!res.ok) {
        throw new Error(`Server error ${res.status}`);
      }

      const created = await res.json();

      const player = {
        id: created.id,
        username: created.username,
        displayName: created.displayName,
        wins: 0,
        losses: 0
      };

      setPlayers((prev) => [...prev, player]);
      return { ok: true };
    } catch (err) {
      console.error("Failed to add player:", err);
      setPlayersError(err.message || "Failed to add player.");
      return { ok: false, error: err.message };
    }
  }

  // Delete player via backend (organizers only in UI)
  async function handleDeletePlayer(id) {
    try {
      setPlayersError("");

      const res = await fetch(`${API_BASE_URL}/api/players/${id}`, {
        method: "DELETE"
      });

      if (res.status === 404) {
        setPlayers((prev) => prev.filter((p) => p.id !== id));
        return;
      }

      if (!res.ok) {
        throw new Error(`Server error ${res.status}`);
      }

      setPlayers((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Failed to delete player:", err);
      setPlayersError("Failed to delete player.");
    }
  }

  // Login / logout
  async function handleLogin(credentials) {
    try {
      setAuthError("");

      const res = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password
        })
      });

      if (res.status === 401 || res.status === 400) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Invalid username or password.");
      }

      if (!res.ok) {
        throw new Error(`Server error ${res.status}`);
      }

      const data = await res.json();
      setCurrentUser({
        id: data.id,
        username: data.username,
        displayName: data.displayName
      });
      return { ok: true };
    } catch (err) {
      console.error("Login failed:", err);
      setAuthError(err.message || "Login failed.");
      setCurrentUser(null);
      return { ok: false, error: err.message };
    }
  }

  function handleLogout() {
    setCurrentUser(null);
    setAuthError("");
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
          <button
            className={`nav-btn ${activeView === "create" ? "active" : ""}`}
            onClick={() => setActiveView("create")}
          >
            Create Account
          </button>
          <button
            className={`nav-btn ${activeView === "login" ? "active" : ""}`}
            onClick={() => setActiveView("login")}
          >
            {currentUser ? "Account" : "Login"}
          </button>
        </nav>

        {currentUser && (
          <div className="current-user-chip">
            Logged in as <strong>{currentUser.displayName}</strong>
          </div>
        )}
      </header>

      <main>
        {activeView === "home" && <HomeView />}

        {activeView === "players" && (
          <PlayersView
            players={players}
            loading={loadingPlayers}
            serverError={playersError}
            isOrganizer={isOrganizer}
            onDeletePlayer={handleDeletePlayer}
          />
        )}

        {activeView === "standings" && (
          <StandingsView players={players} loading={loadingPlayers} />
        )}

        {activeView === "create" && (
          <CreateAccountView
            players={players}
            onAddPlayer={handleAddPlayer}
            serverError={playersError}
          />
        )}

        {activeView === "login" && (
          <LoginView
            currentUser={currentUser}
            authError={authError}
            onLogin={handleLogin}
            onLogout={handleLogout}
          />
        )}

        <footer className="app-footer">
          <p>Built for Dad & friends • v0.1</p>
        </footer>
      </main>
    </div>
  );
}

/* ---------- HOME VIEW (simple stub – replace with your full overview later) ---------- */

function HomeView() {
  return (
    <section className="hero-card league-overview">
      <div className="hero-header">
        <h2>2025 Beastooth Golf League</h2>
        <p className="subtitle">
          Structure, fees, scoring, and playoff format for the season.
        </p>
      </div>
      <p className="subtitle">
        (Paste your full league overview content back into HomeView when you're ready.)
      </p>
    </section>
  );
}

/* ---------- PLAYERS VIEW: roster only, organizers can delete ---------- */

function PlayersView({ players, loading, serverError, isOrganizer, onDeletePlayer }) {
  return (
    <section className="players-card">
      <div className="players-header">
        <h2>Players</h2>
        <p className="subtitle">
          View the current league roster.
          {isOrganizer && " As an organizer, you can remove players from the league."}
        </p>
        {serverError && <p className="form-error">{serverError}</p>}
      </div>

      <div className="players-table-wrapper">
        <h3>Current Players</h3>

        {loading ? (
          <p className="subtitle">Loading players from server...</p>
        ) : players.length === 0 ? (
          <p className="subtitle">No players yet.</p>
        ) : (
          <table className="players-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Display Name</th>
                <th>Wins</th>
                <th>Losses</th>
                {isOrganizer && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {players.map((p) => (
                <tr key={p.id}>
                  <td>{p.username}</td>
                  <td>{p.displayName}</td>
                  <td>{p.wins}</td>
                  <td>{p.losses}</td>
                  {isOrganizer && (
                    <td>
                      <button
                        type="button"
                        className="danger-btn"
                        onClick={() => onDeletePlayer(p.id)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

/* ---------- CREATE ACCOUNT VIEW: add players here ---------- */

function CreateAccountView({ players, onAddPlayer, serverError }) {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const trimmedUsername = username.trim();
    const trimmedDisplayName = displayName.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedDisplayName || !trimmedPassword) {
      setError("Please fill in all fields.");
      return;
    }

    // 🔐 Password rules on the frontend too
    if (trimmedPassword.length < 7) {
      setError("Password must be at least 7 characters long.");
      return;
    }

    if (!/[^A-Za-z0-9]/.test(trimmedPassword)) {
      setError("Password must contain at least one special character.");
      return;
    }

    const usernameTaken = players.some(
      (p) => p.username.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (usernameTaken) {
      setError("That username is already taken.");
      return;
    }

    setBusy(true);
    const result = await onAddPlayer({
      username: trimmedUsername,
      displayName: trimmedDisplayName,
      password: trimmedPassword
    });
    setBusy(false);

    if (!result.ok) {
      setError(result.error || "Failed to create account.");
      return;
    }

    setUsername("");
    setDisplayName("");
    setPassword("");
    setError("");
  }

  return (
    <section className="players-card">
      <div className="players-header">
        <h2>Create Account</h2>
        <p className="subtitle">
          Create a new player account for the Beastooth Golf League.
        </p>
        {(error || serverError) && (
          <p className="form-error">{error || serverError}</p>
        )}
      </div>

      <form className="player-form" onSubmit={handleSubmit}>
        <h3>New Player Details</h3>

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
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button type="submit" className="primary-btn" disabled={busy}>
          {busy ? "Creating..." : "Create Account"}
        </button>
      </form>
    </section>
  );
}

/* ---------- LOGIN VIEW ---------- */

function LoginView({ currentUser, authError, onLogin, onLogout }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");

    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setLocalError("Please enter both username and password.");
      return;
    }

    setBusy(true);
    const result = await onLogin({
      username: trimmedUsername,
      password: trimmedPassword
    });
    setBusy(false);

    if (!result.ok) {
      setLocalError(result.error || "Login failed.");
      return;
    }

    setUsername("");
    setPassword("");
  }

  if (currentUser) {
    return (
      <section className="players-card">
        <div className="players-header">
          <h2>Account</h2>
          <p className="subtitle">
            You are logged in as <strong>{currentUser.displayName}</strong> (
            {currentUser.username}).
          </p>
        </div>
        <button className="secondary-btn" onClick={onLogout}>
          Log out
        </button>
      </section>
    );
  }

  return (
    <section className="players-card">
      <div className="players-header">
        <h2>Login</h2>
        <p className="subtitle">Log in with your league username and password.</p>
      </div>

      <form className="player-form" onSubmit={handleSubmit}>
        {(localError || authError) && (
          <p className="form-error">{localError || authError}</p>
        )}

        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button type="submit" className="primary-btn" disabled={busy}>
          {busy ? "Logging in..." : "Login"}
        </button>
      </form>
    </section>
  );
}

/* ---------- STANDINGS VIEW (placeholder stats) ---------- */

function StandingsView({ players, loading }) {
  if (loading) {
    return (
      <section className="standings-card">
        <div className="players-header">
          <h2>Standings</h2>
          <p className="subtitle">Loading players from server...</p>
        </div>
      </section>
    );
  }

  if (players.length === 0) {
    return (
      <section className="standings-card">
        <div className="players-header">
          <h2>Standings</h2>
          <p className="subtitle">No players yet. Add players first.</p>
        </div>
      </section>
    );
  }

  const rows = players.map((p) => {
    const games = p.wins + p.losses;
    const winPct = games === 0 ? 0 : p.wins / games;
    return {
      id: p.id,
      name: p.displayName,
      username: p.username,
      wins: p.wins,
      losses: p.losses,
      games,
      winPct
    };
  });

  rows.sort((a, b) => {
    if (b.winPct !== a.winPct) return b.winPct - a.winPct;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return a.name.localeCompare(b.name);
  });

  return (
    <section className="standings-card">
      <div className="players-header">
        <h2>Standings</h2>
        <p className="subtitle">
          Standings will eventually be based on Stableford totals (best 6 of 8, best 12
          of 16).
        </p>
      </div>

      <table className="standings-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Username</th>
            <th>Wins</th>
            <th>Losses</th>
            <th>Games</th>
            <th>Win %</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id}>
              <td>{index + 1}</td>
              <td>{row.name}</td>
              <td>{row.username}</td>
              <td>{row.wins}</td>
              <td>{row.losses}</td>
              <td>{row.games}</td>
              <td>{(row.winPct * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default App;