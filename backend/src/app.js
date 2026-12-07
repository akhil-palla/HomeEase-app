import express from "express";
import cors from "cors";
import morgan from "morgan";

import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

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
// Add routes here after implementing each module

// 404 middleware
app.use(notFound);

// Central error-handling middleware
app.use(errorHandler);

export default app;