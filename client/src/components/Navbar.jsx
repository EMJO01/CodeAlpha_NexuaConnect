import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        NEXUA <span className="tagline">Connect</span>
      </Link>
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/explore">Explore</Link>
            <Link to={`/profile/${user.id}`}>Profile</Link>
            <span>Hi, {user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}