import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Categories.css";
import { useCatalog } from "../context/CatalogContext";

// Categories now come from the backend (see context/CatalogContext.jsx).

function Categories({ showHeader = true }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const subcategoriesRef = useRef(null);
  const navigate = useNavigate();
  const { categories } = useCatalog();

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
