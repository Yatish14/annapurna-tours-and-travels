import mongoose from "mongoose";
import User from "./models/User";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCached: GlobalMongoose;
}

let cached = globalThis.mongooseCached;

if (!cached) {
  cached = globalThis.mongooseCached = { conn: null, promise: null };
}

// Function to seed admin user if not exists
async function seedAdmin() {
  try {
    const adminPhone = "9999999999";
    const adminExists = await User.findOne({ phone: adminPhone, role: "admin" });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash("adminpassword", salt);
      await User.create({
        name: "System Admin",
        phone: adminPhone,
        passwordHash,
        role: "admin",
      });
      console.log("Admin account seeded successfully (Phone: 9999999999 / Password: adminpassword)");
    }
  } catch (err) {
    console.error("Failed to seed admin account:", err);
  }
}

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts).then(async (mongooseInstance) => {
      // Seed default admin and seed cars on first connect
      await seedAdmin();
      await seedCars();
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

// Seed default cars if empty
async function seedCars() {
  try {
    const Car = mongoose.models.Car || (await import("./models/Car")).default;
    const carCount = await Car.countDocuments();
    if (carCount === 0) {
      await Car.create([
        {
          name: "Kia Carens",
          model: "Kia Carens",
          pricePerDay: 3500,
          available: true,
          image: "https://images.unsplash.com/photo-1631842426315-e2a233b8a1c8?auto=format&fit=crop&w=800&q=80",
        },
        {
          name: "Kia Seltos",
          model: "Kia Seltos",
          pricePerDay: 3000,
          available: true,
          image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
        },
      ]);
      console.log("Default cars (Kia Carens & Kia Seltos) seeded successfully");
    }
  } catch (err) {
    console.error("Failed to seed cars:", err);
  }
}
