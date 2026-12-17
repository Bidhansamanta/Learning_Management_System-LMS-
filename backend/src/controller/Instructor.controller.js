import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { InstuctorApplication } from "../models/instuctor.model.js";
import { User } from "../models/user.model.js";
import nodemailer from "nodemailer";


// Request for Instructor Role
const requestForInstructorRole = asyncHandler(async (req, res) => {
  const { bio, expertise, experience, portfolioUrl } = req.body;

  if (!bio || !expertise || !experience || !portfolioUrl) {
    throw new ApiError(400, "All field are required to procced");
  }

  const requestInstructorExits = await InstuctorApplication.exists({
    user: req.user._id,
    status: "pending",
  });

  if (requestInstructorExits) {
    throw new ApiError(404, "U Have already request");
  }

  const instructorInfo = await User.findById(req.user._id);

  const newInstructorApplication = await InstuctorApplication.create({
    user: instructorInfo,
    bio,
    experience,
    expertise,
    portfolioUrl,
  });

  if (!newInstructorApplication) {
    throw new ApiError(500, "Internal Server Error");
  }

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
      form: instructorInfo.email,
      to: process.env.MAILTRAP_SENDEMAIL,
      replyto: instructorInfo.email,
      subject: "New Instructor Role Application",

      text: `
            Hello Admin,

            A new instructor application has been submitted.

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
            Instructor Application System
      `,
    };

    await transporter.sendMail(emailOption);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          newInstructorApplication,
          "Appication Submited Successfully",
        ),
      );
  } catch (error) {
    throw new ApiError("Error while creating Requested Instuctor");
  }
});


export { requestForInstructorRole };
