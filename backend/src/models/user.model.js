import { Schema, model } from "mongoose";

import crypto from "node:crypto";

import jwt from "jsonwebtoken";


const userSchema = new Schema(
  {
    userName: {
      type: String,
      required: [true, "This field is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "This field is required"],
      trim: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "This field is required"],
      trim: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
    },
    emailVerificationTokenExpiry: {
      type: Date,
    },
    role: {
      type: String,
      enum: ["admin", "instructor", "student", "user"],
      default: "user",
      index: true,
    },
    forgetPasswordToken: {
      type: String,
    },
    forgetPasswordTokenExpiry: {
      type: Date,
    },
    refreshToken: {
      type: String,
    },
    instructorRequestStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    suspended: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);


// Genarate Temporary Token
userSchema.methods.genarateTemporaryToken = function () {
  const unHashToken = crypto.randomBytes(20).toString("hex");

  const hashToken = crypto
    .createHash("sha256")
    .update(unHashToken)
    .digest("hex");

  const tokenExpiry = Date.now() + 20 * 60 * 1000;

  return { unHashToken, hashToken, tokenExpiry };
};


// Genarate Access Token
userSchema.methods.genarateAccessToken = function () {
  return jwt.sign(
    {
      id: this._id,
      role: this.role,
    },
    process.env.ACCESSTOKEN_SECRET,
    {
      expiresIn: process.env.ACCESSTOKEN_EXPIRY,
    },
  );
};


// Genarate Refresh Token
userSchema.methods.genarateRefreshToken = function () {
  return jwt.sign(
    {
      id: this._id,
      role: this.role,
    },
    process.env.REFRESHTOKEN_SECRET,
    {
      expiresIn: process.env.REFRESHTOKEN_EXPIRY,
    },
  );
};


const User = model("User", userSchema);

export { User };
