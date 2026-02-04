/**
 * Users API Routes
 * 
 * This file handles the following endpoints:
 * - GET /api/users - Retrieve all users from the database
 * - POST /api/users - Create a new user in the database
 */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

/**
 * GET /api/users
 * 
 * Retrieves all users from the database.
 * Returns users sorted by creation date (newest first).
 * 
 * @returns JSON array of all users or error message
 */
export async function GET() {
  try {
    // Connect to the database
    await connectDB();

    // Fetch all users from the database
    // .find({}) returns all documents in the collection
    // .sort({ createdAt: -1 }) sorts by creation date, newest first
    const users = await User.find({}).sort({ createdAt: -1 });

    // Return successful response with users array
    return NextResponse.json(
      {
        success: true,
        message: "Users retrieved successfully",
        count: users.length,
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    // Log the error for debugging
    console.error("Error fetching users:", error);

    // Check if it's a configuration error
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const isConfigError = errorMessage.includes("MONGODB_URI");
    
    // Return error response with helpful message
    return NextResponse.json(
      {
        success: false,
        message: isConfigError 
          ? "Database not configured. Please set up MONGODB_URI in the Vars section of the sidebar."
          : "Failed to fetch users",
        error: errorMessage,
        setup: isConfigError ? {
          step1: "Click the 'Vars' button in the sidebar",
          step2: "Add a new variable: MONGODB_URI",
          step3: "Use your MongoDB Atlas connection string or local MongoDB URI",
          example: "mongodb+srv://username:password@cluster.mongodb.net/mydb"
        } : undefined
      },
      { status: isConfigError ? 503 : 500 }
    );
  }
}

/**
 * POST /api/users
 * 
 * Creates a new user in the database.
 * Expects JSON body with: name (required), email (required), age (optional)
 * 
 * @param request - The incoming request with user data in body
 * @returns JSON with the created user or error message
 */
export async function POST(request: NextRequest) {
  try {
    // Connect to the database
    await connectDB();

    // Parse the JSON body from the request
    const body = await request.json();

    // Destructure the required fields from the body
    const { name, email, age } = body;

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        {
          success: false,
          message: "Name and email are required fields",
        },
        { status: 400 }
      );
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "A user with this email already exists",
        },
        { status: 409 } // 409 Conflict
      );
    }

    // Create a new user document using the User model
    // Mongoose will validate the data against the schema
    const newUser = await User.create({
      name,
      email,
      age,
    });

    // Return successful response with the created user
    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        data: newUser,
      },
      { status: 201 } // 201 Created
    );
  } catch (error) {
    // Log the error for debugging
    console.error("Error creating user:", error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json(
        {
          success: false,
          message: "Validation error",
          error: error.message,
        },
        { status: 400 }
      );
    }

    // Return generic error response
    return NextResponse.json(
      {
        success: false,
        message: "Failed to create user",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
