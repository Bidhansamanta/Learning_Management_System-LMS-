import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Course } from "../models/course.model.js";
import { genarateUniqueCourseName } from "../utils/genarateUniqueCourseName.js";
import { uploadOnCloudinary } from "../config/cloudinary.js";
import { createCourseSchema } from "../validator/course.validator.js";

// Create Course
const createCourse = asyncHandler(async (req, res) => {
  const result = createCourseSchema.safeParse(req.body);

  if (!result.success) {
    const errorMessages = result.error.issues.map((issue) => issue.message);

    throw new ApiError(400, false, errorMessages[0], errorMessages?.message);
  }

  const { title, description, coursePrice, slug, language } = req.body;

  const isCourseAlreadyExists = await Course.exists({ title, description });

  if (isCourseAlreadyExists) {
    throw new ApiError(409, "Sorry, this Course already exists");
  }

  const imagePath = req.files?.thumbnail?.[0]?.path;

  const imageUrl = await uploadOnCloudinary(imagePath);

  if (!imageUrl || !imageUrl.secure_url) {
    throw new ApiError(500, "Image upload failed");
  }

  const videoPath = req.files?.video?.[0]?.path;

  const videoUrl = await uploadOnCloudinary(videoPath);

  if (!videoUrl || !videoUrl.secure_url) {
    throw new ApiError(500, "Video upload failed");
  }

  const uniqueCourseName = genarateUniqueCourseName(title);

  const newCreatedCourse = await Course.create({
    title,
    description,
    coursePrice,
    slug,
    language,
    thumbnailUrl: imageUrl.secure_url,
    uniqueCourseName: uniqueCourseName,
    videoUrl: videoUrl.secure_url,
  });

  if (!newCreatedCourse) {
    throw new ApiError(500, "Sorry, Internal Server Error");
  }

  return res
    .status(201)
    .json(
      new ApiResponse(201, newCreatedCourse, "Crouse created Successfully"),
    );
});

// ALl Published Course
const getAllPublishedCourses = asyncHandler(async (req, res) => {
  const allCourse = await Course.find();

  const filteredCourse = allCourse.filter(
    (item) => item.statusOfTheCourse === "published",
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, filteredCourse, "All course fetched successfully"),
    );
});

// Get Course By Unique Name OR Id
const getCourseByUniqueId = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!courseId) {
    throw new ApiError(400, "No Course Found with the provided Course Details");
  }

  const inquiredCourse = await Course.findById(courseId);

  if (!inquiredCourse) {
    throw new ApiError(400, "No Course Found with the provided Course Details");
  }

  const courseDetails = {
    courseName: inquiredCourse.title,
    courseDetails: inquiredCourse.description,
  };

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        courseDetails,
        "Course Details Fetched Successfully",
      ),
    );
});

export { createCourse, getAllPublishedCourses, getCourseByUniqueId };
