import { Link } from "react-router-dom";

function ServiceListingCard({ service }) {
  return (
    <div className="col-12 col-sm-6 col-lg-4">
      <div className="listing-card h-100">
        {service.image && (
          <Link
            to={`/service/${service.slug}`}
            className="listing-card-image-wrap"
            aria-label={`View ${service.name}`}
          >
            <img
              src={service.image}
              alt={service.name}
              className="listing-card-image"
              loading="lazy"
            />
          </Link>
        )}

        <div className="listing-card-content">
          <div className="d-flex justify-content-between align-items-center gap-2">
            <span className="service-status">
              {service.active ? "Available · IST" : "Inactive"}
            </span>
            <span className="service-price-chip">{service.priceBasis}</span>
          </div>

          <h5 className="mt-3">{service.name}</h5>

          <p>{service.description}</p>

          <div className="service-information">
            <div>
              <small>Price (INR)</small>
              <strong>{service.priceBasis}</strong>
            </div>

            <div>
              <small>Duration</small>
              <strong>{service.duration}</strong>
            </div>
          </div>

          <Link
            to={`/service/${service.slug}`}
            className="btn btn-primary w-100 mt-3"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ServiceListingCard;
