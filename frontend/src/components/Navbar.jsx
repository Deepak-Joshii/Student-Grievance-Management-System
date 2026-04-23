import { Link, useLocation } from "react-router-dom";
import "../styles/navbar.css";

function Navbar() {
  const location = useLocation();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const isHome = location.pathname === "/";

  return (
    <div className="navbar">
      <h2 className="logo">Student Grievance Management System</h2>

      <div className="nav-links">
        {!token && !isHome && (
          <Link to="/">Home</Link>
        )}
        {token && (
          <button onClick={handleLogout}>Logout</button>
        )}
      </div>
    </div>
  );
}

export default Navbar;
