// ============================================
// User Routes — routes/userRoutes.js
// ============================================
// This file defines the API ENDPOINTS for User operations.
//
// 📖 What is a Route?
// A route defines a mapping between:
//   - An HTTP method (GET, POST, PUT, DELETE)
//   - A URL path (e.g., "/users", "/users/:id")
//   - A controller function that handles the request
//
// 📖 Why use express.Router()?
// Router is a mini Express application that only handles routes.
// It allows us to group related routes in a separate file,
// keeping the code organized and modular.
// The router is then "mounted" onto a base path in server.js.
//
// 📖 Route Parameters (:id)
// The colon (:) in "/users/:id" defines a DYNAMIC route segment.
// Express captures the value from the URL and stores it in req.params.
// Example: DELETE /api/users/65a1b2c3d4e5f → req.params.id = "65a1b2c3d4e5f"
// ============================================

// --- Import Express ---
const express = require("express");

// --- Create a Router instance ---
// express.Router() creates a modular, mountable route handler.
const router = express.Router();

// --- Import Controller Functions ---
// These functions contain the actual business logic for each route.
const {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
} = require("../controllers/userController");

// ============================================
// Define Routes
// ============================================
//
// Route Table:
// ┌──────────┬─────────────┬─────────────────────────────┐
// │  Method  │  Endpoint   │  Description                │
// ├──────────┼─────────────┼─────────────────────────────┤
// │  GET     │  /users     │  Get all users              │
// │  POST    │  /users     │  Create a new user          │
// │  PUT     │  /users/:id │  Update a user by ID        │
// │  DELETE  │  /users/:id │  Delete a user by ID        │
// └──────────┴─────────────┴─────────────────────────────┘
//
// Note: The base path "/api" is added when mounting
// this router in server.js → app.use("/api", userRoutes)
// So the full paths become: /api/users, /api/users/:id
// ============================================

// --- GET /users ---
// Retrieves all users from the database.
// Handler: getAllUsers (from userController.js)
router.get("/users", getAllUsers);

// --- POST /users ---
// Creates a new user in the database.
// The client must send user data in the request body (JSON).
// Handler: createUser (from userController.js)
router.post("/users", createUser);

// --- PUT /users/:id ---
// Updates an existing user identified by the :id parameter.
// The client sends the updated fields in the request body.
// Handler: updateUser (from userController.js)
router.put("/users/:id", updateUser);

// --- DELETE /users/:id ---
// Deletes a user identified by the :id parameter.
// Handler: deleteUser (from userController.js)
router.delete("/users/:id", deleteUser);

// ============================================
// Export the Router
// ============================================
// This router is imported in server.js and mounted with:
//   app.use("/api", userRoutes)
module.exports = router;
