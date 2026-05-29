import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import User from "@/lib/models/User";
import Driver from "@/lib/models/Driver";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { name, phone, password, role, licenseImage, location } = body;

    // Validate fields
    if (!name || !phone || !password || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (role === "driver" && (!licenseImage || !location)) {
      return NextResponse.json(
        { error: "Driver registration requires location and license image" },
        { status: 400 }
      );
    }

    // Check if user already exists with the same phone and role
    const existingUser = await User.findOne({ phone, role });
    if (existingUser) {
      return NextResponse.json(
        { error: `An account with this phone number already exists as a ${role}` },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await User.create({
      name,
      phone,
      passwordHash,
      role,
    });

    // If driver, create driver entry
    if (role === "driver") {
      await Driver.create({
        userId: user._id,
        licenseImage,
        location,
        status: "pending",
        availability: true,
      });
    }

    return NextResponse.json(
      {
        message: "Registration successful",
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Signup error:", error);
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
