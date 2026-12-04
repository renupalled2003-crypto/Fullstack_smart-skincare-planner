import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="navbar">
      <Link to={user ? "/dashboard" : "/login"} className="brand"><span className="brand-icon">✿</span> GlowPlan</Link>
      <div className="nav-links">
        {user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/routine">My Routine</NavLink>
            <NavLink to="/skin-profile">Skin Profile</NavLink>
            <NavLink to="/products">Product Guide</NavLink>
            <NavLink to="/profile">Profile</NavLink>
            <button onClick={() => { logout(); navigate("/login"); }}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
