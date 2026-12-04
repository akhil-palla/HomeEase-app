import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ROLE_AVATARS, useAuth } from "../context/AuthContext";
import { useServiceArea } from "../context/ServiceAreaContext";
import { serviceAreas } from "../data/serviceAreas";
import { formatISTTime } from "../utils/formatters";

function Navbar() {
  const { currentUser, logoutUser } = useAuth();
  const { selectedLocation, setSelectedLocation } = useServiceArea();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoginMenuOpen, setIsLoginMenuOpen] = useState(false);
  const [istClock, setIstClock] = useState(() => formatISTTime());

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

  useEffect(() => {
    const timer = setInterval(() => {
      setIstClock(formatISTTime());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    const query = searchTerm.trim();
    setIsMenuOpen(false);
    navigate(query ? `/services?search=${encodeURIComponent(query)}` : "/services");
  }

  function closeMenu() {
    setIsMenuOpen(false);
    setIsLoginMenuOpen(false);
  }

  function handleLogout() {
    logoutUser();
    closeMenu();
    navigate("/");
  }

  const userAvatar =
    currentUser?.avatar ||
    ROLE_AVATARS[currentUser?.role] ||
    "/images/avatars/customer.jpg";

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
                <span className="he-ist-pill" title="Indian Standard Time (UTC+05:30)">
                  🕒 {istClock}
                </span>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/services">Services</Link>
              </li>
              {dashboardPath && (
                <li className="nav-item">
                  <Link className="nav-link fw-semibold" to={dashboardPath}>
                    Dashboard
                  </Link>
                </li>
              )}
              {currentUser ? (
                <li className="nav-item">
                  <div className="nav-auth d-flex align-items-center gap-2">
                    <img
                      src={userAvatar}
                      alt={currentUser.fullName}
                      className="he-nav-avatar"
                    />
                    <div className="he-nav-user-meta">
                      <span>{currentUser.fullName}</span>
                      <small>{currentUser.role}</small>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="btn btn-outline-danger nav-logout"
                    >
                      Logout
                    </button>
                  </div>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </nav>
    );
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
            <span className="he-ist-pill" title="Indian Standard Time (UTC+05:30)">
              🕒 {istClock}
            </span>
            <Link to="/" className="he-nav-link" onClick={closeMenu}>Home</Link>
            <Link to="/services" className="he-nav-link" onClick={closeMenu}>Services</Link>
            {dashboardPath && (
              <Link to={dashboardPath} className="he-nav-link" onClick={closeMenu}>
                Dashboard
              </Link>
            )}
            <Link to="/#about" className="he-nav-link" onClick={closeMenu}>About</Link>
            {currentUser ? (
              <div className="he-account-actions">
                <Link to={dashboardPath || "/"} className="he-user-pill" onClick={closeMenu}>
                  <img
                    src={userAvatar}
                    alt={currentUser.fullName}
                    className="he-nav-avatar"
                  />
                  <span>
                    {currentUser.fullName}
                    <small>{currentUser.role}</small>
                  </span>
                </Link>
                <button
                  type="button"
                  className="he-login-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="he-account-actions">
                <div className="he-login-dropdown">
                  <button
                    type="button"
                    className="he-login-button he-login-dropdown-trigger"
                    aria-expanded={isLoginMenuOpen}
                    onClick={() => setIsLoginMenuOpen((open) => !open)}
                  >
                    Login ▾
                  </button>
                  {isLoginMenuOpen && (
                    <div className="he-login-menu" role="menu">
                      <Link
                        to="/login/customer"
                        className="he-login-menu-item"
                        onClick={closeMenu}
                      >
                        <img src="/images/avatars/customer.jpg" alt="" />
                        <div>
                          <strong>Customer Login</strong>
                          <small>Book & track services</small>
                        </div>
                      </Link>
                      <Link
                        to="/login/provider"
                        className="he-login-menu-item"
                        onClick={closeMenu}
                      >
                        <img src="/images/avatars/provider.jpg" alt="" />
                        <div>
                          <strong>Provider Login</strong>
                          <small>Manage jobs & IST slots</small>
                        </div>
                      </Link>
                      <Link
                        to="/login/admin"
                        className="he-login-menu-item"
                        onClick={closeMenu}
                      >
                        <img src="/images/avatars/admin.svg" alt="" />
                        <div>
                          <strong>Admin Login</strong>
                          <small>Operations & INR reports</small>
                        </div>
                      </Link>
                    </div>
                  )}
                </div>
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
