import { connectToDatabase } from "@/lib/db";
import Booking from "@/lib/models/Booking";
import { getSessionUser } from "@/lib/auth";

interface PopulatedUser {
  name: string;
  phone: string;
}

interface PopulatedCar {
  name: string;
  model: string;
}

interface PopulatedBooking {
  _id: unknown;
  carId: PopulatedCar | null;
  customerId: PopulatedUser | null;
  driverId: PopulatedUser | null;
  fromLocation: string;
  toLocation: string;
  fromDate: Date;
  toDate: Date;
  totalAmount: number;
  advancePaid: number;
  remainingAmount: number;
  status: string;
  createdAt: Date;
}

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const user = await getSessionUser();

    if (!user || user.role !== "admin") {
      return new Response("Unauthorized. Admin access required.", { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const fromDateStr = searchParams.get("fromDate");
    const toDateStr = searchParams.get("toDate");

    const query: { createdAt?: { $gte?: Date; $lte?: Date } } = {};
    if (fromDateStr || toDateStr) {
      query.createdAt = {};
      if (fromDateStr) {
        query.createdAt.$gte = new Date(fromDateStr);
      }
      if (toDateStr) {
        query.createdAt.$lte = new Date(toDateStr);
      }
    }

    const bookings = await Booking.find(query)
      .populate("carId")
      .populate("customerId", "name phone")
      .populate("driverId", "name phone")
      .sort({ createdAt: -1 });

    // Build CSV Content
    const csvHeaders = [
      "Booking ID",
      "Customer Name",
      "Customer Phone",
      "Car Model",
      "From Location",
      "To Location",
      "From Date",
      "To Date",
      "Total Amount",
      "Advance Paid",
      "Remaining Amount",
      "Status",
      "Driver Name",
      "Driver Phone",
      "Created At",
    ];

    const typedBookings = bookings as unknown as PopulatedBooking[];

    const csvRows = typedBookings.map((b) => {
      const carName = b.carId ? `${b.carId.name} (${b.carId.model})` : "N/A";
      const customerName = b.customerId ? b.customerId.name : "N/A";
      const customerPhone = b.customerId ? b.customerId.phone : "N/A";
      const driverName = b.driverId ? b.driverId.name : "Unassigned";
      const driverPhone = b.driverId ? b.driverId.phone : "N/A";
      const fromDate = b.fromDate ? new Date(b.fromDate).toLocaleDateString() : "N/A";
      const toDate = b.toDate ? new Date(b.toDate).toLocaleDateString() : "N/A";
      const createdAt = b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "N/A";

      // Escape quotes and wrap in quotes to prevent column break on commas
      const escape = (val: unknown) => {
        const text = String(val ?? "").replace(/"/g, '""');
        return `"${text}"`;
      };

      return [
        escape(b._id),
        escape(customerName),
        escape(customerPhone),
        escape(carName),
        escape(b.fromLocation),
        escape(b.toLocation),
        escape(fromDate),
        escape(toDate),
        b.totalAmount,
        b.advancePaid,
        b.remainingAmount,
        escape(b.status),
        escape(driverName),
        escape(driverPhone),
        escape(createdAt),
      ].join(",");
    });

    const csvContent = [csvHeaders.join(","), ...csvRows].join("\n");

    // Return as downloadable file response
    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="annapurna_bookings_report.csv"',
      },
    });
  } catch (error: unknown) {
    console.error("Generate report error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
