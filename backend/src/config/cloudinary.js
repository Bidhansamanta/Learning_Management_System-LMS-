import { v2 as cloudinary } from "cloudinary";
import fs from "node:fs";
import dotenv from "dotenv";

dotenv.config({
  path: "./.env",
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadOnCloudinary = async (localpath) => {
  try {
    if (!localpath) return;

    const response = await cloudinary.uploader.upload(localpath, {
      resource_type: "auto",
    });

    console.log("Cloudinary Upload Successfully");

    if (fs.existsSync(localpath)) {
      fs.unlinkSync(localpath);
    }

    return response;
  } catch (error) {
    console.log("Cloudinary Upload Error:", error.message);

    // Delete local file if upload fails
    if (localpath && fs.existsSync(localpath)) {
      fs.unlinkSync(localpath);
    }

    return null;
  }
};

export { uploadOnCloudinary };
