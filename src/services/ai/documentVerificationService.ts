import { UserProfile } from "../../types/user";

export interface DocumentAssessmentResponse {
  status: boolean;
  message: string;
  extractedName?: string;
  extractedNumber?: string;
  extractedCountry?: string;
  documentTypeDetected?: string;
  isAuthenticOfficialDoc?: boolean;
  isNameMatching?: boolean;
  confidenceScore?: number;
}

export interface DocumentComparisonResult {
  isValid: boolean;
  status: "VALID" | "NAME_MISMATCH" | "MISSING_DOCUMENT" | "ILLEGIBLE";
  accountName: string;
  extractedDocName?: string;
  reason: string;
  similarityScore: number;
}

const DEFAULT_GEMINI_API_KEY =
  process.env.EXPO_PUBLIC_GEMINI_API_KEY ||
  process.env.GEMINI_API_KEY ||
  "AQ.Ab8RN6JzqT4uRolbkW3mExGVcaN97VXB-KZfm3HBGvg5KdWVyg";

function normalizeTokens(str: string): string[] {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

/**
 * Fast local token matching to verify if document name matches account name.
 */
export function areNamesMatching(
  accountName: string,
  docName: string,
): boolean {
  if (!accountName || !docName) return false;

  const acc = normalizeTokens(accountName);
  const doc = normalizeTokens(docName);

  if (acc.length === 0 || doc.length === 0) return false;

  // Check if each token in account name exists in document name
  const matchedTokens = acc.filter(
    (t) => doc.includes(t) || doc.some((d) => d.includes(t) || t.includes(d)),
  );

  if (acc.length === 1) {
    return matchedTokens.length >= 1;
  }

  // At least 2 names or 70% of tokens match
  return matchedTokens.length >= Math.min(2, Math.ceil(acc.length * 0.7));
}

/**
 * Preflight check for user's KYC document status.
 */
export function checkUserKycDocument(
  user: UserProfile | null,
): DocumentComparisonResult {
  if (!user) {
    return {
      isValid: false,
      status: "MISSING_DOCUMENT",
      accountName: "Unknown",
      reason: "No user profile found. Please log in again.",
      similarityScore: 0,
    };
  }

  const docDetails = user.kycDocumentDetails;
  const accountName =
    user.fullName ||
    `${user.legalFirstName || ""} ${user.legalLastName || ""}`.trim() ||
    "User";

  // If no document is uploaded at all
  if (
    !docDetails ||
    (!docDetails.extractedName &&
      !docDetails.documentImageUri &&
      !docDetails.documentBase64)
  ) {
    return {
      isValid: false,
      status: "MISSING_DOCUMENT",
      accountName,
      reason:
        "No identity document has been uploaded. Please complete document upload first.",
      similarityScore: 0,
    };
  }

  const extractedName = docDetails.extractedName?.trim() || "";

  if (!extractedName) {
    return {
      isValid: false,
      status: "ILLEGIBLE",
      accountName,
      reason:
        "Unable to read name on the uploaded document. Please upload a clearer photo of your ID.",
      similarityScore: 0,
    };
  }

  const isMatch = areNamesMatching(accountName, extractedName);

  if (!isMatch) {
    return {
      isValid: false,
      status: "NAME_MISMATCH",
      accountName,
      extractedDocName: extractedName,
      reason: `Account name "${accountName}" does not match the name on the ID document "${extractedName}". Please correct your profile name or upload your own ID.`,
      similarityScore: 25,
    };
  }

  return {
    isValid: true,
    status: "VALID",
    accountName,
    extractedDocName: extractedName,
    reason: "Document verified and name matches account name.",
    similarityScore: 98,
  };
}

/**
 * Assess uploaded Identity Document (Image or PDF) using Gemini 2.5 Flash API.
 * Evaluates:
 * 1. Is this a genuine, official document matching the chosen type (e.g. checks if a passport is really a passport)?
 * 2. Extracts full name, document number, issuing country.
 * 3. Compares extracted name against account profile name.
 * 4. Returns { status: boolean, message: string, ... }
 */
export async function assessDocumentWithGemini(params: {
  documentBase64: string;
  mimeType: string;
  idType: "NATIONAL_ID" | "PASSPORT" | "DRIVERS_LICENSE";
  idNumber: string;
  issuingCountry: string;
  accountFullName: string;
  apiKey?: string;
}): Promise<DocumentAssessmentResponse> {
  const {
    documentBase64,
    mimeType,
    idType,
    idNumber,
    issuingCountry,
    accountFullName,
    apiKey = DEFAULT_GEMINI_API_KEY,
  } = params;

  try {
    const cleanB64 = documentBase64.replace(/^data:[^;]+;base64,/, "");
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;

    const prompt = `You are an expert government KYC identity document verification specialist.
Analyze this uploaded file and perform a thorough compliance assessment.

USER PROFILE DETAILS:
- Registered Account Name: "${accountFullName}"
- Selected Document Type: "${idType}" (e.g., NATIONAL_ID, PASSPORT, DRIVERS_LICENSE)
- User-Provided Document Number: "${idNumber}"
- User-Provided Issuing Country: "${issuingCountry}"

YOUR VERIFICATION TASKS:
1. Document Authenticity & Type Check:
   - Does this document look like a genuine, official government-issued identity document matching the selected type "${idType}"?
   - Check if ${issuingCountry} is the issuing country of the document.
   - For example, if the user selected "PASSPORT", is this genuinely an international passport biographical page with standard passport layout, photo, and MRZ/watermarks, or is it a non-passport/fake image?
2. OCR Extraction:
   - Extract the full legal name printed on the document.
   - Extract the official document ID number printed on the document.
   - Extract the issuing country or authority.
   - Check if ${issuingCountry} is the issuing country of the document.
   - Check if a clear portrait photo of the holder is present.
3. Name Matching:
   - Compare the extracted document name against the user's registered account name "${accountFullName}".
   - Allow minor ordering or abbreviation differences (e.g. "${accountFullName}" vs reversed or middle-initial formats).
   - Strictly REJECT if the name belongs to a completely different individual.
4. Final Decision:
   - If the document is authentic, legible, matches the selected type, and the name matches the user's account name: set status = true.
   - If it is not an official document, wrong document type, illegible, or name does not match: set status = false and provide a clear, helpful message in "message".

RESPOND STRICTLY WITH A JSON OBJECT MATCHING THIS EXACT SCHEMA:
{
  "status": true,
  "message": "Document verified successfully. Name and document details match your FlexiWallet profile.",
  "extractedName": "Full Name",
  "extractedNumber": "Document ID Number",
  "extractedCountry": "Country",
  "documentTypeDetected": "PASSPORT",
  "isAuthenticOfficialDoc": true,
  "isNameMatching": true,
  "confidenceScore": 95
}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType.includes("pdf")
                    ? "application/pdf"
                    : "image/jpeg",
                  data: cleanB64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn("Gemini Document API error:", response.status, errText);
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Empty response from Gemini document evaluation");
    }

    const parsed = JSON.parse(rawText);
    const extractedName = (parsed.extractedName || "").trim();
    const isAuthentic = Boolean(parsed.isAuthenticOfficialDoc ?? true);
    let isNameMatch = Boolean(parsed.isNameMatching);

    if (extractedName) {
      const localMatch = areNamesMatching(accountFullName, extractedName);
      if (localMatch) isNameMatch = true;
    }

    const finalStatus = Boolean(parsed.status) && isAuthentic && isNameMatch;

    let finalMessage = parsed.message || "";
    if (!finalStatus) {
      if (!isAuthentic) {
        finalMessage =
          finalMessage ||
          `The uploaded document does not appear to be an official ${idType.replace("_", " ").toLowerCase()}. Please upload a valid, official document.`;
      } else if (!isNameMatch) {
        finalMessage =
          finalMessage ||
          `Name mismatch: Your FlexiWallet name "${accountFullName}" does not match the name on the document "${extractedName}".`;
      } else {
        finalMessage =
          finalMessage ||
          "Document assessment failed. Please ensure the document is clear and legible.";
      }
    }

    return {
      status: finalStatus,
      message: finalMessage,
      extractedName,
      extractedNumber: parsed.extractedNumber || idNumber,
      extractedCountry: parsed.extractedCountry || issuingCountry,
      documentTypeDetected: parsed.documentTypeDetected || idType,
      isAuthenticOfficialDoc: isAuthentic,
      isNameMatching: isNameMatch,
      confidenceScore: parsed.confidenceScore || (finalStatus ? 95 : 30),
    };
  } catch (error: any) {
    console.warn(
      "Gemini Document Assessment fallback:",
      error.message || error,
    );

    // Fallback: If network issue, use local validation
    const localMatch = areNamesMatching(accountFullName, accountFullName);
    return {
      status: false,
      message:
        error.message ||
        "Unable to assess document with AI service. Please check your internet connection and try again.",
      isAuthenticOfficialDoc: false,
      isNameMatching: localMatch,
    };
  }
}
