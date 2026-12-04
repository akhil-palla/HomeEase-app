import { Link } from "react-router-dom";

function HomeServiceCard({ service }) {
  return (
    <div className="col-12 col-sm-6 col-lg-4">
      <article className="home-popular-card h-100">
        <Link
          to={`/service/${service.slug}`}
          className="home-popular-image-link"
          aria-label={`View ${service.name}`}
        >
          <img
            src={service.image}
            alt={service.name}
            className="home-popular-image"
            loading="lazy"
          />
        </Link>

        <div className="home-popular-content">
          <div
            className="home-popular-rating"
            aria-label={`Sample rating: ${service.rating} out of 5`}
          >
            <span aria-hidden="true">★</span>
            <strong>{service.rating}</strong>
            <small>IST Slots Available</small>
          </div>

          <h3>
            <Link to={`/service/${service.slug}`}>{service.name}</Link>
          </h3>
          <p className="home-popular-description">{service.description}</p>

          <div className="home-popular-details">
            <div>
              <span>Starting from</span>
              <strong>{service.price}</strong>
            </div>
            <div>
              <span>Est. duration</span>
              <strong>{service.duration}</strong>
            </div>
          </div>

          <Link
            to={`/service/${service.slug}`}
            className="home-popular-button"
          >
            View service
          </Link>
        </div>
      </article>
    </div>
  );
}

export default HomeServiceCard;
