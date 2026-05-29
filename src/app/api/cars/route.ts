import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Car from "@/lib/models/Car";
import { getSessionUser } from "@/lib/auth";

// GET: Fetch all cars
export async function GET() {
  try {
    await connectToDatabase();
    const cars = await Car.find().sort({ createdAt: -1 });
    return NextResponse.json({ cars });
  } catch (error: unknown) {
    console.error("Fetch cars error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: Add a new car (Admin only)
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 403 });
    }

    const body = await req.json();
    const { name, model, pricePerDay, image, available } = body;

    if (!name || !model || !pricePerDay || !image) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const car = await Car.create({
      name,
      model,
      pricePerDay: Number(pricePerDay),
      image,
      available: available !== undefined ? available : true,
    });

    return NextResponse.json({ message: "Car created successfully", car }, { status: 201 });
  } catch (error: unknown) {
    console.error("Create car error:", error);
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
