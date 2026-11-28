
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/customer/Home";
import Services from "./pages/customer/Services";
import ServiceDetails from "./pages/customer/ServiceDetails";
import Booking from "./pages/customer/Booking";
import Register from "./pages/customer/Register";
import Login from "./pages/customer/Login";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {

  return (

    <BrowserRouter>

      <Navbar />

      <Routes>

        {/* Customer Homepage */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* All Services */}
        <Route
          path="/services"
          element={<Services />}
        />

        {/* Category Filtered Services */}
        <Route
          path="/services/:categorySlug"
          element={<Services />}
        />

        {/* Individual Service Details */}
        <Route
          path="/service/:serviceSlug"
          element={<ServiceDetails />}
        />

        {/* Register Page */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* Login Page */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Protected Booking Page */}
        <Route
          path="/booking/:serviceSlug"
          element={
            <ProtectedRoute>
              <Booking />
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;
