import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Booking from "@/lib/models/Booking";
import Car from "@/lib/models/Car";
import { getSessionUser } from "@/lib/auth";

// GET: Fetch bookings based on user role
export async function GET() {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    let filter = {};
    if (user.role === "customer") {
      filter = { customerId: user.id };
    } else if (user.role === "driver") {
      filter = { driverId: user.id };
    } else if (user.role === "admin") {
      filter = {};
    }

    const bookings = await Booking.find(filter)
      .populate("carId")
      .populate("customerId", "name phone")
      .populate("driverId", "name phone")
      .sort({ createdAt: -1 });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Fetch bookings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: Create a new booking (Customer only)
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user || user.role !== "customer") {
      return NextResponse.json({ error: "Unauthorized. Customer access required." }, { status: 403 });
    }

    const body = await req.json();
    const { carId, fromLocation, toLocation, fromDate, toDate } = body;

    if (!carId || !fromLocation || !toLocation || !fromDate || !toDate) {
      return NextResponse.json({ error: "Missing required booking details" }, { status: 400 });
    }

    // Find car to calculate price
    const car = await Car.findById(carId);
    if (!car) {
      return NextResponse.json({ error: "Car not found" }, { status: 404 });
    }

    const start = new Date(fromDate);
    const end = new Date(toDate);
    const timeDiff = end.getTime() - start.getTime();
    let days = Math.ceil(timeDiff / (1000 * 3600 * 24));
    if (days <= 0) days = 1; // Default to at least 1 day

    const totalAmount = car.pricePerDay * days;

    const booking = await Booking.create({
      customerId: user.id,
      carId,
      driverId: null, // assigned by admin later
      fromLocation,
      toLocation,
      fromDate: start,
      toDate: end,
      advancePaid: 0,
      totalAmount,
      remainingAmount: totalAmount,
      status: "pending",
    });

    return NextResponse.json({ message: "Booking created successfully", booking }, { status: 201 });
  } catch (error: unknown) {
    console.error("Create booking error:", error);
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
