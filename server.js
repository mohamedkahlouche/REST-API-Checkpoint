// ============================================
// Main Server — server.js
// ============================================
// This is the ENTRY POINT of the application.
// It is responsible for:
//   1. Loading environment variables
//   2. Importing dependencies
//   3. Connecting to MongoDB
//   4. Configuring Express middleware
//   5. Registering API routes
//   6. Starting the HTTP server
//
// 📖 What is Express?
// Express is a fast, minimal web framework for Node.js.
// It simplifies the creation of HTTP servers and APIs
// by providing routing, middleware, and utility methods.
//
// 📖 What is Middleware?
// Middleware functions are functions that have access to
// the request (req), response (res), and the next middleware
// in the application's request-response cycle.
// They can:
//   - Execute code
//   - Modify req and res objects
//   - End the request-response cycle
//   - Call the next middleware with next()
// ============================================

// ============================================
// 1️⃣ LOAD ENVIRONMENT VARIABLES
// ============================================
// dotenv reads the .env file and loads the variables
// into process.env so they can be accessed anywhere
// in the application.
//
// { path: "./config/.env" } tells dotenv where to
// find the .env file (relative to project root).
// ============================================
require("dotenv").config({ path: "./config/.env" });

// ============================================
// 2️⃣ IMPORT DEPENDENCIES
// ============================================

// --- Express ---
// The web framework used to build the API.
const express = require("express");

// --- Mongoose ---
// The ODM (Object Data Modeling) library used to
// interact with MongoDB in an elegant, schema-based way.
const mongoose = require("mongoose");

// --- User Routes ---
// Import the router that contains all user-related endpoints.
const userRoutes = require("./routes/userRoutes");

// ============================================
// 3️⃣ INITIALIZE EXPRESS APPLICATION
// ============================================
// express() creates an Express application instance.
// This 'app' object is used to configure middleware,
// define routes, and start the server.
const app = express();

// ============================================
// 4️⃣ CONFIGURE MIDDLEWARE
// ============================================

// --- JSON Body Parser ---
// express.json() is a built-in middleware that parses
// incoming request bodies with JSON payloads.
// Without this, req.body would be undefined for POST/PUT requests.
//
// When a client sends a request with Content-Type: application/json,
// this middleware automatically parses the JSON string into
// a JavaScript object accessible via req.body.
app.use(express.json());

// ============================================
// 5️⃣ REGISTER API ROUTES
// ============================================
// app.use() mounts middleware or routers at a specified path.
//
// Here, we mount the userRoutes router at "/api".
// This means all routes defined in userRoutes.js will be
// prefixed with "/api":
//   GET    /api/users       → getAllUsers
//   POST   /api/users       → createUser
//   PUT    /api/users/:id   → updateUser
//   DELETE /api/users/:id   → deleteUser
app.use("/api", userRoutes);

// ============================================
// 6️⃣ ROOT ROUTE (Optional — for quick health check)
// ============================================
// A simple GET route at "/" to verify the server is running.
// This is useful when deploying or testing the server.
app.get("/", (req, res) => {
    res.json({
        message: "🚀 Welcome to the REST API!",
        endpoints: {
            getAllUsers: "GET    /api/users",
            createUser: "POST   /api/users",
            updateUser: "PUT    /api/users/:id",
            deleteUser: "DELETE /api/users/:id",
        },
    });
});

// ============================================
// 7️⃣ CONNECT TO MONGODB & START SERVER
// ============================================
// We first connect to MongoDB, and ONLY AFTER a successful
// connection do we start the Express server.
// This prevents the API from accepting requests before
// the database is ready.
//
// mongoose.connect() returns a Promise:
//   - .then()  → runs on successful connection
//   - .catch() → runs if the connection fails
//
// process.env.MONGO_URI → the connection string from .env
// process.env.PORT      → the port number from .env (default: 5000)
// ============================================

const PORT = process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        // ✅ MongoDB connection successful
        console.log("✅ MongoDB connected successfully");

        // Start the Express server AFTER database is connected
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api/users`);
        });
    })
    .catch((error) => {
        // ❌ MongoDB connection failed
        console.error("❌ MongoDB connection failed:", error.message);

        // Exit the process with failure code (1)
        // This prevents the server from running without a database
        process.exit(1);
    });
