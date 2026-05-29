import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Driver from "@/lib/models/Driver";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    await connectToDatabase();
    const currentUser = await getSessionUser();

    if (!currentUser) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    // Admins see all drivers. Customers and drivers see only approved ones.
    let drivers;
    if (currentUser.role === "admin") {
      drivers = await Driver.find()
        .populate("userId", "name phone role")
        .sort({ createdAt: -1 });
    } else {
      drivers = await Driver.find({ status: "approved" })
        .populate("userId", "name phone role")
        .sort({ rating: -1 });
    }

    return NextResponse.json({ drivers });
  } catch (error) {
    console.error("Fetch drivers error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: Let existing user update driver details or upload a new license image
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const currentUser = await getSessionUser();

    if (!currentUser || currentUser.role !== "driver") {
      return NextResponse.json({ error: "Unauthorized. Driver role required." }, { status: 403 });
    }

    const body = await req.json();
    const { licenseImage, location, availability } = body;

    let driver = await Driver.findOne({ userId: currentUser.id });
    if (!driver) {
      // Create new driver entry if it doesn't exist (e.g. if registered before user model had it)
      driver = new Driver({
        userId: currentUser.id,
        licenseImage,
        location,
        status: "pending",
        availability: availability !== undefined ? availability : true,
      });
    } else {
      if (licenseImage) {
        driver.licenseImage = licenseImage;
        driver.status = "pending"; // Re-evaluate on license change
      }
      if (location) driver.location = location;
      if (availability !== undefined) driver.availability = availability;
    }

    await driver.save();

    return NextResponse.json({ message: "Driver profile updated successfully", driver });
  } catch (error: unknown) {
    console.error("Update driver profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
