
export const uploadFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded."
    });
  }

  return res.status(200).json({
    success: true,
    message: "File uploaded and passed format validation.",
    file: {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      type: req.file.detectedMimeType
    }
  });
};
