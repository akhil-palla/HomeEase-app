
import { Link } from "react-router-dom";

function ServiceCard({ category }) {

  return (

    <div className="col-12 col-sm-6 col-lg-3">

      <div className="service-card">

        <div className="service-icon">
          {category.icon}
        </div>

        <h5>{category.name}</h5>

        <p>{category.description}</p>

        <Link
          to={`/services/${category.slug}`}
          className="btn btn-outline-primary btn-sm"
        >
          Explore Services
        </Link>

      </div>

    </div>

  );
}

export default ServiceCard;
