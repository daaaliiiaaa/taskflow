function Header({ user, stats, onLogout }) {
  return (
    <header>
      <div className="logo">
        <img className="logo-img" src="/logo.png" alt="TaskFlow" width="283" height="44" />
      </div>
      <nav aria-label="Main">
        <a href="#board">Board</a>
        <a href="#about">About</a>
        <a href="https://github.com/daaaliiiaaa/taskflow">GitHub</a>
      </nav>
      <div className="user-box">
        {user && <p id="today">Hello, {user.name}</p>}
        {stats && (
          <p className="stats" aria-label="Task counts">
            {stats.todo} to do · {stats.doing} doing · {stats.done} done
            {stats.outdated > 0 && <span className="stats-late"> · {stats.outdated} late</span>}
          </p>
        )}
        <button type="button" className="logout" onClick={onLogout}>Log out</button>
      </div>
    </header>
  );
}

export default Header;
