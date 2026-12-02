
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import { fileTypeFromFile } from "file-type";
import yauzl from "yauzl";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const UPLOAD_DIR = path.resolve("uploads");

const allowedTypes = {
  "application/pdf": [".pdf"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"]
};

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      cb(null, UPLOAD_DIR);
    } catch (error) {
      cb(error);
    }
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 6
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = allowedTypes[file.mimetype];

    if (!allowedExtensions || !allowedExtensions.includes(extension)) {
      return cb(Object.assign(new Error("Unsupported or mismatched file type."), { status: 415 }));
    }

    cb(null, true);
  }
});

function validateOfficeFile(filePath, requiredEntry) {
  return new Promise((resolve, reject) => {
    yauzl.open(filePath, { lazyEntries: true }, (error, zipFile) => {
      if (error) return resolve(false);

      let foundEntry = false;

      zipFile.readEntry();

      zipFile.on("entry", (entry) => {
        if (entry.fileName === requiredEntry) {
          foundEntry = true;
        }
        zipFile.readEntry();
      });

      zipFile.on("end", () => {
        resolve(foundEntry);
      });

      zipFile.on("error", () => {
        resolve(false);
      });
    });
  });
}

export const secureUpload = [
  upload.single("file"),

  async (req, res, next) => {
    let valid = false;

    try {
      if (!req.file) return next();

      const extension = path.extname(req.file.originalname).toLowerCase();

      const detectedType = await fileTypeFromFile(req.file.path);

      if (extension === ".pdf" || extension === ".png" ||
          extension === ".jpg" || extension === ".jpeg") {
        valid = Boolean(
          detectedType &&
          allowedTypes[detectedType.mime]?.includes(extension)
        );
      }

      if (extension === ".docx") {
        valid = await validateOfficeFile(
          req.file.path,
          "[Content_Types].xml"
        ) && await validateOfficeFile(
          req.file.path,
          "word/document.xml"
        );
      }

      if (extension === ".xlsx") {
        valid = await validateOfficeFile(
          req.file.path,
          "[Content_Types].xml"
        ) && await validateOfficeFile(
          req.file.path,
          "xl/workbook.xml"
        );
      }

      if (!valid) {
        await fs.unlink(req.file.path);

        return res.status(400).json({
          message: "Invalid or unsupported file content."
        });
      }

      req.file.detectedMimeType = detectedType?.mime || "application/zip";

      next();
    } catch (error) {
      if (req.file?.path) {
        await fs.unlink(req.file.path).catch(() => {});
      }

      next(error);
    }
  }
];
