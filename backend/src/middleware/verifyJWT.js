import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import jwt from "jsonwebtoken";

// Verify JWT
const verifyJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.refreshToken ||
      req.header("Authorization").replace("Bearer ", "");

    if (!token) {
      throw new ApiError(400, "Unauthorized User Please Login First");
    }

    const decodedToken = jwt.verify(token, process.env.REFRESHTOKEN_SECRET);

    const user = await User.findById(decodedToken?.id);

    req.user = user;
    next();
  } catch (error) {
    console.log(`Error while verifying JWT: ${error.message}`);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Check Role
const checkRole = async (req, res, next) => {
  try {
    const { user } = req;

    if (user.role === "admin" || "instructor") {
      next();
    } else {
      throw new ApiError("Unauthorized User");
    }
  } catch (error) {
    throw new ApiError(
      500,
      `Error while creating Intructor or Admin ${error.message}`,
    );
  }
};

export { verifyJWT, checkRole };
