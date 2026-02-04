/**
 * User Model
 * 
 * This file defines the Mongoose schema and model for the User entity.
 * The schema specifies the structure and validation rules for user documents.
 */

import mongoose, { Schema, Document, Model } from "mongoose";

/**
 * IUser Interface
 * 
 * TypeScript interface that defines the shape of a User document.
 * Extends Document to include Mongoose document methods and properties.
 */
export interface IUser extends Document {
  name: string;
  email: string;
  age?: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User Schema
 * 
 * Defines the structure of User documents in MongoDB.
 * Each field has type, validation, and other options specified.
 */
const UserSchema: Schema = new Schema(
  {
    // User's full name - required field
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true, // Remove whitespace from both ends
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    
    // User's email address - required and must be unique
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // Ensures no duplicate emails
      trim: true,
      lowercase: true, // Convert to lowercase before saving
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address",
      ],
    },
    
    // User's age - optional field with validation
    age: {
      type: Number,
      min: [0, "Age cannot be negative"],
      max: [150, "Age cannot exceed 150"],
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
  }
);

/**
 * Export the User Model
 * 
 * We check if the model already exists to prevent OverwriteModelError
 * in development when hot-reloading occurs.
 */
const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
