import multer from "multer";

export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) {
    return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ message: error.message });
  }
  if (error.code === 11000) return res.status(409).json({ message: "This record already exists." });
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "One or more fields failed validation." });
  }
  const status = error.status >= 400 && error.status < 600 ? error.status : 500;
  if (status >= 500) console.error(error.name, error.code || status);
  return res.status(status).json({
    message: status >= 500 && status !== 502 && status !== 503 ? "Internal server error." : error.message
  });
}
