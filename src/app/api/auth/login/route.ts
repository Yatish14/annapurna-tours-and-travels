import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import User from "@/lib/models/User";
import { verifyPassword, signToken, setAuthCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { phone, password, role } = body;

    // Validate fields
    if (!phone || !password || !role) {
      return NextResponse.json({ error: "Phone, password, and role are required" }, { status: 400 });
    }

    // Find user with matching phone and role
    const user = await User.findOne({ phone, role });
    if (!user) {
      return NextResponse.json({ error: "Invalid phone number or password" }, { status: 401 });
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid phone number or password" }, { status: 401 });
    }

    // Sign JWT token
    const token = signToken({
      id: String(user._id),
      name: user.name,
      phone: user.phone,
      role: user.role,
    });

    // Set HTTP-only cookie
    await setAuthCookie(token);

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error: unknown) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
