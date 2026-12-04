import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found-page">
      <img
        src="/images/not-found.svg"
        alt="Page not found"
        className="not-found-illustration"
      />

      <h1>404</h1>

      <h2>Page Not Found</h2>

      <p>
        Sorry, the page you are looking for does not exist
        or may have been moved.
      </p>

      <Link to="/" className="not-found-button">
        Back to Home
      </Link>
    </div>
  );
}

export default NotFound;
