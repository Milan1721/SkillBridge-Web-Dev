import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Compass,
  Repeat,
  MessageSquare,
  LayoutDashboard,
  User,
  LogOut,
  Menu,
  X,
  Coins,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to={user ? '/dashboard' : '/'} className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <GraduationCap size={21} />
          </span>
          <span>
            Skill<span style={{ color: 'var(--primary)' }}>Bridge</span>
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {user ? (
            <>
              <NavLink to="/dashboard" className="nav-link" onClick={closeMenu}>
                <LayoutDashboard size={17} /> Dashboard
              </NavLink>
              <NavLink to="/matches" className="nav-link" onClick={closeMenu}>
                <Sparkles size={17} /> AI Matches
              </NavLink>
              <NavLink to="/explore" className="nav-link" onClick={closeMenu}>
                <Compass size={17} /> Explore Colleges
              </NavLink>
              <NavLink to="/exchanges" className="nav-link" onClick={closeMenu}>
                <Repeat size={17} /> Exchanges
              </NavLink>
              <NavLink to="/messages" className="nav-link" onClick={closeMenu}>
                <MessageSquare size={17} /> Messages
              </NavLink>
              <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                <User size={17} /> Profile
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/explore" className="nav-link" onClick={closeMenu}>
                <Compass size={17} /> Explore Students
              </NavLink>
              <NavLink to="/auth" className="nav-link" onClick={closeMenu}>
                Sign In
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="credits-pill" title="SkillBridge Exchange Credits">
                <Coins size={15} /> {user.skillCredits ?? 100} Credits
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut size={16} />
                <span className="hide-sm">Logout</span>
              </button>
            </>
          ) : (
            <Link to="/auth?mode=register" className="btn btn-primary btn-sm">
              Join SkillBridge
            </Link>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
