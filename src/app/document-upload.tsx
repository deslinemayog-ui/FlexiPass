import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useRouter, Stack } from "expo-router";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileText,
  FileUp,
  Globe,
  Image as ImageIcon,
  Search,
  Shield,
  Sparkles,
  Trash2,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import {
  KeyboardAwareScrollView
} from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { updateKycDocumentDetails } from "../features/auth/authSlice";
import { assessDocumentWithGemini } from "../services/ai/documentVerificationService";
import { cloudStorageService } from "../services/storage/cloudStorageService";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  colors,
  FONT_BOLD,
  FONT_REGULAR,
  radius,
  shadows,
  spacing,
  typography,
} from "../theme";

type DocumentType = "NATIONAL_ID" | "PASSPORT" | "DRIVERS_LICENSE";

interface CountryItem {
  name: string;
  code: string;
  flag: string;
}

const COUNTRIES: CountryItem[] = [
  { name: "South Africa", code: "ZA", flag: "🇿🇦" },
  { name: "Zimbabwe", code: "ZW", flag: "🇿🇼" },
  { name: "United States", code: "US", flag: "🇺🇸" },
  { name: "United Kingdom", code: "GB", flag: "🇬🇧" },
  { name: "Botswana", code: "BW", flag: "🇧🇼" },
  { name: "Zambia", code: "ZM", flag: "🇿🇲" },
  { name: "Namibia", code: "NA", flag: "🇳🇦" },
  { name: "Mozambique", code: "MZ", flag: "🇲🇿" },
  { name: "Nigeria", code: "NG", flag: "🇳🇬" },
  { name: "Kenya", code: "KE", flag: "🇰🇪" },
  { name: "Ghana", code: "GH", flag: "🇬🇭" },
  { name: "Canada", code: "CA", flag: "🇨🇦" },
  { name: "Australia", code: "AU", flag: "🇦🇺" },
  { name: "Germany", code: "DE", flag: "🇩🇪" },
  { name: "France", code: "FR", flag: "🇫🇷" },
];

