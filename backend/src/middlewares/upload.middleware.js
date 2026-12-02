import multer from "multer";
import cloudinary from "../config/cloudinary.js";

// Custom multer storage engine streaming straight into Cloudinary instead of
// local disk — uploads need to survive redeploys/restarts on hosts with
// ephemeral filesystems, which /public/uploads does not.
class CloudinaryStorageEngine {
  _handleFile(req, file, cb) {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "montara/products", resource_type: "image" },
      (error, result) => {
        if (error) return cb(error);
        cb(null, { path: result.secure_url, filename: result.public_id, size: result.bytes });
      },
    );
    file.stream.pipe(uploadStream);
  }

  _removeFile(req, file, cb) {
    cloudinary.uploader.destroy(file.filename, (error) => cb(error));
  }
}

function imageOnly(_req, file, cb) {
  if (!file.mimetype.startsWith("image/")) {
    return cb(new Error("Only image files are allowed"));
  }
  cb(null, true);
}

// One main "image" plus up to 3 extra "images" (angles/details) — 5MB cap
// each, a product's own photos, not a bulk gallery upload.
export const uploadProductImages = multer({
  storage: new CloudinaryStorageEngine(),
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
}).fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: 3 },
]);
