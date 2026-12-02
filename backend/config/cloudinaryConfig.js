import { v2 as cloudinary } from "cloudinary";
import { fail } from "../middleware/validation.js";

function configure() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    fail(503, "Image storage is unavailable.");
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true
  });
}

export async function uploadImage(file) {
  configure();
  try {
    return await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { resource_type: "image", folder: "pulseworks/profiles", timeout: 15000 },
        (error, result) => error ? reject(error) : resolve(result)
      ).end(file.buffer);
    });
  } catch {
    fail(502, "Image storage rejected the upload.");
  }
}

export async function destroyImage(publicId) {
  configure();
  try {
    const { result } = await cloudinary.uploader.destroy(publicId, { invalidate: true, timeout: 15000 });
    if (!["ok", "not found"].includes(result)) throw new Error("Unexpected deletion result.");
  } catch {
    fail(502, "Image storage could not delete the image.");
  }
}
