import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDriver extends Document {
  userId: mongoose.Types.ObjectId;
  licenseImage: string; // Base64 Data URL
  status: "pending" | "approved" | "rejected";
  location: string;
  availability: boolean;
  rating: number;
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const DriverSchema = new Schema<IDriver>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    licenseImage: {
      type: String,
      required: [true, "Driving license image is required"],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    location: {
      type: String,
      required: [true, "Location (City) is required"],
      trim: true,
    },
    availability: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Driver: Model<IDriver> = mongoose.models.Driver || mongoose.model<IDriver>("Driver", DriverSchema);

export default Driver;
