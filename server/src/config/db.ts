import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/tic-tac-toe";

export const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("✅ Connected to MongoDB");
    return true;
  } catch (err: any) {
    console.warn("⚠️ MongoDB not available — running without database (in-memory only).");
    console.warn("   Reason:", err.message);
    return false;
  }
};
