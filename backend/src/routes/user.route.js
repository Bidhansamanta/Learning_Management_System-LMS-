import { Router } from "express";
import {
  loginUser,
  logoutUser,
  registerUser,
} from "../controller/auth.controller.js";
import { verifyJWT } from "../middleware/verifyJWT.js";

const router = Router();

// Register Route
router.route("/register-user").post(registerUser);

// Login Route
router.route("/login-user").post(loginUser);

// Logout Route
router.route("/logout-user").get(verifyJWT, logoutUser);

export default router;
