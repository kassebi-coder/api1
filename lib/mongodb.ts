/**
 * MongoDB Connection Utility
 * 
 * This file handles the connection to MongoDB using Mongoose.
 * It implements a singleton pattern to reuse the connection across API routes.
 * This is important in serverless environments to avoid creating multiple connections.
 */

import mongoose from "mongoose";

// Define the type for the cached connection
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Declare global variable to persist connection across hot reloads in development
declare global {
  // eslint-disable-next-line no-var
  var myMongoose: MongooseCache | undefined;
}

// Get MongoDB URI from environment variables
const MONGODB_URI = process.env.MONGODB_URI;

/**
 * Validate MongoDB URI format
 * Must start with "mongodb://" or "mongodb+srv://"
 */
function validateMongoURI(uri: string | undefined): uri is string {
  if (!uri) return false;
  return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
}

// Initialize the cached connection object
// In development, use global variable to preserve connection across module reloads
let cached: MongooseCache = global.myMongoose || { conn: null, promise: null };

// Save to global in development
if (process.env.NODE_ENV === "development") {
  global.myMongoose = cached;
}

/**
 * Connect to MongoDB
 * 
 * This function checks if there's an existing connection.
 * If not, it creates a new connection and caches it.
 * 
 * @returns Promise<typeof mongoose> - The mongoose instance
 */
async function connectDB(): Promise<typeof mongoose> {
  // Validate MONGODB_URI before attempting connection
  if (!validateMongoURI(MONGODB_URI)) {
    const errorMessage = !MONGODB_URI
      ? "MONGODB_URI environment variable is not set. Please add it in the Vars section of the sidebar."
      : `Invalid MONGODB_URI format. Connection string must start with "mongodb://" or "mongodb+srv://". Current value starts with: "${MONGODB_URI.substring(0, 20)}..."`;
    
    throw new Error(errorMessage);
  }

  // If we have a cached connection, return it
  if (cached.conn) {
    return cached.conn;
  }

  // If there's no pending connection promise, create one
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Disable mongoose buffering
    };

    // Create the connection promise
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("MongoDB connected successfully");
      return mongoose;
    });
  }

  try {
    // Wait for the connection and cache it
    cached.conn = await cached.promise;
  } catch (e) {
    // Reset the promise on error so we can retry
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectDB;
