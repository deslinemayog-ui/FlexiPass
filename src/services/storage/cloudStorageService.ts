import { getDownloadURL, ref, uploadBytes, uploadString } from "firebase/storage";
import * as FileSystem from "expo-file-system/legacy";
import { storage } from "../firebase";

/**
 * Cloud Storage Service for Firebase
 * Uploads images, photos, and documents to Firebase Cloud Storage
 * and returns permanent public HTTPS download URLs.
 */
export const cloudStorageService = {
  /**
   * Upload single image/document to Firebase Storage
   * @param fileUriOrBase64 Local file URI (file://...), data URI (data:image/...), or base64 string
   * @param storagePath Target path in bucket (e.g. "avatars/usr_123_avatar.jpg")
   * @param mimeType Optional MIME type (default: image/jpeg)
   */
  async uploadFile(
    fileUriOrBase64: string,
    storagePath: string,
    mimeType: string = "image/jpeg",
  ): Promise<string> {
    if (!fileUriOrBase64) return "";

    // If it's already a remote HTTPS URL (e.g. Firebase or Unsplash), return as is
    if (
      fileUriOrBase64.startsWith("http://") ||
      fileUriOrBase64.startsWith("https://")
    ) {
      return fileUriOrBase64;
    }

    try {
      const storageRef = ref(storage, storagePath);

      // 1. If it's a data URL or raw base64 string
      if (fileUriOrBase64.startsWith("data:")) {
        const cleanBase64 = fileUriOrBase64.split(",")[1] || fileUriOrBase64;
        await uploadString(storageRef, cleanBase64, "base64", {
          contentType: mimeType,
        });
        const downloadUrl = await getDownloadURL(storageRef);
        console.log(`☁️ [Cloud Storage]: Uploaded ${storagePath} -> ${downloadUrl}`);
        return downloadUrl;
      }

      // 2. If it's a local file URI (file://, content://, or absolute /)
      if (
        fileUriOrBase64.startsWith("file://") ||
        fileUriOrBase64.startsWith("content://") ||
        fileUriOrBase64.startsWith("/")
      ) {
        try {
          // Read as base64 for reliable React Native binary upload
          const base64Data = await FileSystem.readAsStringAsync(
            fileUriOrBase64,
            {
              encoding: "base64",
            },
          );
          await uploadString(storageRef, base64Data, "base64", {
            contentType: mimeType,
          });
          const downloadUrl = await getDownloadURL(storageRef);
          console.log(`☁️ [Cloud Storage]: Uploaded ${storagePath} -> ${downloadUrl}`);
          return downloadUrl;
        } catch (fsErr) {
          // Fallback: try blob upload
          const response = await fetch(fileUriOrBase64);
          const blob = await response.blob();
          await uploadBytes(storageRef, blob, { contentType: mimeType });
          const downloadUrl = await getDownloadURL(storageRef);
          console.log(`☁️ [Cloud Storage]: Uploaded (blob) ${storagePath} -> ${downloadUrl}`);
          return downloadUrl;
        }
      }

      // 3. Assume raw base64 string
      await uploadString(storageRef, fileUriOrBase64, "base64", {
        contentType: mimeType,
      });
      const downloadUrl = await getDownloadURL(storageRef);
      return downloadUrl;
    } catch (error: any) {
      console.warn(`⚠️ [Cloud Storage Upload Error for ${storagePath}]:`, error?.message || error);
      // Return the original URI as a fallback so the app does not break
      return fileUriOrBase64;
    }
  },

  /**
   * Upload user avatar to Cloud Storage
   */
  async uploadUserAvatar(userId: string, imageUri: string): Promise<string> {
    const timestamp = Date.now();
    const path = `avatars/${userId || "guest"}_avatar_${timestamp}.jpg`;
    return await this.uploadFile(imageUri, path, "image/jpeg");
  },

  /**
   * Upload loan collateral photos & live selfie to Cloud Storage
   */
  async uploadLoanPhotos(
    userId: string,
    loanRefId: string,
    itemPhotos: string[],
    selfiePhoto?: string,
  ): Promise<{ itemPhotos: string[]; selfiePhoto?: string }> {
    const userPrefix = userId || "anonymous";
    const timestamp = Date.now();

    const uploadPromises = (itemPhotos || []).map(async (photoUri, idx) => {
      const path = `loans/${userPrefix}/${loanRefId}_item_${idx + 1}_${timestamp}.jpg`;
      return await this.uploadFile(photoUri, path, "image/jpeg");
    });

    let uploadedSelfie: string | undefined = undefined;
    if (selfiePhoto) {
      const selfiePath = `loans/${userPrefix}/${loanRefId}_selfie_${timestamp}.jpg`;
      uploadedSelfie = await this.uploadFile(selfiePhoto, selfiePath, "image/jpeg");
    }

    const uploadedItemPhotos = await Promise.all(uploadPromises);

    return {
      itemPhotos: uploadedItemPhotos,
      selfiePhoto: uploadedSelfie,
    };
  },

  /**
   * Upload KYC identity document (Image or PDF)
   */
  async uploadKycDocument(
    userId: string,
    fileUriOrBase64: string,
    mimeType: string = "image/jpeg",
    isPdf: boolean = false,
  ): Promise<string> {
    const userPrefix = userId || "anonymous";
    const ext = isPdf || mimeType.includes("pdf") ? "pdf" : "jpg";
    const path = `kyc_documents/${userPrefix}/id_document_${Date.now()}.${ext}`;
    return await this.uploadFile(fileUriOrBase64, path, mimeType);
  },
};
