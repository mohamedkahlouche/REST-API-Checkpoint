// ============================================
// User Controller — controllers/userController.js
// ============================================
// This file contains the BUSINESS LOGIC for User operations.
//
// 📖 What is a Controller?
// A controller is a function that handles incoming HTTP requests,
// processes the data (interacts with the database via the Model),
// and sends back an HTTP response.
//
// 📖 Why separate Controllers from Routes?
// Separation of Concerns:
//   - Routes    → define WHICH endpoints exist and WHICH HTTP methods they accept
//   - Controllers → define WHAT happens when a request hits an endpoint
// This keeps the code modular, testable, and easy to maintain.
//
// 📖 Request Object Properties:
//   req.body   → Contains data sent in the request body (POST, PUT)
//                 Example: { "name": "John", "email": "john@email.com" }
//                 Requires express.json() middleware to parse.
//
//   req.params → Contains route parameters (dynamic segments in the URL)
//                 Example: For route /users/:id → req.params.id = "abc123"
//                 Used to identify a specific resource.
//
//   req.query  → Contains query string parameters (after ? in the URL)
//                 Example: /users?page=2&limit=10
//                 → req.query.page = "2", req.query.limit = "10"
//                 Used for filtering, sorting, pagination, etc.
// ============================================

// --- Import the User Model ---
// The model gives us access to Mongoose methods for CRUD operations.
const User = require("../models/User");

// ============================================
// 1️⃣ GET ALL USERS
// ============================================
// HTTP Method : GET
// Endpoint    : /api/users
// Description : Retrieves all user documents from the database.
// Mongoose    : User.find() — returns an array of all documents
//               in the "users" collection.
// ============================================
const getAllUsers = async (req, res) => {
    try {
        // User.find() with no arguments returns ALL documents.
        // You can also pass a filter object, e.g. User.find({ age: 25 })
        const users = await User.find();

        // Send a successful response with:
        //   - status 200 (OK)
        //   - a JSON object containing:
        //       success: boolean flag
        //       count:   number of users found (useful for the client)
        //       data:    the array of user documents
        res.status(200).json({
            success: true,
            count: users.length,
            data: users,
        });
    } catch (error) {
        // If something goes wrong (e.g., database connection issue),
        // send a 500 (Internal Server Error) response.
        res.status(500).json({
            success: false,
            message: "Server Error: Unable to fetch users",
            error: error.message,
        });
    }
};

// ============================================
// 2️⃣ CREATE A NEW USER
// ============================================
// HTTP Method : POST
// Endpoint    : /api/users
// Description : Creates a new user document in the database.
// Mongoose    : User.create(data) — creates and saves a new document.
//               It is a shorthand for:
//                 const user = new User(data);
//                 await user.save();
//
// 📖 POST vs PUT:
//   POST → Used to CREATE a new resource.
//           The server determines the URI of the new resource.
//           Sending the same POST request twice creates TWO resources.
//           NOT idempotent.
//
//   PUT  → Used to UPDATE (replace) an existing resource.
//           The client specifies the URI of the resource to update.
//           Sending the same PUT request twice has the same effect as once.
//           IS idempotent.
// ============================================
const createUser = async (req, res) => {
    try {
        // req.body contains the data sent by the client in JSON format.
        // Example: { "name": "John Doe", "email": "john@email.com", "age": 25 }
        // This requires the express.json() middleware to be enabled in server.js.
        const user = await User.create(req.body);

        // Send a 201 (Created) response with the newly created user.
        // Status 201 specifically indicates a resource was successfully created.
        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user,
        });
    } catch (error) {
        // Handle specific Mongoose errors:

        // --- Duplicate Key Error (code 11000) ---
        // This occurs when a user tries to register with an email
        // that already exists in the database (because email is unique).
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "A user with this email already exists",
            });
        }

        // --- Validation Error ---
        // This occurs when required fields are missing or
        // field values don't meet schema validation rules.
        if (error.name === "ValidationError") {
            // Extract all validation error messages into an array
            const messages = Object.values(error.errors).map((err) => err.message);
            return res.status(400).json({
                success: false,
                message: "Validation Error",
                errors: messages,
            });
        }

        // --- Generic Server Error ---
        res.status(500).json({
            success: false,
            message: "Server Error: Unable to create user",
            error: error.message,
        });
    }
};

// ============================================
// 3️⃣ UPDATE A USER BY ID
// ============================================
// HTTP Method : PUT
// Endpoint    : /api/users/:id
// Description : Updates an existing user document identified by its ID.
// Mongoose    : User.findByIdAndUpdate(id, data, options)
//   - id      → the document's _id (from req.params.id)
//   - data    → the new field values (from req.body)
//   - options →
//       new: true         → return the UPDATED document (default returns the old one)
//       runValidators: true → apply schema validation rules on the update
// ============================================
const updateUser = async (req, res) => {
    try {
        // req.params.id → the :id segment from the URL
        // Example: PUT /api/users/65a1b2c3d4e5f6a7b8c9d0e1
        //          → req.params.id = "65a1b2c3d4e5f6a7b8c9d0e1"
        const user = await User.findByIdAndUpdate(
            req.params.id, // The ID of the user to update
            req.body, // The new data to apply
            {
                new: true, // Return the modified document rather than the original
                runValidators: true, // Ensure the update respects schema validation
            }
        );

        // If no user is found with the given ID, user will be null.
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found — no user exists with the provided ID",
            });
        }

        // Send a 200 (OK) response with the updated user data.
        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: user,
        });
    } catch (error) {
        // Handle invalid MongoDB ObjectId format
        // (e.g., if someone sends "abc" instead of a valid 24-char hex string)
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error: Unable to update user",
            error: error.message,
        });
    }
};

// ============================================
// 4️⃣ DELETE A USER BY ID
// ============================================
// HTTP Method : DELETE
// Endpoint    : /api/users/:id
// Description : Deletes a user document identified by its ID.
// Mongoose    : User.findByIdAndDelete(id)
//   - Finds a document by _id and removes it from the collection.
//   - Returns the deleted document, or null if not found.
// ============================================
const deleteUser = async (req, res) => {
    try {
        // Find the user by ID and delete it
        const user = await User.findByIdAndDelete(req.params.id);

        // If no user is found with the given ID
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found — no user exists with the provided ID",
            });
        }

        // Send a 200 (OK) response confirming the deletion.
        // We also return the deleted user data so the client can confirm
        // which user was removed.
        res.status(200).json({
            success: true,
            message: "User deleted successfully",
            data: user,
        });
    } catch (error) {
        // Handle invalid MongoDB ObjectId format
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error: Unable to delete user",
            error: error.message,
        });
    }
};

// ============================================
// Export all controller functions
// ============================================
// We use module.exports to make these functions available
// to other files (specifically, the routes file).
module.exports = {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
};
