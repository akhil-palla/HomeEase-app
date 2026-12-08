import express from "express";
import cors from "cors";
import morgan from "morgan";

import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import providerRoutes from "./routes/providerRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
const app = express();

// Global middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "HomeEase API is running successfully"
    });
});

// API routes
// Authentication routes
app.use("/api/auth",authRoutes)
// Booking routes
app.use("/api/bookings", bookingRoutes);
// Address routes
app.use("/api/addresses", addressRoutes);
// Category routes
app.use("/api/categories", categoryRoutes);
// Service routes
app.use("/api/services", serviceRoutes);
// Provider routes
app.use("/api/providers", providerRoutes);
// Notification routes
app.use("/api/notifications", notificationRoutes);
// Payment routes
app.use("/api/payments", paymentRoutes);
// Complaint routes
app.use("/api/complaints", complaintRoutes);
// Admin routes
app.use("/api/admin", adminRoutes);

// 404 middleware
app.use(notFound);

// Central error-handling middleware
app.use(errorHandler);

export default app;