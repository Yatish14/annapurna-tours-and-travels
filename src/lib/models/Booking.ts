import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBooking extends Document {
  customerId: mongoose.Types.ObjectId;
  carId: mongoose.Types.ObjectId;
  driverId: mongoose.Types.ObjectId | null; // Asssigned driver (User with role 'driver')
  fromLocation: string;
  toLocation: string;
  fromDate: Date;
  toDate: Date;
  advancePaid: number;
  totalAmount: number;
  remainingAmount: number;
  status: "pending" | "ongoing" | "completed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    carId: {
      type: Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
    driverId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    fromLocation: {
      type: String,
      required: [true, "From location is required"],
    },
    toLocation: {
      type: String,
      required: [true, "To location is required"],
    },
    fromDate: {
      type: Date,
      required: [true, "From date is required"],
    },
    toDate: {
      type: Date,
      required: [true, "To date is required"],
    },
    advancePaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    remainingAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "ongoing", "completed", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const Booking: Model<IBooking> = mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
