import path from "node:path";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import { fail } from "./validation.js";

const extensions = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"]
};

export default [
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 0 },
    fileFilter(req, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase();
      if (!extensions[file.mimetype]?.includes(extension)) {
        return callback(Object.assign(new Error("Use a JPG, JPEG, PNG or WEBP image."), { status: 415 }));
      }
      callback(null, true);
    }
  }).single("file"),
  async (req, res, next) => {
    if (!req.file) fail(400, "Provide a profile image.");
    const detected = await fileTypeFromBuffer(req.file.buffer).catch(() => undefined);
    if (detected?.mime !== req.file.mimetype) fail(415, "File contents do not match the image type.");
    next();
  }
];
