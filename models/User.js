// ============================================
// User Model — models/User.js
// ============================================
// This file defines the "User" data model using Mongoose.
//
// 📖 What is a Model?
// A model is a constructor compiled from a Schema definition.
// It represents a collection in MongoDB and provides an
// interface to interact with the documents in that collection.
//
// 📖 What is a Schema?
// A Schema defines the structure (shape) of documents
// within a MongoDB collection. It specifies:
//   - Field names
//   - Data types (String, Number, Date, etc.)
//   - Validation rules (required, unique, min, max, etc.)
//   - Default values
// ============================================

// --- Import Mongoose ---
// Mongoose is an ODM (Object Data Modeling) library for MongoDB.
// It provides a schema-based solution to model application data.
const mongoose = require("mongoose");

// ============================================
// Define the User Schema
// ============================================
// The Schema constructor takes an object where:
//   - Each key is a field name
//   - Each value is a configuration object for that field
//
// Common Schema types:
//   String, Number, Date, Boolean, Array, ObjectId, etc.
//
// Common validation options:
//   required  → field must be provided
//   unique    → no two documents can share the same value
//   default   → fallback value if none is provided
//   minlength / maxlength → for String length validation
//   min / max → for Number range validation
// ============================================
const userSchema = new mongoose.Schema({
  // --- name ---
  // The user's full name.
  // Type: String
  // Validation: required — the user must provide a name.
  // trim: true — automatically removes leading/trailing whitespace.
  name: {
    type: String,
    required: [true, "Please provide a name"], // Custom error message
    trim: true,
  },

  // --- email ---
  // The user's email address.
  // Type: String
  // Validation:
  //   required — must be provided
  //   unique   — no two users can share the same email
  // Note: "unique" is NOT a validator, it creates a MongoDB index.
  //       If a duplicate is inserted, MongoDB will throw error code 11000.
  email: {
    type: String,
    required: [true, "Please provide an email"],
    unique: true,
    trim: true,
    lowercase: true, // Automatically converts email to lowercase
  },

  // --- age ---
  // The user's age.
  // Type: Number
  // Validation: none (optional field)
  age: {
    type: Number,
  },

  // --- createdAt ---
  // Timestamp indicating when the user document was created.
  // Type: Date
  // Default: Date.now — automatically set to the current date/time
  //          when a new document is created.
  createdAt: {
    type: Date,
    default: Date.now, // Note: No parentheses — we pass the function reference
  },
});

// ============================================
// Create and Export the Model
// ============================================
// mongoose.model() takes two arguments:
//   1. The model name ("User") — Mongoose will create/use a collection
//      named "users" (lowercase, pluralized) in MongoDB.
//   2. The schema to use for that model.
//
// This model provides methods like:
//   User.find()              → Get all users
//   User.findById(id)        → Get one user by ID
//   User.create(data)        → Create a new user
//   User.findByIdAndUpdate() → Update a user
//   User.findByIdAndDelete() → Delete a user
// ============================================
module.exports = mongoose.model("User", userSchema);
