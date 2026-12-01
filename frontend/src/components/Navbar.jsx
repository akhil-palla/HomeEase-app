import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useServiceArea } from "../context/ServiceAreaContext";
import { serviceAreas } from "../data/serviceAreas";

function Navbar() {
  const { currentUser, logoutUser } = useAuth();
  const { selectedLocation, setSelectedLocation } = useServiceArea();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dashboardPathByRole = {
    Customer: "/customer/dashboard",
    Provider: "/provider/dashboard",
    Admin: "/admin/dashboard",
  };
  const dashboardPath = currentUser
    ? dashboardPathByRole[currentUser.role]
    : null;
  const isDashboard = dashboardPath === location.pathname;

  useEffect(() => {
    if (!selectedLocation && serviceAreas.includes("Hyderabad")) {
      setSelectedLocation("Hyderabad");
    }
  }, [selectedLocation, setSelectedLocation]);

  if (isDashboard) {
    return (
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-bold fs-3" to="/">
            Home<span className="brand-highlight">Ease</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#homeNavbar"
            aria-controls="homeNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="homeNavbar">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
              <li className="nav-item">
                <Link className="nav-link" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/services">Services</Link>
              </li>
              {dashboardPath && (
                <li className="nav-item">
                  <Link className="nav-link" to={dashboardPath}>Dashboard</Link>
                </li>
              )}
              <li className="nav-item">
                <Link className="nav-link" to="/#about">About Us</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/#contact">Contact</Link>
              </li>
              {currentUser ? (
                <li className="nav-item">
                  <div className="nav-auth d-flex align-items-center gap-3">
                    <span>Hi, {currentUser.fullName}</span>
                    <button
                      onClick={logoutUser}
                      className="btn btn-outline-danger nav-logout"
                    >
                      Logout
                    </button>
                  </div>
                </li>
              ) : (
                <>
                  <li className="nav-item">
                    <Link to="/login" className="btn btn-outline-primary">
                      Login
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link to="/register" className="btn btn-primary">
                      Get Started
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
    );
  }

  function handleSearch(event) {
    event.preventDefault();
    const query = searchTerm.trim();
    setIsMenuOpen(false);
    navigate(query ? `/services?search=${encodeURIComponent(query)}` : "/services");
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <nav className="navbar navbar-expand-lg he-navbar">
      <div className="container he-navbar-container">
        <Link className="navbar-brand he-brand" to="/" onClick={closeMenu}>
          Home<span className="brand-highlight">Ease</span>
        </Link>

        <button
          className="navbar-toggler he-menu-toggle"
          type="button"
          aria-controls="homeEaseNavbar"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        >
          <span className="he-menu-icon" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        <div
          className={`collapse navbar-collapse he-navbar-collapse${isMenuOpen ? " show" : ""}`}
          id="homeEaseNavbar"
        >
          <div className="he-location-control">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="he-location-icon"
            >
              <path
                d="M19 10.1c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.7" />
            </svg>
            <select
              aria-label="Choose your location"
              value={selectedLocation}
              onChange={(event) => setSelectedLocation(event.target.value)}
              className="he-location-select"
            >
              <option value="" disabled>Select location</option>
              {serviceAreas.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>

          <form className="he-search" role="search" onSubmit={handleSearch}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="he-search-icon"
            >
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              aria-label="Search home services"
              placeholder="Search cleaning, AC service, plumbing..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="he-navbar-links">
            <Link to="/" className="he-nav-link" onClick={closeMenu}>Home</Link>
            <Link to="/services" className="he-nav-link" onClick={closeMenu}>Services</Link>
            {dashboardPath && (
              <Link to={dashboardPath} className="he-nav-link" onClick={closeMenu}>
                Dashboard
              </Link>
            )}
            <Link to="/#about" className="he-nav-link" onClick={closeMenu}>About</Link>
            <Link to="/#contact" className="he-nav-link" onClick={closeMenu}>Contact</Link>
            {currentUser ? (
              <div className="he-account-actions">
                <span className="he-user-greeting">Hi, {currentUser.fullName}</span>
                <button
                  type="button"
                  className="he-login-button"
                  onClick={() => {
                    logoutUser();
                    closeMenu();
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="he-account-actions">
                <Link to="/login" className="he-login-button" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="he-signup-button" onClick={closeMenu}>
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
