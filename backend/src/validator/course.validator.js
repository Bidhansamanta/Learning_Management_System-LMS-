import { z } from "zod";

// Create Course Validator
const createCourseSchema = z.object({
  title: z.string({ error: "Course Title is required" }).trim(),
  description: z.string({ error: "Course description id required" }).trim(),
  coursePrice: z.coerce.number({ error: "Course Price is required" }),
  language: z.string({ error: "Language is required" }).trim(),
  slug: z.string({ error: "Slug is required" }).trim(),
});

export { createCourseSchema };
