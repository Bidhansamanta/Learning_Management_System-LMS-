import { Router } from "express";
import { createCourse } from "../controller/course.controller.js";
import { checkRole, verifyJWT } from "../middleware/verifyJWT.js";
import { upload } from "../middleware/multer.js";

const router = Router();

router.route("/create-course").post(
  verifyJWT,
  checkRole,
  upload.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  createCourse,
);

export default router;
