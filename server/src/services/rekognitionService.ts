import {
  DetectFacesCommand,
  CompareFacesCommand,
  DetectFacesCommandInput,
  CompareFacesCommandInput,
} from '@aws-sdk/client-rekognition';
import { extractImages, renderPageAsImage } from 'unpdf';
import { rekognitionClient } from '../config/aws';
import { CONFIG } from '../config/constants';

export interface FaceDetectionResult {
  hasFace: boolean;
  faceCount: number;
  confidence: number;
  quality?: {
    brightness: number;
    sharpness: number;
  };
  pose?: {
    roll: number;
    yaw: number;
    pitch: number;
  };
  details?: any;
}

export interface FaceComparisonResult {
  match: boolean;
  similarity: number;
  confidence: number;
  sourceFaceFound: boolean;
  targetFaceFound: boolean;
  details?: {
    sourceFaceConfidence?: number;
    targetFaceConfidence?: number;
    unmatchedFacesCount?: number;
  };
}

export class RekognitionService {
  /**
   * Helper to ensure buffer is an image. If it's a PDF, extracts embedded images or renders page 1.
   */
  private static async prepareImageBuffer(
    buffer: Buffer,
    mimeType?: string,
    filename?: string
  ): Promise<Uint8Array> {
    const isPdf =
      mimeType === 'application/pdf' ||
      (filename && filename.toLowerCase().endsWith('.pdf')) ||
      (buffer.length > 4 && buffer.slice(0, 4).toString() === '%PDF');

    if (isPdf) {
      try {
        // Try extracting embedded photos first (highest quality ID portrait)
        const images = await extractImages(new Uint8Array(buffer), 1);
        if (images && images.length > 0) {
          const firstImage = images[0] as any;
          const rawData = firstImage.data || firstImage;
          return new Uint8Array(rawData);
        }
      } catch (e) {
        // Fallback to page rendering
      }

      try {
        const rendered = await renderPageAsImage(new Uint8Array(buffer), 1);
        if (rendered) {
          return new Uint8Array(rendered);
        }
      } catch (e) {
        throw new Error('Failed to extract image from PDF document');
      }
    }

    return new Uint8Array(buffer);
  }

  /**
   * Endpoint 1: Detect face, quality, landmarks, and liveness attributes
   */
  public static async detectFace(
    imageBuffer: Buffer,
    mimeType?: string,
    filename?: string
  ): Promise<FaceDetectionResult> {
    const preparedImage = await this.prepareImageBuffer(imageBuffer, mimeType, filename);

    const input: DetectFacesCommandInput = {
      Image: {
        Bytes: preparedImage,
      },
      Attributes: ['ALL'],
    };

    const command = new DetectFacesCommand(input);
    const response = await rekognitionClient.send(command);

    const faceDetails = response.FaceDetails || [];

    if (faceDetails.length === 0) {
      return {
        hasFace: false,
        faceCount: 0,
        confidence: 0,
      };
    }

    const primaryFace = faceDetails[0];

    return {
      hasFace: true,
      faceCount: faceDetails.length,
      confidence: primaryFace.Confidence || 0,
      quality: {
        brightness: primaryFace.Quality?.Brightness || 0,
        sharpness: primaryFace.Quality?.Sharpness || 0,
      },
      pose: {
        roll: primaryFace.Pose?.Roll || 0,
        yaw: primaryFace.Pose?.Yaw || 0,
        pitch: primaryFace.Pose?.Pitch || 0,
      },
      details: primaryFace,
    };
  }

  /**
   * Endpoint 2: Compare Selfie vs ID Photo or PDF document and return true/false
   */
  public static async compareFaces(
    selfieBuffer: Buffer,
    idDocumentBuffer: Buffer,
    selfieMimeType?: string,
    selfieFilename?: string,
    idMimeType?: string,
    idFilename?: string,
    threshold: number = CONFIG.SIMILARITY_THRESHOLD
  ): Promise<FaceComparisonResult> {
    const preparedSelfie = await this.prepareImageBuffer(
      selfieBuffer,
      selfieMimeType,
      selfieFilename
    );
    const preparedIdDoc = await this.prepareImageBuffer(
      idDocumentBuffer,
      idMimeType,
      idFilename
    );

    const input: CompareFacesCommandInput = {
      SourceImage: {
        Bytes: preparedSelfie,
      },
      TargetImage: {
        Bytes: preparedIdDoc,
      },
      SimilarityThreshold: threshold,
    };

    const command = new CompareFacesCommand(input);
    const response = await rekognitionClient.send(command);

    const sourceFaceConfidence = response.SourceImageFace?.Confidence || 0;
    const matches = response.FaceMatches || [];
    const unmatched = response.UnmatchedFaces || [];

    if (matches.length > 0) {
      const bestMatch = matches[0];
      const similarity = bestMatch.Similarity || 0;
      const matchConfidence = bestMatch.Face?.Confidence || 0;

      return {
        match: similarity >= threshold,
        similarity,
        confidence: matchConfidence,
        sourceFaceFound: true,
        targetFaceFound: true,
        details: {
          sourceFaceConfidence,
          targetFaceConfidence: matchConfidence,
          unmatchedFacesCount: unmatched.length,
        },
      };
    }

    return {
      match: false,
      similarity: 0,
      confidence: 0,
      sourceFaceFound: sourceFaceConfidence > 0,
      targetFaceFound: unmatched.length > 0,
      details: {
        sourceFaceConfidence,
        unmatchedFacesCount: unmatched.length,
      },
    };
  }
}
