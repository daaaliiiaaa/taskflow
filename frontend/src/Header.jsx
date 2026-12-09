import Icon from "./Icon";
import Logo from "./Logo";

function initials(name = "") {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

function Header({ user, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a href="#board" className="brand-link" aria-label="TaskFlow home"><Logo size={26} /></a>
        <nav aria-label="Main" className="nav-links">
          <a href="#board">Board</a>
          <a href="#about">About</a>
          <a href="https://github.com/daaaliiiaaa/taskflow" target="_blank" rel="noreferrer">GitHub</a>
        </nav>
        <div className="nav-user">
          {user && (
            <span className="avatar" title={user.email} aria-hidden="true">{initials(user.name)}</span>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
            <Icon name="logout" size={16} /> <span>Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
