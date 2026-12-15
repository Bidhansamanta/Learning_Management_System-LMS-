import {Router} from "express";
import {loginUser, registerUser} from "../controller/auth.controller.js"

const router = Router();

// Register Route
router.route("/register-user").post(registerUser);

// Login Route
router.route("/login-user").post(loginUser);


export default router;