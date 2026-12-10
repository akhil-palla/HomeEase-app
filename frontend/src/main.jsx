import React from "react";
import ReactDom from "react-dom/client";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import "./index.css";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
import { CatalogProvider } from "./context/CatalogContext";

ReactDom.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <AuthProvider>
      <CatalogProvider>
        <BookingProvider>
          <App />
        </BookingProvider>
      </CatalogProvider>
    </AuthProvider>
  </React.StrictMode>
);
