// Services and categories, loaded once from the backend and shared by every page.
//
//   GET /api/categories  -> the category cards
//   GET /api/services    -> every active service
//
// The objects are reshaped to match what the pages already used
// (the old data/services.js), so the pages did not need redesigning.

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
import { formatINRWithCode, IST_SERVICE_HOURS } from "../utils/formatters";

const DEFAULT_IMAGE = "/images/default-service.jpg";

// 180-300 minutes -> "3–5 hrs", 45-60 -> "45–60 mins"
export function formatDuration(minMins, maxMins) {
  const min = Number(minMins) || 0;
  const max = Number(maxMins) || min;
  if (!min) return "";
  const hours = (mins) => Number((mins / 60).toFixed(1));
  if (min >= 60) {
    return min === max ? `${hours(min)} hrs` : `${hours(min)}–${hours(max)} hrs`;
  }
  return min === max ? `${min} mins` : `${min}–${max} mins`;
}

export function toFrontendService(apiService) {
  const priceInr = Number(apiService.base_price) || 0;
  return {
    id: apiService.service_id,
    name: apiService.service_name,
    slug: apiService.slug,
    categorySlug: apiService.category_slug,
    categoryName: apiService.category_name,
    subcategorySlug: apiService.subcategory_slug || apiService.slug,
    image: apiService.image_url || DEFAULT_IMAGE,
    description: apiService.description || "",
    priceInr,
    priceBasis: formatINRWithCode(priceInr),
    duration: formatDuration(apiService.min_duration_mins, apiService.max_duration_mins),
    serviceHours: IST_SERVICE_HOURS,
    active: apiService.is_active,
  };
}

// Same shape the old data/categories.jsx built: each category with its services as "subcategories"
function buildCategories(apiCategories, services) {
  return apiCategories
    .map((category) => {
      const categoryServices = services.filter(
        (service) => service.active && service.categorySlug === category.slug
      );
      const image = category.image_url || DEFAULT_IMAGE;
      return {
        id: category.slug,
        categoryId: category.category_id,
        slug: category.slug,
        name: category.category_name,
        image,
        description:
          category.description ||
          `Explore our ${category.category_name.toLowerCase()} services.`,
        subcategories: categoryServices.map((service) => ({
          id: service.id,
          name: service.name,
          slug: service.subcategorySlug,
          serviceSlug: service.slug,
          categorySlug: service.categorySlug,
          image: service.image || image,
          description: service.description,
        })),
      };
    })
    .filter((category) => category.subcategories.length > 0);
}

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCatalog() {
    setLoading(true);
    setError("");
    try {
      const [categoryData, serviceData] = await Promise.all([
        api.get("/api/categories"),
        api.get("/api/services"),
      ]);
      const mappedServices = serviceData.services.map(toFrontendService);
      setServices(mappedServices);
      setCategories(buildCategories(categoryData.categories, mappedServices));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog();
  }, []);

  return (
    <CatalogContext.Provider
      value={{ services, categories, loading, error, reloadCatalog: loadCatalog }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error("useCatalog must be used within a CatalogProvider");
  }
  return context;
}
