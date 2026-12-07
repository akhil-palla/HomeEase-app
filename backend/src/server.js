import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, async (error) => {
            if (error) {
                console.error("Server startup failed:", error.message);
                await pool.end();
                process.exit(1);
            }

            console.log(`HomeEase server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        await pool.end();
        process.exit(1);
    }
};

startServer();