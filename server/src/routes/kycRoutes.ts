import { Request, Response, Router } from "express";
import multer from "multer";
import { RekognitionService } from "../services/rekognitionService";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB max file size
  },
});

/**
 * Endpoint 1: Detect face, landmarks, bounding box, and quality
 * POST /api/kyc/detect-face
 * Multipart form: 'image' or 'selfie'
 * OR JSON: { imageBase64: '...' }
 */
router.post(
  "/detect-face",
  upload.single("selfie"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      let imageBuffer: Buffer | null = null;
      let mimeType: string | undefined = undefined;
      let filename: string | undefined = undefined;

      if (req.file) {
        imageBuffer = req.file.buffer;
        mimeType = req.file.mimetype;
        filename = req.file.originalname;
      } else if (req.body?.imageBase64 || req.body?.selfieBase64) {
        const b64 = req.body.imageBase64 || req.body.selfieBase64;
        const cleanB64 = b64.replace(/^data:image\/\w+;base64,/, "");
        imageBuffer = Buffer.from(cleanB64, "base64");
        mimeType = "image/jpeg";
      }

      if (!imageBuffer) {
        res.status(400).json({
          success: false,
          error: "Missing image file or imageBase64 in request body",
        });
        return;
      }

      console.log(
        `\n📸 [${new Date().toLocaleTimeString()}] AWS Rekognition: Incoming Face Detection Request...`,
      );
      console.log(
        `   - Payload size: ${Math.round(imageBuffer.length / 1024)} KB`,
      );

      const result = await RekognitionService.detectFace(
        imageBuffer,
        mimeType,
        filename,
      );

      console.log(
        `   - AWS Result: Face Detected=${result.hasFace}, Confidence=${result.confidence}%, Brightness=${result.quality?.brightness.toFixed(1)}, Sharpness=${result.quality?.sharpness.toFixed(1)}`,
      );

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      console.error("❌ Face detection error:", error.message || error);
      res.status(500).json({
        success: false,
        error: error.message || "Face detection failed",
      });
    }
  },
);

/**
 * Endpoint 2: Compare Selfie vs ID document (Image or PDF)
 * POST /api/kyc/compare-faces
 * Multipart form:
 *   - 'selfie': Selfie image (JPG/PNG)
 *   - 'idDocument': ID photo or PDF document
 * OR JSON:
 *   - { selfieBase64: '...', idDocumentBase64: '...', idMimeType?: 'application/pdf' }
 *
 * Returns: { success: true, match: true/false, similarity: number, confidence: number }
 */
