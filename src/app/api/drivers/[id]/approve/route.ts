import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Driver from "@/lib/models/Driver";
import { getSessionUser } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 403 });
    }

    const { id } = await params; // Driver ID (Driver document object ID)
    const body = await req.json();
    const { status } = body; // 'approved' | 'rejected'

    if (!status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    const driver = await Driver.findById(id);
    if (!driver) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    driver.status = status;
    // Set default availability based on status
    if (status === "approved") {
      driver.availability = true;
    } else {
      driver.availability = false;
    }

    await driver.save();

    return NextResponse.json({ message: `Driver status set to ${status}`, driver });
  } catch (error) {
    console.error("Driver approval error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
