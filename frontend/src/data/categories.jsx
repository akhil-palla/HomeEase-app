import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Categories.css";
import { services } from "./services";

const categoryMeta = {
  "home-cleaning": {
    name: "Home Cleaning",
    image: "/images/home-cleaning.jpg",
    description: "Bathroom cleaning, sofa cleaning, floor cleaning and full home care.",
  },
  "appliance-repair": {
    name: "Appliance Repair",
    image: "/images/Appliance Repair.jpg",
    description: "AC, refrigerator, washing machine and television repair services.",
  },
  electrician: {
    name: "Electrician",
    image: "/images/Electrician.jpg",
    description: "Electrical wiring, ceiling fans, lights and switch installations.",
  },
  plumbing: {
    name: "Plumbing",
    image: "/images/plumbing.jpg",
    description: "Tap repair, pipe leakage fixes, bathroom fittings and drainage.",
  },
  "salon-spa": {
    name: "Salon & Spa",
    image: "/images/Salon & Spa.jpg",
    description: "At-home haircut, facial and personal grooming services.",
  },
  painting: {
    name: "Painting",
    image: "/images/painting.jpg",
    description: "Interior, exterior and decorative wall texture painting.",
  },
  carpenter: {
    name: "Carpenter",
    image: "/images/carpenter.jpg",
    description: "Furniture repair, door adjustments and furniture assembly.",
  },
};

export const categories = [
  ...new Set(services.filter((service) => service.active).map((service) => service.categorySlug)),
].map((slug) => {
  const meta = categoryMeta[slug];
  const fallbackName = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  const name = meta?.name || fallbackName;
  const fallbackImage = meta?.image || "/images/default-service.jpg";

  const categoryServices = services.filter(
    (service) => service.active && service.categorySlug === slug
  );

  return {
    id: slug,
    slug,
    name,
    image: fallbackImage,
    description: meta?.description || `Explore our ${name.toLowerCase()} services.`,
    subcategories: categoryServices.map((service) => ({
      id: service.id,
      name: service.name,
      slug: service.subcategorySlug || service.slug,
      serviceSlug: service.slug,
      categorySlug: service.categorySlug,
      image: service.image || fallbackImage,
      description: service.description,
    })),
  };
});

function Categories({ showHeader = true }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const subcategoriesRef = useRef(null);
  const navigate = useNavigate();

  const selectedCategory =
    categories.find((category) => category.id === selectedCategoryId) || null;

  useEffect(() => {
    if (hasInteracted && selectedCategoryId && subcategoriesRef.current) {
      subcategoriesRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [hasInteracted, selectedCategoryId]);

  const handleCategoryClick = (category) => {
    setHasInteracted(true);
    setSelectedCategoryId((prevId) =>
      prevId === category.id ? null : category.id
    );
  };

  return (
    <div className="services-container">
      {showHeader && (
        <div className="categories-header">
          <span className="categories-kicker">SERVICE CATEGORIES</span>
          <h2>Browse Categories &amp; Subcategories</h2>
          <p>Click any category card to reveal its specialized subcategories.</p>
        </div>
      )}

      {/* Main Categories */}
      <div className="categories-grid" role="tablist" aria-label="Service categories">
        {categories.map((category) => {
          const isActive = selectedCategory?.id === category.id;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-expanded={isActive}
              aria-controls={isActive ? "subcategories-panel" : undefined}
              className={`category-card ${isActive ? "active" : ""}`}
              key={category.id}
              onClick={() => handleCategoryClick(category)}
            >
              <div className="category-image">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                />
                {isActive && (
                  <span className="category-active-pill">Selected</span>
                )}
              </div>

              <h3>{category.name}</h3>

              <p>{category.description}</p>

              <div className="category-card-footer">
                <span className="category-count">
                  {category.subcategories.length} Subcategories
                </span>
                <span className="category-toggle-hint" aria-hidden="true">
                  {isActive ? "Hide ▲" : "Explore ▼"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {!selectedCategory && (
        <div className="categories-prompt-banner" role="note">
          <span className="categories-prompt-dot" aria-hidden="true" />
          <span>Select a category above to explore its subcategories and service photos.</span>
        </div>
      )}

      {/* Subcategories */}
      {selectedCategory && (
        <div
          key={selectedCategory.id}
          id="subcategories-panel"
          ref={subcategoriesRef}
          className="subcategories-section"
          role="tabpanel"
          aria-label={`${selectedCategory.name} subcategories`}
        >
          <div className="subcategories-header">
            <div className="subcategories-title-group">
              <img
                src={selectedCategory.image}
                alt=""
                className="subcategories-header-thumb"
              />
              <div>
                <span className="subcategories-label">
                  Subcategories in · {selectedCategory.subcategories.length} services
                </span>
                <h3>{selectedCategory.name}</h3>
                <p className="subcategories-subtitle">{selectedCategory.description}</p>
              </div>
            </div>

            <div className="subcategories-header-actions">
              <Link
                to={`/services/${selectedCategory.slug}`}
                className="subcategories-view-all"
              >
                View all in {selectedCategory.name} →
              </Link>
              <button
                type="button"
                className="subcategories-close-btn"
                onClick={() => setSelectedCategoryId(null)}
                aria-label="Close subcategories panel"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="subcategories-grid">
            {selectedCategory.subcategories.map((sub, index) => (
              <article
                className="subcategory-card"
                key={sub.id}
                style={{ "--card-index": index }}
              >
                <div className="subcategory-image-wrap">
                  <img
                    src={sub.image}
                    alt={sub.name}
                    className="subcategory-image"
                    loading="lazy"
                    onError={(event) => {
                      if (event.currentTarget.dataset.fallbackApplied) {
                        return;
                      }
                      event.currentTarget.dataset.fallbackApplied = "true";
                      event.currentTarget.src = selectedCategory.image;
                    }}
                  />
                  <span className="subcategory-badge">{selectedCategory.name}</span>
                </div>

                <div className="subcategory-card-content">
                  <div className="subcategory-card-body">
                    <h4>{sub.name}</h4>
                    <p>{sub.description}</p>
                  </div>

                  <div className="subcategory-card-actions">
                    <button
                      type="button"
                      className="subcategory-primary-btn"
                      onClick={() => navigate(`/service/${sub.serviceSlug}`)}
                    >
                      <span>View Service</span>
                      <span className="subcategory-btn-arrow" aria-hidden="true">→</span>
                    </button>
                    <Link
                      to={`/services/${selectedCategory.slug}/${sub.slug}`}
                      className="subcategory-filter-link"
                    >
                      Browse
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;
