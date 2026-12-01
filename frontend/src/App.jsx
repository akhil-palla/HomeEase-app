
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
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import Register from "./pages/customer/Register";
import Login from "./pages/customer/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import ProviderDashboard from "./pages/provider/ProviderDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import NotFound from "./pages/NotFound";
import { ServiceAreaProvider } from "./context/ServiceAreaContext";

function App() {

  return (

    <BrowserRouter>
      <ServiceAreaProvider>
        <Navbar />

        <Routes>
          {/* Customer Homepage */}
          <Route path="/" element={<Home />} />

          {/* All Services */}
          <Route path="/services" element={<Services />} />

          {/* Category Filtered Services */}
          <Route path="/services/:categorySlug" element={<Services />} />

          {/* Individual Service Details */}
          <Route path="/service/:serviceSlug" element={<ServiceDetails />} />

          {/* Register Page */}
          <Route path="/register" element={<Register />} />

          {/* Login Page */}
          <Route path="/login" element={<Login />} />

          {/* Protected Booking Page */}
          <Route
            path="/booking/:serviceSlug"
            element={
              <ProtectedRoute>
                <Booking />
              </ProtectedRoute>
            }
          />

          <Route
            path="/customer/dashboard"
            element={
              <ProtectedRoute allowedRoles={["Customer"]}>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/provider/dashboard"
            element={
              <ProtectedRoute allowedRoles={["Provider"]}>
                <ProviderDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </ServiceAreaProvider>
    </BrowserRouter>

  );

}

export default App;
