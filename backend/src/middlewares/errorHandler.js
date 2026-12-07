export const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal server error";

    // PostgreSQL duplicate value error
    if (err.code === "23505") {
        statusCode = 409;
        message = "Record already exists";
    }

    // PostgreSQL foreign key violation
    if (err.code === "23503") {
        statusCode = 409;
        message = "Related record is missing or still in use";
    }

    // PostgreSQL check constraint violation
    if (err.code === "23514") {
        statusCode = 400;
        message = "Invalid data provided";
    }

    // PostgreSQL invalid data type
    if (err.code === "22P02") {
        statusCode = 400;
        message = "Invalid input format";
    }

    if (statusCode >= 500) {
        console.error(err);
        message = "Internal server error";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};