export default function DocumentUploadScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  // Form State
  const [docType, setDocType] = useState<DocumentType>(
    user?.idType || "PASSPORT",
  );
  const [idNumber, setIdNumber] = useState<string>(user?.idNumber || "");
  const [country, setCountry] = useState<CountryItem>(
    COUNTRIES.find((c) => c.name === user?.issuingCountry) || COUNTRIES[0],
  );
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState("");

  // Uploaded Document State
  const [fileUri, setFileUri] = useState<string | null>(
    user?.kycDocumentDetails?.documentImageUri || null,
  );
  const [fileName, setFileName] = useState<string>(user?.idDocumentName || "");
  const [fileBase64, setFileBase64] = useState<string | null>(
    user?.kycDocumentDetails?.documentBase64 || null,
  );
  const [mimeType, setMimeType] = useState<string>(
    user?.kycDocumentDetails?.mimeType || "image/jpeg",
  );
  const [fileSize, setFileSize] = useState<string>("");

  // Assessment & Loading State
  const [isAssessing, setIsAssessing] = useState(false);
  const [assessmentStatusText, setAssessmentStatusText] = useState(
    "Analyzing document with Gemini AI...",
  );
  const [assessmentError, setAssessmentError] = useState<string | null>(null);

  // Filter countries
  const filteredCountries = COUNTRIES.filter((c) =>
    c.name.toLowerCase().includes(countrySearchQuery.toLowerCase()),
  );

  // 1. Take Photo with Camera
  const handleTakePhoto = async () => {
    try {
      setAssessmentError(null);
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Camera Permission",
          "Please allow camera access to take a photo of your ID document.",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setFileUri(asset.uri);
        setFileName(`id_camera_${Date.now()}.jpg`);
        setMimeType(asset.mimeType || "image/jpeg");
        if (asset.base64) {
          setFileBase64(asset.base64);
        } else {
          const b64 = await FileSystem.readAsStringAsync(asset.uri, {
            encoding: "base64",
          });
          setFileBase64(b64);
        }
        if (asset.fileSize) {
          setFileSize(`${(asset.fileSize / 1024 / 1024).toFixed(2)} MB`);
        }
      }
    } catch (err) {
      console.warn("Take photo error:", err);
    }
  };

  // 2. Choose Image from Gallery
  const handlePickImage = async () => {
    try {
      setAssessmentError(null);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setFileUri(asset.uri);
        setFileName(asset.fileName || `id_doc_${Date.now()}.jpg`);
        setMimeType(asset.mimeType || "image/jpeg");
        if (asset.base64) {
          setFileBase64(asset.base64);
        } else {
          const b64 = await FileSystem.readAsStringAsync(asset.uri, {
            encoding: "base64",
          });
          setFileBase64(b64);
        }
        if (asset.fileSize) {
          setFileSize(`${(asset.fileSize / 1024 / 1024).toFixed(2)} MB`);
        }
      }
    } catch (err) {
      console.warn("Pick image error:", err);
    }
  };

  // 3. Upload PDF Document
  const handlePickDocument = async () => {
    try {
      setAssessmentError(null);
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setFileUri(asset.uri);
        setFileName(asset.name || `document_${Date.now()}.pdf`);
        const detectedMime =
          asset.mimeType ||
          (asset.name?.endsWith(".pdf") ? "application/pdf" : "image/jpeg");
        setMimeType(detectedMime);

        const b64 = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: "base64",
        });
        setFileBase64(b64);
        if (asset.size) {
          setFileSize(`${(asset.size / 1024 / 1024).toFixed(2)} MB`);
        }
      }
    } catch (err) {
      console.warn("Pick document error:", err);
    }
  };

  // Clear selected file
  const handleRemoveFile = () => {
    setFileUri(null);
    setFileName("");
    setFileBase64(null);
    setFileSize("");
    setAssessmentError(null);
  };

  // 4. Gemini Assessment and Proceed to KYC Selfie
  const handleAssessAndProceed = async () => {
    setAssessmentError(null);

    if (!idNumber.trim()) {
      setAssessmentError("Please enter your document ID or passport number.");
      return;
    }

    if (!fileUri || !fileBase64) {
      setAssessmentError(
        "Please take a photo or upload your identity document (Image or PDF).",
      );
      return;
    }

    const accountFullName =
      user?.fullName ||
      `${user?.legalFirstName || ""} ${user?.legalLastName || ""}`.trim() ||
      "User";

    try {
      setIsAssessing(true);
      setAssessmentStatusText("Assessing document with Gemini AI...");

      console.log(
        `🔍 [Gemini Document Assessment]: Checking ${docType} for user "${accountFullName}"...`,
      );

      const result = await assessDocumentWithGemini({
        documentBase64: fileBase64,
        mimeType,
        idType: docType,
        idNumber: idNumber.trim(),
        issuingCountry: country.name,
        accountFullName,
      });

      console.log("📋 [Gemini Assessment Result]:", result);

      if (!result.status) {
        setIsAssessing(false);
        setAssessmentError(
          result.message ||
            "Document verification failed. Please check the document and retry.",
        );
        return;
      }

      setAssessmentStatusText(
        "Document Verified! Saving to secure Cloud Storage...",
      );

      let cloudDocumentUrl = fileUri;
      try {
        cloudDocumentUrl = await cloudStorageService.uploadKycDocument(
          user?.id || "guest",
          fileBase64 || fileUri,
          mimeType,
          mimeType.includes("pdf") || (fileName || "").toLowerCase().endsWith(".pdf"),
        );
      } catch (cloudErr) {
        console.warn("Could not upload KYC doc to Cloud Storage:", cloudErr);
      }

      // Save verified document details to Redux Store
      dispatch(
        updateKycDocumentDetails({
          idType: docType,
          idNumber: idNumber.trim(),
          issuingCountry: country.name,
          issuingCountryCode: country.code,
          idDocumentUrl: cloudDocumentUrl,
          idDocumentName: fileName,
          extractedName: result.extractedName || accountFullName,
          documentBase64: fileBase64,
          mimeType,
          isVerified: true,
          verificationMessage: result.message,
        }),
      );

      setTimeout(() => {
        setIsAssessing(false);
        // Proceed to KYC Selfie / Liveness Screen with document params
        router.push({
          pathname: "/kyc",
          params: {
            idDocumentBase64: fileBase64,
            idMimeType: mimeType,
            documentUri: cloudDocumentUrl,
            documentName: fileName,
          },
        });
      }, 700);
    } catch (error: any) {
      setIsAssessing(false);
      setAssessmentError(
        error.message ||
          "An error occurred while assessing the document. Please retry.",
      );
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Identity Verification",
          headerTitleStyle: {
            fontFamily: FONT_BOLD,
            fontSize: 18,
            color: colors.primary,
          },
          headerStyle: {
            backgroundColor: "#C8EEDB",
          },
          headerShadowVisible: false,
          headerRight: () => (
            <View style={styles.headerRightBadge}>
              <Shield size={14} color="#10B981" style={{ marginRight: 4 }} />
              <Text style={styles.headerRightBadgeText}>Secure</Text>
            </View>
          ),
        }}
      />
      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <KeyboardAwareScrollView
          style={styles.scrollContainer}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={60}
        >
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Sparkles
            size={20}
            color={colors.accent}
            style={styles.infoBannerIcon}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.infoBannerTitle}>
              AI-Powered Document Check
            </Text>
            <Text style={styles.infoBannerText}>
              Your document will be automatically assessed for authenticity,
              validity, and matching name with your FlexiWallet account (
              <Text style={{ fontFamily: FONT_BOLD, color: colors.text }}>
                {user?.fullName || "User"}
              </Text>
              ).
            </Text>
          </View>
        </View>

        {/* 1. Document Type Selector */}
        <Text style={styles.sectionLabel}>Select Identity Document Type</Text>
        <View style={styles.docTypeGrid}>
          {/* Passport */}
          <TouchableOpacity
            style={[
              styles.docTypeCard,
              docType === "PASSPORT" && styles.docTypeCardActive,
            ]}
            onPress={() => setDocType("PASSPORT")}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.docTypeIconCircle,
                docType === "PASSPORT" && styles.docTypeIconCircleActive,
              ]}
            >
              <Globe
                size={22}
                color={docType === "PASSPORT" ? colors.accent : "#64748B"}
              />
            </View>
            <Text
              style={[
                styles.docTypeTitle,
                docType === "PASSPORT" && styles.docTypeTitleActive,
              ]}
            >
              Passport
            </Text>
            <Text style={styles.docTypeDesc}>International</Text>
            {docType === "PASSPORT" && (
              <View style={styles.docTypeCheckBadge}>
                <Check size={12} color="#FFFFFF" strokeWidth={3} />
              </View>
            )}
          </TouchableOpacity>

          {/* National ID */}
          <TouchableOpacity
            style={[
              styles.docTypeCard,
              docType === "NATIONAL_ID" && styles.docTypeCardActive,
            ]}
            onPress={() => setDocType("NATIONAL_ID")}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.docTypeIconCircle,
                docType === "NATIONAL_ID" && styles.docTypeIconCircleActive,
              ]}
            >
              <CreditCard
                size={22}
                color={docType === "NATIONAL_ID" ? colors.accent : "#64748B"}
              />
            </View>
            <Text
              style={[
                styles.docTypeTitle,
                docType === "NATIONAL_ID" && styles.docTypeTitleActive,
              ]}
            >
              National ID
            </Text>
            <Text style={styles.docTypeDesc}>Government Card</Text>
            {docType === "NATIONAL_ID" && (
              <View style={styles.docTypeCheckBadge}>
                <Check size={12} color="#FFFFFF" strokeWidth={3} />
              </View>
            )}
          </TouchableOpacity>

          {/* Driver's License */}
          <TouchableOpacity
            style={[
              styles.docTypeCard,
              docType === "DRIVERS_LICENSE" && styles.docTypeCardActive,
            ]}
            onPress={() => setDocType("DRIVERS_LICENSE")}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.docTypeIconCircle,
                docType === "DRIVERS_LICENSE" && styles.docTypeIconCircleActive,
              ]}
            >
              <Car
                size={22}
                color={
                  docType === "DRIVERS_LICENSE" ? colors.accent : "#64748B"
                }
              />
            </View>
            <Text
              style={[
                styles.docTypeTitle,
                docType === "DRIVERS_LICENSE" && styles.docTypeTitleActive,
              ]}
            >
              Driver's Lic.
            </Text>
            <Text style={styles.docTypeDesc}>Official Permit</Text>
            {docType === "DRIVERS_LICENSE" && (
              <View style={styles.docTypeCheckBadge}>
                <Check size={12} color="#FFFFFF" strokeWidth={3} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* 2. Issuing Country */}
        <Text style={styles.sectionLabel}>Issuing Country</Text>
        <TouchableOpacity
          style={styles.countrySelector}
          onPress={() => setIsCountryModalOpen(true)}
          activeOpacity={0.8}
        >
          <View style={styles.countrySelectorLeft}>
            <Text style={styles.countryFlag}>{country.flag}</Text>
            <Text style={styles.countryName}>{country.name}</Text>
          </View>
          <ChevronDown size={18} color="#64748B" />
        </TouchableOpacity>

        {/* 3. Document ID Number */}
        <Text style={styles.sectionLabel}>
          {docType === "PASSPORT"
            ? "Passport Number"
            : docType === "NATIONAL_ID"
              ? "National ID Number"
              : "Driver's License Number"}
        </Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={
              docType === "PASSPORT"
                ? "e.g. ZA9876543 or A12345678"
                : "e.g. 9801235089087"
            }
            placeholderTextColor="#94A3B8"
            value={idNumber}
            onChangeText={(val) => {
              setIdNumber(val);
              setAssessmentError(null);
            }}
            autoCapitalize="characters"
          />
        </View>

        {/* 4. Upload / Capture Document Section */}
        <Text style={styles.sectionLabel}>Upload Document (Photo or PDF)</Text>

        {!fileUri ? (
          <View style={styles.uploadOptionsContainer}>
            {/* Take Photo */}
            <TouchableOpacity
              style={styles.uploadOptionBtn}
              onPress={handleTakePhoto}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.uploadOptionIconCircle,
                  { backgroundColor: "rgba(56, 189, 248, 0.12)" },
                ]}
              >
                <Camera size={22} color="#0284C7" />
              </View>
              <Text style={styles.uploadOptionTitle}>Take Photo</Text>
              <Text style={styles.uploadOptionSubtitle}>Using Camera</Text>
            </TouchableOpacity>

            {/* Gallery */}
            <TouchableOpacity
              style={styles.uploadOptionBtn}
              onPress={handlePickImage}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.uploadOptionIconCircle,
                  { backgroundColor: "rgba(168, 85, 247, 0.12)" },
                ]}
              >
                <ImageIcon size={22} color="#9333EA" />
              </View>
              <Text style={styles.uploadOptionTitle}>Photo Library</Text>
              <Text style={styles.uploadOptionSubtitle}>JPG / PNG</Text>
            </TouchableOpacity>

            {/* PDF File */}
            <TouchableOpacity
              style={styles.uploadOptionBtn}
              onPress={handlePickDocument}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.uploadOptionIconCircle,
                  { backgroundColor: "rgba(245, 158, 11, 0.12)" },
                ]}
              >
                <FileUp size={22} color="#D97706" />
              </View>
              <Text style={styles.uploadOptionTitle}>Upload PDF</Text>
              <Text style={styles.uploadOptionSubtitle}>PDF Document</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* File Preview Card */
          <View style={styles.previewCard}>
            {mimeType.includes("pdf") || fileName.endsWith(".pdf") ? (
              <View style={styles.pdfPreviewWrap}>
                <FileText size={42} color="#EF4444" />
                <View style={styles.pdfInfoWrap}>
                  <Text
                    style={styles.pdfFileName}
                    numberOfLines={1}
                    ellipsizeMode="middle"
                  >
                    {fileName}
                  </Text>
                  <Text style={styles.pdfFileSize}>
                    {fileSize
                      ? `${fileSize} • PDF Document`
                      : "PDF Document ready"}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.imagePreviewWrap}>
                <Image
                  source={{ uri: fileUri }}
                  style={styles.imagePreviewThumbnail}
                  resizeMode="cover"
                />
                <View style={styles.imageInfoWrap}>
                  <Text
                    style={styles.imageFileName}
                    numberOfLines={1}
                    ellipsizeMode="middle"
                  >
                    {fileName}
                  </Text>
                  <Text style={styles.imageFileSize}>
                    {fileSize
                      ? `${fileSize} • High Quality Photo`
                      : "Photo ready for verification"}
                  </Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.removeFileBtn}
              onPress={handleRemoveFile}
              activeOpacity={0.7}
            >
              <Trash2 size={18} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}

        {/* Error Notice Card */}
        {assessmentError && (
          <View style={styles.errorBanner}>
            <AlertCircle size={20} color="#EF4444" style={styles.errorIcon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.errorTitle}>Verification Issue</Text>
              <Text style={styles.errorText}>{assessmentError}</Text>
            </View>
          </View>
        )}

        {/* AI Processing Overlay */}
        {isAssessing && (
          <View style={styles.assessingBox}>
            <ActivityIndicator
              size="small"
              color={colors.accent}
              style={{ marginRight: 10 }}
            />
            <Text style={styles.assessingText}>{assessmentStatusText}</Text>
          </View>
        )}

        {/* Submit & Proceed Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!fileUri || !idNumber.trim() || isAssessing) &&
              styles.submitButtonDisabled,
          ]}
          onPress={handleAssessAndProceed}
          disabled={!fileUri || !idNumber.trim() || isAssessing}
          activeOpacity={0.85}
        >
          {isAssessing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.submitButtonText}>
                Verify Document & Continue
              </Text>
              <CheckCircle2
                size={18}
                color="#FFFFFF"
                style={{ marginLeft: 8 }}
              />
            </>
          )}
        </TouchableOpacity>
      </KeyboardAwareScrollView>

      {/* Issuing Country Picker Modal */}
      <Modal
        visible={isCountryModalOpen}
        animationType="slide"
        transparent={false}
        statusBarTranslucent={true}
        onRequestClose={() => setIsCountryModalOpen(false)}
      >
        <SafeAreaView
          style={styles.countryModalSafeArea}
          edges={["top", "bottom"]}
        >
          {/* Modal Header */}
          <View style={styles.countryModalHeader}>
            <Text style={styles.countryModalTitle}>Select Issuing Country</Text>
            <TouchableOpacity
              style={styles.countryModalCloseBtn}
              onPress={() => setIsCountryModalOpen(false)}
            >
              <X size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Search Input */}
          <View style={styles.countrySearchWrap}>
            <Search size={16} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.countrySearchInput}
              placeholder="Search country..."
              placeholderTextColor="#94A3B8"
              value={countrySearchQuery}
              onChangeText={setCountrySearchQuery}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          {/* Country List */}
          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            renderItem={({ item: c }) => {
              const isSelected = c.code === country.code;
              return (
                <TouchableOpacity
                  key={c.code}
                  style={[
                    styles.countryItemRow,
                    isSelected && styles.countryItemRowSelected,
                  ]}
                  onPress={() => {
                    setCountry(c);
                    setIsCountryModalOpen(false);
                    setCountrySearchQuery("");
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.countryItemFlag}>{c.flag}</Text>
                  <Text
                    style={[
                      styles.countryItemName,
                      isSelected && styles.countryItemNameSelected,
                    ]}
                  >
                    {c.name}
                  </Text>
                  {isSelected && <Check size={18} color={colors.accent} />}
                </TouchableOpacity>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  </>
);
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    ...typography.subtitle1,
    color: colors.text,
    fontFamily: FONT_BOLD,
    fontSize: 16,
  },
  headerSubtitle: {
    ...typography.caption,
    color: "#64748B",
    fontSize: 11,
  },
  headerRightBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  headerRightBadgeText: {
    ...typography.caption,
    color: "#10B981",
    fontFamily: FONT_BOLD,
    fontSize: 11,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  infoBanner: {
    flexDirection: "row",
    backgroundColor: "rgba(2, 132, 199, 0.08)",
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: "rgba(2, 132, 199, 0.2)",
  },
  infoBannerIcon: {
    marginRight: spacing.md,
    marginTop: 2,
  },
  infoBannerTitle: {
    ...typography.subtitle2,
    color: "#0369A1",
    fontFamily: FONT_BOLD,
    marginBottom: 2,
  },
  infoBannerText: {
    ...typography.caption,
    color: "#475569",
    lineHeight: 18,
  },
  sectionLabel: {
    ...typography.caption,
    color: "#475569",
    fontFamily: FONT_BOLD,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  docTypeGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  docTypeCard: {
    width: "31%",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    position: "relative",
    ...shadows.sm,
  },
  docTypeCardActive: {
    borderColor: colors.accent,
    backgroundColor: "rgba(2, 132, 199, 0.04)",
  },
  docTypeIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  docTypeIconCircleActive: {
    backgroundColor: "rgba(2, 132, 199, 0.12)",
  },
  docTypeTitle: {
    ...typography.caption,
    color: colors.text,
    fontFamily: FONT_BOLD,
    fontSize: 12,
    textAlign: "center",
  },
  docTypeTitleActive: {
    color: colors.accent,
  },
  docTypeDesc: {
    ...typography.caption,
    color: "#94A3B8",
    fontSize: 10,
    marginTop: 2,
  },
  docTypeCheckBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  countrySelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginBottom: spacing.md,
  },
  countrySelectorLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  countryFlag: {
    fontSize: 20,
    marginRight: 10,
  },
  countryName: {
    ...typography.body1,
    color: colors.text,
    fontFamily: FONT_BOLD,
  },
  inputContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  textInput: {
    ...typography.body1,
    color: colors.text,
    fontFamily: FONT_BOLD,
    paddingVertical: 14,
    fontSize: 15,
  },
  uploadOptionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  uploadOptionBtn: {
    width: "31%",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    paddingVertical: 16,
    paddingHorizontal: 6,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
    ...shadows.sm,
  },
  uploadOptionIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  uploadOptionTitle: {
    ...typography.caption,
    color: colors.text,
    fontFamily: FONT_BOLD,
    fontSize: 12,
    textAlign: "center",
  },
  uploadOptionSubtitle: {
    ...typography.caption,
    color: "#94A3B8",
    fontSize: 10,
    marginTop: 2,
  },
  previewCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  pdfPreviewWrap: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  pdfInfoWrap: {
    marginLeft: 12,
    flex: 1,
  },
  pdfFileName: {
    ...typography.subtitle2,
    color: colors.text,
    fontFamily: FONT_BOLD,
  },
  pdfFileSize: {
    ...typography.caption,
    color: "#64748B",
    marginTop: 2,
  },
  imagePreviewWrap: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  imagePreviewThumbnail: {
    width: 54,
    height: 54,
    borderRadius: radius.sm,
    backgroundColor: "#F1F5F9",
  },
  imageInfoWrap: {
    marginLeft: 12,
    flex: 1,
  },
  imageFileName: {
    ...typography.subtitle2,
    color: colors.text,
    fontFamily: FONT_BOLD,
  },
  imageFileSize: {
    ...typography.caption,
    color: "#64748B",
    marginTop: 2,
  },
  removeFileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  errorBanner: {
    flexDirection: "row",
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.25)",
  },
  errorIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  errorTitle: {
    ...typography.subtitle2,
    color: "#DC2626",
    fontFamily: FONT_BOLD,
    marginBottom: 2,
  },
  errorText: {
    ...typography.caption,
    color: "#991B1B",
    lineHeight: 18,
  },
  assessingBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(2, 132, 199, 0.08)",
    paddingVertical: 12,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  assessingText: {
    ...typography.caption,
    color: colors.accent,
    fontFamily: FONT_BOLD,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingVertical: 16,
    marginTop: spacing.md,
    ...shadows.md,
  },
  submitButtonDisabled: {
    backgroundColor: "#94A3B8",
    opacity: 0.6,
  },
  submitButtonText: {
    ...typography.subtitle1,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
    fontSize: 16,
  },

  // Country Picker Modal
  countryModalSafeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: spacing.lg,
  },
  countryModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing.sm,
    marginBottom: spacing.md,
  },
  countryModalTitle: {
    ...typography.heading3,
    color: colors.text,
    fontFamily: FONT_BOLD,
  },
  countryModalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  countrySearchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  countrySearchInput: {
    flex: 1,
    paddingVertical: 10,
    ...typography.body2,
    color: colors.text,
  },
  countryItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  countryItemRowSelected: {
    backgroundColor: "rgba(2, 132, 199, 0.05)",
  },
  countryItemFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  countryItemName: {
    flex: 1,
    ...typography.body1,
    color: colors.text,
    fontFamily: FONT_REGULAR,
  },
  countryItemNameSelected: {
    fontFamily: FONT_BOLD,
    color: colors.accent,
  },
});
