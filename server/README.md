# FlexiWallet AWS Rekognition KYC Server

Production-ready TypeScript Node.js server for facial detection and 1-to-1 biometric face comparison using **AWS Rekognition**.

---

## Features

- **TypeScript + Express**: Clean, modular structure with strong type safety.
- **AWS Rekognition SDK v3**: Using `@aws-sdk/client-rekognition`.
- **Multimodal ID Support**: Accepts **JPG**, **PNG**, **WEBP**, and **PDF documents** (automatically converts/extracts high-resolution portrait photos from PDF files).
- **Multipart Form-Data & Base64 JSON**: Supports both direct file uploads via `multipart/form-data` and raw `base64` JSON strings.

---

## 2 Main Endpoints

### 1. Face Detection (`POST /api/kyc/detect-face`)

Validates whether a selfie image contains a clear human face, extracts 3D pose, brightness, sharpness, and biometric landmarks.

- **URL**: `http://localhost:5001/api/kyc/detect-face`
- **Body (`multipart/form-data`)**:
  - `selfie`: File (Image)
- **Response**:
```json
{
  "success": true,
  "hasFace": true,
  "faceCount": 1,
  "confidence": 99.85,
  "quality": {
    "brightness": 82.4,
    "sharpness": 88.1
  },
  "pose": {
    "roll": -1.2,
    "yaw": 0.4,
    "pitch": 2.1
  }
}
```

---

### 2. Face Comparison (`POST /api/kyc/compare-faces`)

Compares a live selfie against an ID photo / PDF document and returns a boolean `match: true / false` along with similarity confidence scores.

- **URL**: `http://localhost:5001/api/kyc/compare-faces`
- **Body (`multipart/form-data`)**:
  - `selfie`: File (Live selfie photo)
  - `idDocument`: File (ID Card / Passport Image or PDF)
  - `threshold`: *(Optional)* Similarity threshold (default: `80`)
- **Response**:
```json
{
  "success": true,
  "match": true,
  "similarity": 98.42,
  "confidence": 99.91,
  "sourceFaceFound": true,
  "targetFaceFound": true,
  "details": {
    "sourceFaceConfidence": 99.95,
    "targetFaceConfidence": 99.91,
    "unmatchedFacesCount": 0
  }
}
```

---

## Setup & Running

### 1. Environment Variables
Create a `.env` file in the root directory:
```bash
PORT=5001
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
SIMILARITY_THRESHOLD=80
```

### 2. Development Mode
```bash
npm run dev
```

### 3. Production Build & Start
```bash
npm run build
npm start
```

### 4. Move to External Directory (Optional)
If you want to keep this server in `/Users/lameckndhlovu/Desktop/projects/backend/FlexiWallet`:
```bash
mkdir -p /Users/lameckndhlovu/Desktop/projects/backend/FlexiWallet
cp -r server/* /Users/lameckndhlovu/Desktop/projects/backend/FlexiWallet/
```
# flexiwallet-server
