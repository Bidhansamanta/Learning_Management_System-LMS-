import { Router } from "express";
import {
  allRequestedApplicationByAdmin,
  instructorApprovedByAdmin,
  instructorRejectedByAdmin,
  requestForInstructorRole,
} from "../controller/Instructor.controller.js";
import { verifyJWT } from "../middleware/verifyJWT.js";

const router = Router();

router
  .route("/requested-instructor-application")
  .post(verifyJWT, requestForInstructorRole);
router
  .route("/application-approved-by-admin/:userId")
  .patch(verifyJWT, instructorApprovedByAdmin);
router
  .route("/application-rejected-by-admin/:userId")
  .post(instructorRejectedByAdmin);
router
  .route("/all-application-by-admin")
  .get(verifyJWT, allRequestedApplicationByAdmin);

export default router;
