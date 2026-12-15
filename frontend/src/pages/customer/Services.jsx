
import { useParams, Link, useSearchParams, useNavigate } from "react-router-dom";

import { useCatalog } from "../../context/CatalogContext";
import FeedbackState from "../../components/FeedbackState";

import ServiceListingCard from "../../components/ServiceListingCard";
import { useServiceArea } from "../../context/ServiceAreaContext";

function Services() {
  const { categorySlug, subcategorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { selectedLocation } = useServiceArea();
  const { services, categories, loading, error, reloadCatalog } = useCatalog();
  const searchTerm = searchParams.get("search") || "";
  const selectedCategory = categorySlug || "all";
  const selectedSubcategory = subcategorySlug || "all";

  const activeCategory = categories.find(
    (category) => category.slug === selectedCategory
  );
  const activeSubcategory = activeCategory?.subcategories.find(
    (sub) => sub.slug === selectedSubcategory
  );

  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" ||
      service.categorySlug === selectedCategory;
    const matchesSubcategory =
      selectedSubcategory === "all" ||
      (service.subcategorySlug || service.slug) === selectedSubcategory;

    return service.active && matchesSearch && matchesCategory && matchesSubcategory;
  });

  function clearFilters() {
    navigate("/services");
  }

  function handleCategoryChange(nextCategory) {
    const pathname = nextCategory === "all"
      ? "/services"
      : `/services/${nextCategory}`;
    const query = searchParams.toString();

    navigate(query ? `${pathname}?${query}` : pathname);
  }

  function handleSubcategoryChange(nextSubcategory) {
    if (!activeCategory) {
      return;
    }
    const pathname = nextSubcategory === "all"
      ? `/services/${activeCategory.slug}`
      : `/services/${activeCategory.slug}/${nextSubcategory}`;
    const query = searchParams.toString();

    navigate(query ? `${pathname}?${query}` : pathname);
  }


  if (loading || error) {
    return (
      <div className="container py-5">
        <FeedbackState
          type={loading ? "loading" : "error"}
          title={loading ? "Loading services..." : "Could not load services"}
          message={loading ? "Fetching the latest services and prices." : error}
          actionLabel={error ? "Try again" : undefined}
          onAction={error ? reloadCatalog : undefined}
        />
      </div>
    );
  }

  return (

    <div className="services-page">

      {/* PAGE HEADER */}

      <section className="services-page-header">

        <div className="container">

          <h1>
            {activeSubcategory
              ? activeSubcategory.name
              : activeCategory
              ? activeCategory.name
              : "Explore Our Services"}
          </h1>

          <p>
            {activeSubcategory
              ? activeSubcategory.description
              : activeCategory
              ? activeCategory.description
              : "Find trusted professionals for your home needs."}
          </p>
          {selectedLocation && (
            <p className="service-area-note" role="status">
              Selected service area: <strong>{selectedLocation}</strong>.
              The demo catalogue is not filtered by city availability.
            </p>
          )}

          <div className="breadcrumb-area">
            <Link to="/">Home</Link>
            <span>/</span>
            {activeCategory ? (
              <Link to="/services">Services</Link>
            ) : (
              <span>Services</span>
            )}
            {activeCategory && (
              <>
                <span>/</span>
                {activeSubcategory ? (
                  <Link to={`/services/${activeCategory.slug}`}>
                    {activeCategory.name}
                  </Link>
                ) : (
                  <span>{activeCategory.name}</span>
                )}
              </>
            )}
            {activeSubcategory && (
              <>
                <span>/</span>
                <span>{activeSubcategory.name}</span>
              </>
            )}
          </div>

        </div>

      </section>


      {/* SEARCH AND FILTER */}

      <section className="service-filter-section">

        <div className="container">

          <div className="filter-panel">

            <div className="row g-3 align-items-end">

              {/* SEARCH */}

              <div className="col-12 col-md-5">

                <label className="form-label">
                  Search Services
                </label>

                <input
                  type="text"
                  className="form-control filter-input"
                  placeholder="Search bathroom cleaning, sofa cleaning, AC repair..."
                  value={searchTerm}
                  onChange={(event) => {
                    const query = event.target.value;
                    setSearchParams(
                      query ? { search: query } : {},
                      { replace: true }
                    );
                  }}
                />

              </div>


              {/* CATEGORY FILTER */}

              <div className="col-12 col-md-3">

                <label className="form-label">
                  Select Category
                </label>

                <select
                  className="form-select filter-input"
                  value={selectedCategory}
                  onChange={(event) =>
                    handleCategoryChange(event.target.value)
                  }
                >

                  <option value="all">
                    All Categories
                  </option>

                  {categories.map((category) => (

                    <option
                      key={category.id}
                      value={category.slug}
                    >
                      {category.name}
                    </option>

                  ))}

                </select>

              </div>


              {/* SUBCATEGORY FILTER */}

              <div className="col-12 col-md-2">

                <label className="form-label">
                  Subcategory
                </label>

                <select
                  className="form-select filter-input"
                  value={selectedSubcategory}
                  disabled={!activeCategory}
                  onChange={(event) =>
                    handleSubcategoryChange(event.target.value)
                  }
                >

                  <option value="all">
                    {activeCategory ? `All ${activeCategory.name}` : "All Subcategories"}
                  </option>

                  {activeCategory?.subcategories.map((sub) => (

                    <option
                      key={sub.id}
                      value={sub.slug}
                    >
                      {sub.name}
                    </option>

                  ))}

                </select>

              </div>


              {/* CLEAR FILTER */}

              <div className="col-12 col-md-2">

                <button
                  className="btn btn-outline-secondary w-100"
                  onClick={clearFilters}
                >
                  Clear
                </button>

              </div>

            </div>

            {/* CATEGORY & SUBCATEGORY CHIPS */}
            <div className="category-chips-wrapper">
              <div className="category-chips-group" role="group" aria-label="Service categories">
                <button
                  type="button"
                  className={`category-chip ${selectedCategory === "all" ? "active" : ""}`}
                  onClick={() => handleCategoryChange("all")}
                >
                  All Categories
                </button>
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category.id}
                    className={`category-chip ${selectedCategory === category.slug ? "active" : ""}`}
                    onClick={() => handleCategoryChange(category.slug)}
                  >
                    <span aria-hidden="true">{category.icon}</span> {category.name}
                  </button>
                ))}
              </div>

              {activeCategory && (
                <div className="subcategory-chips-group" role="group" aria-label={`${activeCategory.name} subcategories`}>
                  <span className="subcategory-chips-label">
                    {activeCategory.name} Subcategories:
                  </span>
                  <button
                    type="button"
                    className={`subcategory-chip ${selectedSubcategory === "all" ? "active" : ""}`}
                    onClick={() => handleSubcategoryChange("all")}
                  >
                    All
                  </button>
                  {activeCategory.subcategories.map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      className={`subcategory-chip ${selectedSubcategory === sub.slug ? "active" : ""}`}
                      onClick={() => handleSubcategoryChange(sub.slug)}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </section>


      {/* SERVICE RESULTS */}

      <section className="service-results-section">

        <div className="container">

          <div className="results-heading">

            <div>

              <h2>Available Services</h2>

              <p>
                Showing {filteredServices.length} services
              </p>

            </div>

          </div>


          {/* SERVICE CARDS */}

          {filteredServices.length > 0 ? (

            <div className="row g-4">

              {filteredServices.map((service) => (

                <ServiceListingCard
                  key={service.id}
                  service={service}
                />

              ))}

            </div>

          ) : (

            <div className="empty-results">

              <h4>No Services Found</h4>

              <p>
                Try another search term or select a different category.
              </p>

              <button
                className="btn btn-primary"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>

          )}

        </div>

      </section>

    </div>

  );

}

export default Services;
