/**
 * User by ID API Routes
 * 
 * This file handles the following endpoints:
 * - GET /api/users/:id - Retrieve a specific user by ID
 * - PUT /api/users/:id - Update a user by ID
 * - DELETE /api/users/:id - Delete a user by ID
 */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import mongoose from "mongoose";

/**
 * Helper function to validate MongoDB ObjectId
 * 
 * @param id - The ID string to validate
 * @returns boolean - true if valid, false otherwise
 */
function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * GET /api/users/:id
 * 
 * Retrieves a specific user by their MongoDB ObjectId.
 * 
 * @param request - The incoming request
 * @param params - Route parameters containing the user ID
 * @returns JSON with the user data or error message
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params as required in Next.js 16
    const { id } = await params;

    // Validate the ObjectId format
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID format",
        },
        { status: 400 }
      );
    }

    // Connect to the database
    await connectDB();

    // Find the user by ID using findById
    const user = await User.findById(id);

    // Check if user exists
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    // Return the found user
    return NextResponse.json(
      {
        success: true,
        message: "User retrieved successfully",
        data: user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch user",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/:id
 * 
 * Updates an existing user by their MongoDB ObjectId.
 * Accepts partial updates - only provided fields will be updated.
 * 
 * @param request - The incoming request with update data in body
 * @param params - Route parameters containing the user ID
 * @returns JSON with the updated user or error message
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params as required in Next.js 16
    const { id } = await params;

    // Validate the ObjectId format
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID format",
        },
        { status: 400 }
      );
    }

    // Connect to the database
    await connectDB();

    // Parse the request body
    const body = await request.json();
    const { name, email, age } = body;

    // Check if at least one field is provided for update
    if (!name && !email && age === undefined) {
      return NextResponse.json(
        {
          success: false,
          message: "At least one field (name, email, or age) is required for update",
        },
        { status: 400 }
      );
    }

    // Build the update object with only provided fields
    // This allows partial updates
    const updateData: { name?: string; email?: string; age?: number } = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (age !== undefined) updateData.age = age;

    // If email is being updated, check for duplicates
    if (email) {
      const existingUser = await User.findOne({ 
        email, 
        _id: { $ne: id } // Exclude current user from check
      });
      if (existingUser) {
        return NextResponse.json(
          {
            success: false,
            message: "A user with this email already exists",
          },
          { status: 409 }
        );
      }
    }

    // Find and update the user
    // findByIdAndUpdate options:
    // - new: true returns the updated document instead of the original
    // - runValidators: true ensures schema validation runs on update
    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    // Check if user was found
    if (!updatedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    // Return the updated user
    return NextResponse.json(
      {
        success: true,
        message: "User updated successfully",
        data: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating user:", error);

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

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update user",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/users/:id
 * 
 * Deletes a user by their MongoDB ObjectId.
 * This operation is permanent and cannot be undone.
 * 
 * @param request - The incoming request
 * @param params - Route parameters containing the user ID
 * @returns JSON with success message or error
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params as required in Next.js 16
    const { id } = await params;

    // Validate the ObjectId format
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID format",
        },
        { status: 400 }
      );
    }

    // Connect to the database
    await connectDB();

    // Find and delete the user
    // findByIdAndDelete returns the deleted document or null
    const deletedUser = await User.findByIdAndDelete(id);

    // Check if user was found and deleted
    if (!deletedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    // Return success message with deleted user info
    return NextResponse.json(
      {
        success: true,
        message: "User deleted successfully",
        data: deletedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete user",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
