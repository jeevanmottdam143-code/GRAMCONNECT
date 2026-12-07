
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/quicktime",
  "video/webm"
];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 5
  },

  fileFilter: (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error(
          "Only JPEG, PNG, WebP, MP4, MOV and WEBM files are allowed."
        )
      );
    }

    cb(null, true);
  }
});

const uploadSingleFile = (file) => {
  return new Promise((resolve, reject) => {
    const resourceType = file.mimetype.startsWith("video/")
      ? "video"
      : "image";

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "gram-connect/complaints",
        resource_type: resourceType
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size
        });
      }
    );

    Readable.from(file.buffer).pipe(stream);
  });
};

const uploadToCloudinary = async (req, res, next) => {
  const uploaded = [];

  try {
    for (const file of req.files || []) {
      const attachment = await uploadSingleFile(file);
      uploaded.push(attachment);
    }

    req.uploadedAttachments = uploaded;
    next();

  } catch (error) {
    console.error("Cloudinary Upload Error:", error);

    // Delete files that were uploaded before the failure
    await Promise.allSettled(
      uploaded.map((file) =>
        cloudinary.uploader.destroy(file.publicId, {
          resource_type: file.resourceType
        })
      )
    );

    next(error);
  }
};

export { upload, uploadToCloudinary };
