import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, "..", "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${unique}${ext}`);
  },
});

// Phase 4 / issue "File upload validation" — previously there was no
// fileFilter at all, so KYC document uploads (Aadhaar/PAN/GST/FSSAI) and
// restaurant/menu images accepted literally any file type, not just
// images/PDFs. This checks both the declared MIME type and the file
// extension (MIME type alone can be spoofed by the client, but combined
// with the extension check it's a reasonable baseline without pulling in
// a magic-byte-sniffing dependency).
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
  "application/pdf",
]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || "").toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
    return cb(
      new Error("Only JPG, PNG, WEBP images or PDF files are allowed"),
      false
    );
  }
  cb(null, true);
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  fileFilter,
});

export const vendorDocsUpload = upload.fields([
  { name: "aadhaar", maxCount: 1 },
  { name: "pan", maxCount: 1 },
  { name: "gst", maxCount: 1 },
  { name: "fssai", maxCount: 1 },
  { name: "restaurantImage", maxCount: 1 },
  { name: "menu", maxCount: 1 },
]);

export const restaurantImageUpload = upload.single("restaurantImage");

export default upload;
