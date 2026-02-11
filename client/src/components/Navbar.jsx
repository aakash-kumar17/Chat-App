import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link
          to="/"
          className="navbar-logo-section"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className="navbar-logo-icon">C</div>
          <span className="navbar-logo-text">ChatApp</span>
        </Link>

        {/* Center Links */}
        <div className="navbar-center">
          {user && (
            <Link to="/chat" className="navbar-link">
              Chat
            </Link>
          )}
        </div>

        {/* Auth Buttons */}
        <div className="navbar-buttons">
          {user ? (
            <>
              <span className="navbar-user-info">{user.username}</span>
              <button
                onClick={handleLogout}
                className="navbar-button logout"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "inherit",
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-button login">
                Login
              </Link>
              <Link to="/register" className="navbar-button register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
