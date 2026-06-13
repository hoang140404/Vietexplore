import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadRoot = path.join(__dirname, "..", "uploads");
const allowedUploadTypes = ["tours", "hotels", "vehicles", "products", "news"];
const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const ensureDirectory = (directory) => {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    const uploadType = req.params.type;

    if (!allowedUploadTypes.includes(uploadType)) {
      return callback(new Error("Loai upload khong hop le"));
    }

    const destination = path.join(uploadRoot, uploadType);
    ensureDirectory(destination);
    return callback(null, destination);
  },
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase() || ".jpg";
    const safeBaseName = path
      .basename(file.originalname, extension)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
    const filename = `${safeBaseName || "image"}-${Date.now()}${extension}`;

    callback(null, filename);
  }
});

export const uploadImage = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(new Error("Chi ho tro file anh jpg, png, webp hoac gif"));
    }

    return callback(null, true);
  }
}).single("image");
