function Header({ count }) {
  return (
    <header>
      <div className="logo">
        <img className="logo-img" src="/logo.png" alt="Taskflow" width="283" height="44" />
      </div>
      <nav aria-label="Main">
        <a href="#board">Board</a>
        <a href="#about">About</a>
        <a href="https://github.com/daaaliiiaaa/taskflow">GitHub</a>
      </nav>
      <p id="today">{count} {count === 1 ? "task" : "tasks"}</p>
    </header>
  );
}

export default Header;
