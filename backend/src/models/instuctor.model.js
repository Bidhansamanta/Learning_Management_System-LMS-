import { model, Schema } from "mongoose";

const instructorApplicationSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    bio: {
      type: String,
      required: true,
      trim: true,
    },
    expertise: {
      type: String,
      required: true,
      trim: true,
    },
    experience: {
      type: String,
      required: true,
      trim: true,
    },
    portfolioUrl: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    reviewdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reviewdAt: {
      type: Date,
    },
  },
  { timestamps: true },
);


const InstuctorApplication = model("InstuctorApplication", instructorApplicationSchema);

export {InstuctorApplication};