import { User } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { comparePassword, hashPassword } from "../utils/userPassword.js";

import {
  loginUserSchema,
  registerUserSchema,
} from "../validator/auth.validator.js";
import { genarateAccessAndRefreshToken } from "../utils/genarateAccess&RefreshToken.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// Create User
const registerUser = asyncHandler(async (req, res) => {
  const result = registerUserSchema.safeParse(req.body);

  if (!result.success) {
    const errorMessages = result.error.issues.map((issue) => issue.message);

    throw new ApiError(400, false, errorMessages[0], errorMessages?.message);
  }

  const { userName, email, password } = req.body;

  if (!userName || !email || !password) {
    throw new ApiError(400, "All fields are required to proceed");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "User already exist in this email");
  }

  const hashedPassword = await hashPassword(password);

  const newUser = await User.create({
    userName,
    email,
    password: hashedPassword,
  });

  if (!newUser) {
    throw new ApiError(500, "Internal server error");
  }

  return res.status(201).json(
    new ApiResponse(201, "User registered and created Successfully", {
      user: newUser,
    }),
  );
});

// Login User
const loginUser = asyncHandler(async (req, res) => {
  const result = loginUserSchema.safeParse(req.body);

  if (!result.success) {
    const errorMessages = result.error.issues.map((issue) => issue?.message);

    throw new ApiError(400, false, errorMessages[0], errorMessages?.message);
  }

  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "All field are required to procced");
  }

  const userInfo = await User.findOne({ email });

  if (!userInfo) {
    throw new ApiError(404, false, "No user found from the provided details");
  }
  const isPasswordMatch = await comparePassword(password, userInfo.password);

  if (!isPasswordMatch) {
    throw new ApiError(
      400,
      false,
      "Sorry either EmailId or Password is Incorrect",
    );
  }

  const { accessToken, refreshToken } = await genarateAccessAndRefreshToken(
    userInfo._id,
  );

  userInfo.refreshToken = refreshToken;

  await userInfo.save({ validateBeforeSave: false });

  const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };

  return res
    .status(200)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .cookie("accessToken", accessToken, cookieOptions)
    .json(new ApiResponse(200, userInfo, "User Logged in Successfully"));
});

// Logout User
const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(
    req.user._id,
    { $set: { accessToken: undefined } },
    { runValidator: "after" },
  );

  const cookieOptions = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, true, "User Logged out Successfully"));
});

export { registerUser, loginUser, logoutUser };
