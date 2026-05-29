import mongoose, { Schema, Model } from "mongoose";

export interface ICar {
  name: string;
  model: string; // e.g. "Kia Carens", "Kia Seltos"
  pricePerDay: number;
  available: boolean;
  image: string; // Base64 or local public assets placeholder
  createdAt: Date;
  updatedAt: Date;
}

const CarSchema = new Schema<ICar>(
  {
    name: {
      type: String,
      required: [true, "Car name is required"],
      trim: true,
    },
    model: {
      type: String,
      required: [true, "Car model is required"],
      trim: true,
    },
    pricePerDay: {
      type: Number,
      required: [true, "Price per day is required"],
      min: 0,
    },
    available: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      required: [true, "Car image is required"],
    },
  },
  {
    timestamps: true,
  }
);

const Car: Model<ICar> = mongoose.models.Car || mongoose.model<ICar>("Car", CarSchema);

export default Car;
