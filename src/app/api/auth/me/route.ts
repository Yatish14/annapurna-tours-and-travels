import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import User from "@/lib/models/User";
import Driver from "@/lib/models/Driver";

export async function GET() {
  try {
    await connectToDatabase();
    const userSession = await getSessionUser();
    if (!userSession) {
      return NextResponse.json({ user: null });
    }

    const user = await User.findById(userSession.id);
    if (!user) {
      return NextResponse.json({ user: null });
    }

    let driverStatus = null;
    let driverLocation = null;
    let driverAvailability = null;
    let driverRating = null;

    if (user.role === "driver") {
      const driver = await Driver.findOne({ userId: user._id });
      if (driver) {
        driverStatus = driver.status;
        driverLocation = driver.location;
        driverAvailability = driver.availability;
        driverRating = driver.rating;
      }
    }

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        driverStatus,
        driverLocation,
        driverAvailability,
        driverRating,
      },
    });
  } catch (error) {
    console.error("Session verification error:", error);
    return NextResponse.json({ user: null });
  }
}
