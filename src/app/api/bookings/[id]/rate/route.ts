import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Booking from "@/lib/models/Booking";
import Driver from "@/lib/models/Driver";
import Rating from "@/lib/models/Rating";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user || user.role !== "customer") {
      return NextResponse.json({ error: "Unauthorized. Customer access required." }, { status: 403 });
    }

    const { id } = await params; // Booking ID
    const body = await req.json();
    const { rating, feedback } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.customerId.toString() !== user.id) {
      return NextResponse.json({ error: "Unauthorized. You did not make this booking." }, { status: 403 });
    }

    if (booking.status !== "completed") {
      return NextResponse.json({ error: "Rides can only be rated after completion" }, { status: 400 });
    }

    if (!booking.driverId) {
      return NextResponse.json({ error: "No driver was assigned to this booking" }, { status: 400 });
    }

    // Check if rating already exists
    const existingRating = await Rating.findOne({ bookingId: id });
    if (existingRating) {
      return NextResponse.json({ error: "You have already rated this ride" }, { status: 409 });
    }

    // Create Rating
    await Rating.create({
      bookingId: id,
      customerId: user.id,
      driverId: booking.driverId,
      rating,
      feedback: feedback || "",
    });

    // Update Driver ratings
    const driver = await Driver.findOne({ userId: booking.driverId });
    if (driver) {
      const count = driver.ratingCount || 0;
      const currentRating = driver.rating || 0;

      const newCount = count + 1;
      const newRating = (currentRating * count + rating) / newCount;

      driver.ratingCount = newCount;
      driver.rating = Math.round(newRating * 10) / 10; // round to 1 decimal place
      await driver.save();
    }

    return NextResponse.json({ message: "Driver rated successfully" });
  } catch (error: unknown) {
    console.error("Rate driver error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
