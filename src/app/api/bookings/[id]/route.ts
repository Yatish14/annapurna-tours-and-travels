import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Booking from "@/lib/models/Booking";
import Driver from "@/lib/models/Driver";
import { getSessionUser } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { id } = await params; // Booking ID
    const body = await req.json();
    const { driverId, advancePaid, totalAmount, remainingAmount, status } = body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Role check and update validation
    if (user.role === "admin") {
      // Admin has full control
      if (driverId !== undefined) {
        const oldDriverId = booking.driverId;
        booking.driverId = driverId || null;

        // If driver changed, update availability in Driver collection
        if (oldDriverId && oldDriverId.toString() !== (driverId || "")) {
          // Free old driver
          await Driver.findOneAndUpdate({ userId: oldDriverId }, { availability: true });
        }
        if (driverId) {
          // Set new driver as unavailable
          await Driver.findOneAndUpdate({ userId: driverId }, { availability: false });
        }
      }

      if (totalAmount !== undefined) booking.totalAmount = Number(totalAmount);
      if (advancePaid !== undefined) booking.advancePaid = Number(advancePaid);
      if (remainingAmount !== undefined) {
        booking.remainingAmount = Number(remainingAmount);
      } else if (totalAmount !== undefined || advancePaid !== undefined) {
        // Recalculate remaining amount automatically
        const total = totalAmount !== undefined ? Number(totalAmount) : booking.totalAmount;
        const advance = advancePaid !== undefined ? Number(advancePaid) : booking.advancePaid;
        booking.remainingAmount = total - advance;
      }

      if (status) {
        booking.status = status;
        // If booking is completed or cancelled, free the driver
        if (["completed", "cancelled"].includes(status) && booking.driverId) {
          await Driver.findOneAndUpdate({ userId: booking.driverId }, { availability: true });
        }
      }
    } else if (user.role === "driver") {
      // Drivers can only update the status of bookings assigned to them
      if (booking.driverId?.toString() !== user.id) {
        return NextResponse.json({ error: "Unauthorized. You are not assigned to this booking." }, { status: 403 });
      }

      if (status) {
        if (!["ongoing", "completed", "cancelled"].includes(status)) {
          return NextResponse.json({ error: "Drivers can only set status to ongoing, completed, or cancelled" }, { status: 400 });
        }
        booking.status = status;

        // If completed or cancelled, restore driver availability
        if (["completed", "cancelled"].includes(status)) {
          await Driver.findOneAndUpdate({ userId: user.id }, { availability: true });
        }
      }
    } else {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    await booking.save();

    const updatedBooking = await Booking.findById(id)
      .populate("carId")
      .populate("customerId", "name phone")
      .populate("driverId", "name phone");

    return NextResponse.json({ message: "Booking updated successfully", booking: updatedBooking });
  } catch (error: unknown) {
    console.error("Update booking error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
