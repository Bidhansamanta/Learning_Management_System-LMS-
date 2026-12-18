import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { InstuctorApplication } from "../models/instuctor.model.js";
import { User } from "../models/user.model.js";
import nodemailer from "nodemailer";

// Request for Instructor Role
const requestForInstructorRole = asyncHandler(async (req, res) => {
  const { bio, expertise, experience, portfolioUrl } = req.body;

  // Validate fields
  if (!bio || !expertise || !experience || !portfolioUrl) {
    throw new ApiError(400, "All fields are required to proceed");
  }

  // Check existing pending application
  const requestInstructorExists = await InstuctorApplication.exists({
    user: req.user._id,
    status: "pending",
  });

  if (requestInstructorExists) {
    throw new ApiError(409, "You have already submitted an application");
  }

  // Find user
  const instructorInfo = await User.findById(req.user._id);

  if (!instructorInfo) {
    throw new ApiError(404, "User not found");
  }

  // Create application
  const newInstructorApplication = await InstuctorApplication.create({
    user: instructorInfo._id,
    bio,
    experience,
    expertise,
    portfolioUrl,
  });

  // Send email notification
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.MAILTRAP_HOST,
      port: process.env.MAILTRAP_PORT,
      auth: {
        user: process.env.MAILTRAP_USERNAME,
        pass: process.env.MAILTRAP_PASSWORD,
      },
    });

    const emailOption = {
      from: process.env.MAILTRAP_SENDEMAIL,
      to: instructorInfo.email,

      subject: "New Instructor Role Application",

      text: `
Hello Admin,

A new instructor application has been submitted.

Application ID: ${newInstructorApplication._id}

Applicant Details:

Name: ${instructorInfo.name}
Email: ${instructorInfo.email}

Application Details:

Bio: ${bio}
Expertise: ${expertise}
Experience: ${experience}
Portfolio: ${portfolioUrl}

Please review the application from the admin dashboard.

Best Regards,
${instructorInfo.userName}
      `,
    };

    await transporter.sendMail(emailOption);

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          newInstructorApplication,
          "Application submitted successfully",
        ),
      );
  } catch (error) {
    console.error("Instructor application email failed:", error);
  }
});

// Instructor Approved by Admin
const instructorApprovedByAdmin = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    throw new ApiError(400, "Sorry, user id not  valid");
  }

  const requestedUser = await User.findById(userId);

  if (!requestedUser) {
    throw new ApiError(400, "sorry, requestuser id not valida");
  }

  requestedUser.role = "instructor";
  requestedUser.instructorRequestStatus = "approved";

  await requestedUser.save({ validateBeforeSave: false });

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    auth: {
      user: process.env.MAILTRAP_USERNAME,
      pass: process.env.MAILTRAP_PASSWORD,
    },
  });

  const emailOption = {
    form: process.env.MAILTRAP_SENDEMAIL,
    to: requestedUser.email,
    subject: "Your application approved for instructor",

    text: `
            Hello ${requestedUser.userName},

            You are selected for instructor.

            Applicant Details:

            Name: ${requestedUser.name}
            Email: ${requestedUser.email}

            Please review your dashboard.

            Best Regards,
            Admin
      `,
  };

  await transporter.sendMail(emailOption);

  return res
    .status(200)
    .json(
      new ApiResponse(200, requestedUser, "Instructor Approved Successfully"),
    );
});

// Instructor Rejected by Admin
const instructorRejectedByAdmin = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    throw new ApiError(400, "Sorry, user id not  valid");
  }

  const requestedUser = await User.findById(userId);

  if (!requestedUser) {
    throw new ApiError(400, "sorry, requestuser id not valida");
  }

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    auth: {
      user: process.env.MAILTRAP_USERNAME,
      pass: process.env.MAILTRAP_PASSWORD,
    },
  });

  const emailOption = {
    form: process.env.MAILTRAP_SENDEMAIL,
    to: requestedUser.email,
    subject: "Your Instructor Application has been Rejected",

    text: `
            Hello ${requestedUser.userName},

            We regret to inform you that your application for the Instructor role has been rejected by our Admin Team.

            After carefully reviewing your profile and application, we found that your qualifications and experience do not currently meet our platform's instructor requirements.

            Rejection Reason:

            Please review your application details and work on the mentioned areas. You may apply again in the future if you meet the required criteria.

            Thank you for your interest in joining our platform.

            Best Regards,
            Admin Team
      `,
  };

  await transporter.sendMail(emailOption);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        requestedUser,
        "Instructor Rejection mail Successfully",
      ),
    );
});

// All Requested Application For Admin
const allRequestedApplicationByAdmin = asyncHandler(async (req, res) => {
  const allApplication = await InstuctorApplication.find();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        allApplication,
        "All Requested Application fetch successfully",
      ),
    );
});

export {
  requestForInstructorRole,
  instructorApprovedByAdmin,
  instructorRejectedByAdmin,
  allRequestedApplicationByAdmin,
};
