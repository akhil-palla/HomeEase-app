
import { Link } from "react-router-dom";

function ServiceCard({ category }) {
  return (
    <div className="col-6 col-sm-4 col-lg-2">
      <Link to={category.to} className="home-category-card">
        <div className="home-category-image-wrap">
          <img
            src={category.image}
            alt=""
            className="home-category-image"
            loading="lazy"
          />
        </div>
        <span className="home-category-name">{category.name}</span>
        <span className="home-category-description">{category.description}</span>
        </Link>
    </div>
  );
}

export default ServiceCard;
