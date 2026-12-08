import express from "express";
import cors from "cors";
import morgan from "morgan";

import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import providerRoutes from "./routes/providerRoutes.js";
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
//category routes
app.use("/api/categories", categoryRoutes);
//service routes
app.use("/api/services",serviceRoutes);
//provider routes
app.use("/api/providers", providerRoutes);
// 404 middleware
app.use(notFound);

// Central error-handling middleware
app.use(errorHandler);

export default app;