router.post(
  "/compare-faces",
  upload.fields([
    { name: "selfie", maxCount: 1 },
    { name: "idDocument", maxCount: 1 },
    { name: "idPhoto", maxCount: 1 }, // alias
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      console.log("\n=======================================================");
      console.log(`📍 [${new Date().toLocaleTimeString()}] [Face Comparison Route]: Incoming request`);
      let selfieBuffer: Buffer | null = null;
      let selfieMime: string | undefined = undefined;
      let selfieFilename: string | undefined = undefined;

      let idBuffer: Buffer | null = null;
      let idMime: string | undefined = undefined;
      let idFilename: string | undefined = undefined;

      const files = req.files as
        | { [fieldname: string]: Express.Multer.File[] }
        | undefined;

      // 1. Extract Selfie
      if (files?.selfie?.[0]) {
        selfieBuffer = files.selfie[0].buffer;
        selfieMime = files.selfie[0].mimetype;
        selfieFilename = files.selfie[0].originalname;
      } else if (req.body?.selfieBase64) {
        const cleanB64 = req.body.selfieBase64.replace(
          /^data:image\/\w+;base64,/,
          "",
        );
        selfieBuffer = Buffer.from(cleanB64, "base64");
        selfieMime = "image/jpeg";
      }

      // 2. Extract ID document / photo
      const idFile = files?.idDocument?.[0] || files?.idPhoto?.[0];
      if (idFile) {
        idBuffer = idFile.buffer;
        idMime = idFile.mimetype;
        idFilename = idFile.originalname;
      } else if (req.body?.idDocumentBase64 || req.body?.idPhotoBase64) {
        const rawB64 = req.body.idDocumentBase64 || req.body.idPhotoBase64;
        const cleanB64 = rawB64.replace(/^data:[^;]+;base64,/, "");
        idBuffer = Buffer.from(cleanB64, "base64");
        idMime =
          req.body.idMimeType ||
          (rawB64.includes("application/pdf")
            ? "application/pdf"
            : "image/jpeg");
      }

      if (!selfieBuffer) {
        console.warn("❌ [Face Comparison]: Missing selfie photo");
        res.status(400).json({
          success: false,
          match: false,
          error: "Selfie photo is missing. Please capture a clear selfie photo.",
        });
        return;
      }

      if (!idBuffer) {
        console.warn("❌ [Face Comparison]: Missing ID document photo/file");
        res.status(400).json({
          success: false,
          match: false,
          error: "ID document photo is missing. Please upload your ID document first.",
        });
        return;
      }

      console.log(
        `   - Payload sizes: Selfie=${Math.round(selfieBuffer.length / 1024)} KB, ID Doc=${Math.round(idBuffer.length / 1024)} KB (${idMime || "image/jpeg"})`,
      );

      // 3. STEP 1: Detect face on Selfie Photo first
      console.log("🔍 [Step 1/3] Detecting face on Selfie photo...");
      const selfieDetection = await RekognitionService.detectFace(
        selfieBuffer,
        selfieMime,
        selfieFilename,
      );

      if (!selfieDetection.hasFace) {
        console.warn("❌ [Face Comparison]: No face detected in Selfie photo");
        res.status(400).json({
          success: false,
          match: false,
          error: "No face detected in your selfie photo. Please ensure your face is well-lit, centered in the camera, and retry.",
        });
        return;
      }
      console.log(`   ✅ Selfie Face Detected: Confidence=${selfieDetection.confidence.toFixed(1)}%`);

      // 4. STEP 2: Detect face on ID Document
      console.log("🔍 [Step 2/3] Detecting face on ID Document photo...");
      const idDetection = await RekognitionService.detectFace(
        idBuffer,
        idMime,
        idFilename,
      );

      if (!idDetection.hasFace) {
        console.warn("❌ [Face Comparison]: No face detected on ID Document");
        res.status(400).json({
          success: false,
          match: false,
          error: "No face detected on your uploaded ID document. Please upload a clear photo or copy showing your ID portrait.",
        });
        return;
      }
      console.log(`   ✅ ID Document Face Detected: Confidence=${idDetection.confidence.toFixed(1)}%`);

      // 5. STEP 3: Compare Faces with AWS Rekognition
      console.log("👥 [Step 3/3] Running AWS Rekognition Compare-Faces...");
      const threshold = req.body?.threshold
        ? Number(req.body.threshold)
        : 75;

      const comparison = await RekognitionService.compareFaces(
        selfieBuffer,
        idBuffer,
        selfieMime,
        selfieFilename,
        idMime,
        idFilename,
        threshold,
      );

      console.log("📊 [Face Comparison Result]:", {
        match: comparison.match,
        similarity: `${Math.round(comparison.similarity)}%`,
        confidence: `${Math.round(comparison.confidence)}%`,
      });

      if (!comparison.match) {
        res.status(200).json({
          success: true,
          match: false,
          similarity: comparison.similarity,
          confidence: comparison.confidence,
          error: `Facial comparison does not match the photo on your uploaded ID document (${Math.round(comparison.similarity)}% similarity, required ${threshold}%). Please take a clear selfie matching your ID.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        match: true,
        similarity: comparison.similarity,
        confidence: comparison.confidence,
        sourceFaceFound: comparison.sourceFaceFound,
        targetFaceFound: comparison.targetFaceFound,
      });
      console.log("=======================================================\n");
    } catch (error: any) {
      console.error("❌ Face comparison error:", error);
      res.status(500).json({
        success: false,
        match: false,
        error: error.message || "Face comparison failed due to server error",
      });
    }
  },
);

export default router;
