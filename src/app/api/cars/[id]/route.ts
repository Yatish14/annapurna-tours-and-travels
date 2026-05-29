import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Car from "@/lib/models/Car";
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

    const { id } = await params;
    const body = await req.json();
    const { name, model, pricePerDay, image, available } = body;

    const car = await Car.findById(id);
    if (!car) {
      return NextResponse.json({ error: "Car not found" }, { status: 404 });
    }

    if (name) car.name = name;
    if (model) car.model = model;
    if (pricePerDay !== undefined) car.pricePerDay = Number(pricePerDay);
    if (image) car.image = image;
    if (available !== undefined) car.available = available;

    await car.save();

    return NextResponse.json({ message: "Car updated successfully", car });
  } catch (error: unknown) {
    console.error("Update car error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 403 });
    }

    const { id } = await params;
    const car = await Car.findByIdAndDelete(id);

    if (!car) {
      return NextResponse.json({ error: "Car not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Car deleted successfully" });
  } catch (error) {
    console.error("Delete car error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
