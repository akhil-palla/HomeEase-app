
import { Link } from "react-router-dom";

function ServiceListingCard({ service }) {

  return (

    <div className="col-12 col-sm-6 col-lg-4">

      <div className="listing-card h-100">

        <div className="listing-card-content">

          <span className="service-status">
            {service.active ? "Available" : "Inactive"}
          </span>

          <h5 className="mt-3">
            {service.name}
          </h5>

          <p>
            {service.description}
          </p>

          <div className="service-information">

            <div>
              <small>Pricing</small>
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
