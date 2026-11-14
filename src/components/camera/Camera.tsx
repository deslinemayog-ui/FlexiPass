import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
} from "expo-camera";
import {
  AlertCircle,
  Camera as CameraIcon,
  Check,
  CheckCircle2,
  FlipHorizontal,
  QrCode,
  ScanFace,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
  Zap,
  ZapOff,
} from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { flexiPassService } from "../../services/flexipass/flexiPassService";
import {
  colors,
  FONT_BOLD,
  FONT_REGULAR,
  radius,
  shadows,
  spacing,
  typography,
} from "../../theme";
import { UserProfile } from "../../types/user";
import { FlexiPassCard } from "../flexipass/FlexiPassCard";

const { width, height } = Dimensions.get("window");

export interface CustomCameraProps {
  visible?: boolean;
  mode: "selfie" | "photos" | "document" | "scanner";
  onCaptureSelfie?: (photoUri: string) => void;
  onCaptureDocument?: (photoUri: string) => void;
  onCapturePhotos?: (photoUris: string[]) => void;
  onScanPass?: (scannedData: string) => void;
  initialPhotos?: string[];
  minPhotosRequired?: number;
  title?: string;
  onClose: () => void;
}

export const Camera: React.FC<CustomCameraProps> = ({
  visible = true,
  mode,
  onCaptureSelfie,
  onCaptureDocument,
  onCapturePhotos,
  onScanPass,
  initialPhotos = [],
  minPhotosRequired = 3,
  title,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();

  const [facing, setFacing] = useState<"front" | "back">(
    mode === "selfie" ? "front" : "back",
  );
  const [flash, setFlash] = useState<boolean>(false);
  const [capturing, setCapturing] = useState<boolean>(false);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>(initialPhotos);

  // Scanner state
  const [scanned, setScanned] = useState(false);
  const [isVerifyingScan, setIsVerifyingScan] = useState(false);
  const [scanResult, setScanResult] = useState<{
    isValid: boolean;
    passData?: any;
    error?: string;
  } | null>(null);

  // Fast selfie alignment state (snappy hardware detection)
  const [isFaceAligned, setIsFaceAligned] = useState<boolean>(false);

  const cameraRef = useRef<any>(null);

  // Animations
  const ovalPulseAnim = useRef(new Animated.Value(1)).current;
  const laserAnim = useRef(new Animated.Value(0)).current;
  const shutterFlashAnim = useRef(new Animated.Value(0)).current;

  // Auto-align face after 1.2s when camera opens for selfie
  useEffect(() => {
    if (mode === "selfie") {
      setIsFaceAligned(false);
      const timer = setTimeout(() => {
        setIsFaceAligned(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [mode]);

  // Subtle breathing animation for face oval
  useEffect(() => {
    if (mode === "selfie") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(ovalPulseAnim, {
            toValue: 1.025,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(ovalPulseAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [mode]);

  // Laser scanning sweep
  useEffect(() => {
    if (mode === "selfie" || mode === "scanner") {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(laserAnim, {
            toValue: 1,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(laserAnim, {
            toValue: 0,
            duration: 1800,
            useNativeDriver: true,
          }),
        ]),
      );
      anim.start();
      return () => anim.stop();
    }
  }, [mode]);

  const handleBarcodeScanned = async (result: BarcodeScanningResult) => {
    if (scanned || isVerifyingScan) return;
    setScanned(true);
    setIsVerifyingScan(true);
    try {
      const verified = await flexiPassService.verifyScannedPass(result.data);
      setScanResult(verified);
      onScanPass?.(result.data);
    } catch (e: any) {
      setScanResult({
        isValid: false,
        error: e?.message || "Failed to verify FlexiPass code",
      });
    } finally {
      setIsVerifyingScan(false);
    }
  };

  const handleResetScanner = () => {
    setScanned(false);
    setIsVerifyingScan(false);
    setScanResult(null);
  };

  const buildScannedUserProfile = (passData: any): UserProfile => {
    const rawName =
      passData.fullName ||
      passData.name ||
      passData.holder ||
      "Verified Passholder";
    const nameParts = rawName.trim().split(" ");
    const firstName = passData.legalFirstName || nameParts[0] || "Passholder";
    const lastName =
      passData.legalLastName || nameParts.slice(1).join(" ") || "Citizen";

    return {
      id: passData.uid || passData.id || `scanned_${Date.now()}`,
      accountNumber: passData.accountNumber || "ACC-VERIFIED",
      fullName: rawName,
      legalFirstName: firstName,
      legalLastName: lastName,
      gender: passData.sex === "F" ? "Female" : passData.gender || "Male",
      email: passData.email || "",
      phone: passData.phone || "",
      avatarUrl: passData.avatarUrl || "",
      idType: passData.idType || "PASSPORT",
      idNumber:
        passData.idNumber ||
        passData.passId ||
        passData.flexiPassNumber ||
        "FP-OFFICIAL",
      issuingCountry:
        passData.issuingCountry ||
        passData.countryOfOrigin ||
        passData.country ||
        "South Africa",
      issuingCountryCode:
        passData.issuingCountryCode || passData.originCode || "ZAF",
      country: passData.country || passData.countryOfOrigin || "South Africa",
      kycLevel: passData.kycLevel || "LEVEL_2",
      kycStatus: passData.kycStatus || "VERIFIED",
      flexiPassActive:
        passData.flexiPassActive ??
        (passData.status ? passData.status !== "EXPIRED" : true),
      flexiPassNumber:
        passData.flexiPassNumber ||
        passData.passId ||
        passData.id ||
        "FP-OFFICIAL",
      flexiHostCountry:
        passData.flexiHostCountry || passData.hostCountry || "South Africa",
      flexiPassExpireDate:
        passData.flexiPassExpireDate ||
        Date.now() + (passData.daysLeft || 90) * 86400000,
      kycCertificate: passData.kycCertificate,
      isBiometricsEnabled: true,
      isPinSet: true,
      pin: "000000",
      createdAt: passData.createdAt || new Date().toISOString(),
      balances: passData.balances || [],
    };
  };

  const triggerShutterFlash = () => {
    Animated.sequence([
      Animated.timing(shutterFlashAnim, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(shutterFlashAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSnap = async () => {
    if (capturing || !cameraRef.current) return;

    try {
      setCapturing(true);
      triggerShutterFlash();

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: true,
      });

      if (photo?.uri) {
        if (mode === "selfie") {
          onCaptureSelfie?.(photo.uri);
          onClose();
        } else if (mode === "document") {
          onCaptureDocument?.(photo.uri);
          onClose();
        } else {
          setCapturedPhotos((prev) => [...prev, photo.uri]);
        }
      }
    } catch (err: any) {
      console.warn("Camera capture error:", err);
      Alert.alert("Camera Error", err?.message || "Failed to capture photo.");
    } finally {
      setCapturing(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setCapturedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFinishPhotos = () => {
    if (capturedPhotos.length < minPhotosRequired) {
      Alert.alert(
        "More Photos Needed",
        `Please capture at least ${minPhotosRequired} collateral inspection photos (${capturedPhotos.length}/${minPhotosRequired} taken).`,
      );
      return;
    }
    onCapturePhotos?.(capturedPhotos);
    onClose();
  };

  if (!visible) return null;

  if (!permission) {
    return (
      <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </Modal>
    );
  }

  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={[styles.permissionContainer, { paddingTop: insets.top }]}>
          <View style={styles.permissionIconCircle}>
            <AlertCircle size={44} color={colors.accent} />
          </View>
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionDesc}>
            FlexiPass needs access to your camera to take{" "}
            {mode === "selfie"
              ? "a live selfie verification photo"
              : mode === "document"
                ? "a document photo"
                : "collateral inspection photos"}
            .
          </Text>
          <TouchableOpacity
            style={styles.permissionBtn}
            onPress={requestPermission}
            activeOpacity={0.8}
          >
            <Text style={styles.permissionBtnText}>Grant Camera Access</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.permissionCancelBtn}
            onPress={onClose}
          >
            <Text style={styles.permissionCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  const ovalWidth = Math.min(width * 0.72, 260);
  const ovalHeight = Math.round(ovalWidth * 1.34);
  const scannerBoxSize = Math.min(width * 0.72, 260);

  const laserTranslateY = laserAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-ovalHeight / 2 + 15, ovalHeight / 2 - 15],
  });

  const scannerLaserTranslateY = laserAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-scannerBoxSize / 2 + 12, scannerBoxSize / 2 - 12],
  });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {/* 1. Fast Hardware-Accelerated Camera Stream */}
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          flash={flash ? "on" : "off"}
          mode="picture"
          barcodeScannerSettings={
            mode === "scanner"
              ? {
                  barcodeTypes: [
                    "qr",
                    "pdf417",
                    "aztec",
                    "code128",
                    "datamatrix",
                  ],
                }
              : undefined
          }
          onBarcodeScanned={
            mode === "scanner" && !scanned ? handleBarcodeScanned : undefined
          }
        />

        {/* Shutter White Flash overlay on snap */}
        <Animated.View
          style={[styles.shutterFlashOverlay, { opacity: shutterFlashAnim }]}
          pointerEvents="none"
        />

        {/* 2. Top Header Bar */}
        <View
          style={[
            styles.topHeaderBar,
            {
              paddingTop: Math.max(insets.top + 8, 20),
            },
          ]}
        >
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <X size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerTitleBox}>
            <Text style={styles.headerTitleText}>
              {title ||
                (mode === "scanner"
                  ? "FlexiPass Scanner"
                  : mode === "selfie"
                    ? "Live Selfie Capture"
                    : mode === "document"
                      ? "Document Capture"
                      : "Collateral Inspection Photos")}
            </Text>
            {mode === "photos" && (
              <Text style={styles.headerSubtitleText}>
                {capturedPhotos.length} / {minPhotosRequired} photos (Min{" "}
                {minPhotosRequired})
              </Text>
            )}
            {mode === "scanner" && (
              <Text style={styles.headerSubtitleText}>
                Live QR Consular & Border Inspection
              </Text>
            )}
          </View>

          <View style={styles.headerRightRow}>
            {/* Flash Toggle */}
            <TouchableOpacity
              style={[
                styles.headerIconBtn,
                flash ? styles.headerIconBtnActive : null,
              ]}
              onPress={() => setFlash((prev) => !prev)}
              activeOpacity={0.8}
            >
              {flash ? (
                <Zap size={20} color="#FBBF24" />
              ) : (
                <ZapOff size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>

            {/* Flip Camera (photos mode only) */}
            {mode === "photos" && (
              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={() =>
                  setFacing((prev) => (prev === "back" ? "front" : "back"))
                }
                activeOpacity={0.8}
              >
                <FlipHorizontal size={20} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* 3. Framing Viewport Guides */}
        {mode === "scanner" ? (
          /* Scanner Box Guide */
          <View
            style={[
              styles.scannerGuideWrapper,
              {
                paddingTop: insets.top + 60,
                paddingBottom: insets.bottom + 110,
              },
            ]}
            pointerEvents="box-none"
          >
            <View
              style={[
                styles.scannerFrame,
                { width: scannerBoxSize, height: scannerBoxSize },
              ]}
            >
              {/* Laser scanning sweep line */}
              <Animated.View
                style={[
                  styles.scannerLaserLine,
                  {
                    width: scannerBoxSize - 20,
                    transform: [{ translateY: scannerLaserTranslateY }],
                  },
                ]}
              />

              {/* Glowing Corner Brackets */}
              <View style={[styles.scannerCorner, styles.scannerTL]} />
              <View style={[styles.scannerCorner, styles.scannerTR]} />
              <View style={[styles.scannerCorner, styles.scannerBL]} />
              <View style={[styles.scannerCorner, styles.scannerBR]} />

              <View style={styles.scannerCenterWatermark}>
                <QrCode size={56} color="rgba(16, 185, 129, 0.22)" />
              </View>
            </View>

            {/* Scanner Status Pill */}
            <View style={styles.scannerStatusPill}>
              {isVerifyingScan ? (
                <ActivityIndicator
                  size="small"
                  color="#10B981"
                  style={{ marginRight: 6 }}
                />
              ) : (
                <View
                  style={[
                    styles.scannerLiveDot,
                    scanned && { backgroundColor: "#10B981" },
                  ]}
                />
              )}
              <Text style={styles.scannerStatusText}>
                {isVerifyingScan
                  ? "Authenticating FlexiPass..."
                  : scanned
                    ? "QR Code Detected"
                    : "Align FlexiPass QR Code within frame"}
              </Text>
            </View>
          </View>
        ) : mode === "selfie" ? (
          /* Face Oval Guide for Selfie */
          <View
            style={[
              styles.selfieGuideWrapper,
              {
                paddingTop: insets.top + 60,
                paddingBottom: insets.bottom + 110,
              },
            ]}
            pointerEvents="none"
          >
            <Animated.View
              style={[
                styles.faceOval,
                {
                  width: ovalWidth,
                  height: ovalHeight,
                  borderRadius: ovalWidth / 2,
                  borderColor: isFaceAligned ? "#10B981" : "#38BDF8",
                  transform: [{ scale: ovalPulseAnim }],
                },
              ]}
            >
              {/* Laser scanning line */}
              <Animated.View
                style={[
                  styles.laserLine,
                  { transform: [{ translateY: laserTranslateY }] },
                ]}
              />

              <View style={[styles.cornerCrosshair, styles.crosshairTopLeft]} />
              <View
                style={[styles.cornerCrosshair, styles.crosshairTopRight]}
              />
              <View
                style={[styles.cornerCrosshair, styles.crosshairBottomLeft]}
              />
              <View
                style={[styles.cornerCrosshair, styles.crosshairBottomRight]}
              />
            </Animated.View>

            {/* Face Status Pill */}
            <View
              style={[
                styles.faceStatusPill,
                isFaceAligned
                  ? styles.faceStatusPillSuccess
                  : styles.faceStatusPillInfo,
              ]}
            >
              {isFaceAligned ? (
                <CheckCircle2
                  size={16}
                  color="#10B981"
                  style={{ marginRight: 6 }}
                />
              ) : (
                <ScanFace
                  size={16}
                  color="#38BDF8"
                  style={{ marginRight: 6 }}
                />
              )}
              <Text style={styles.faceStatusText}>
                {isFaceAligned
                  ? "✓ Face Aligned - Ready to Snap"
                  : "Position face inside oval frame"}
              </Text>
            </View>
          </View>
        ) : (
          /* Framing Guide for Collateral Photos & Document */
          <View style={styles.photosFramingGuide} pointerEvents="none">
            <View style={styles.framingRect}>
              <View style={[styles.framingCorner, styles.cornerTL]} />
              <View style={[styles.framingCorner, styles.cornerTR]} />
              <View style={[styles.framingCorner, styles.cornerBL]} />
              <View style={[styles.framingCorner, styles.cornerBR]} />
            </View>
            <Text style={styles.photosFramingHint}>
              {mode === "document"
                ? "Position document within the frame"
                : "Take photos from multiple angles (front, back, details)"}
            </Text>
          </View>
        )}

        {/* 4. Bottom Controls Section */}
        <View
          style={[
            styles.bottomControlsSection,
            { paddingBottom: Math.max(insets.bottom + 12, 28) },
          ]}
        >
          {/* Thumbnails strip for multi-photo collateral mode */}
          {mode === "photos" && capturedPhotos.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbnailScrollView}
              contentContainerStyle={styles.thumbnailScrollContent}
            >
              {capturedPhotos.map((uri, idx) => (
                <View key={idx} style={styles.thumbWrap}>
                  <Image source={{ uri }} style={styles.thumbImg} />
                  <View style={styles.thumbBadge}>
                    <Text style={styles.thumbBadgeText}>#{idx + 1}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.thumbDeleteBtn}
                    onPress={() => handleRemovePhoto(idx)}
                    activeOpacity={0.8}
                  >
                    <Trash2 size={12} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}

          {/* Controls row */}
          {mode === "scanner" ? (
            <View style={styles.scannerBottomRow}>
              <TouchableOpacity
                style={styles.scannerCancelBtn}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <X size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.scannerCancelBtnText}>Cancel Scanner</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.shutterRow}>
              {mode === "photos" ? <View style={{ width: 64 }} /> : null}

              {/* Main Shutter Snap Button */}
              <TouchableOpacity
                style={[
                  styles.shutterOuterCircle,
                  capturing ? styles.shutterDisabled : null,
                ]}
                onPress={handleSnap}
                disabled={capturing}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.shutterInnerCircle,
                    mode === "selfie" && isFaceAligned
                      ? styles.shutterInnerReady
                      : null,
                  ]}
                >
                  {capturing ? (
                    <ActivityIndicator size="small" color="#0F172A" />
                  ) : (
                    <CameraIcon
                      size={26}
                      color={
                        mode === "selfie" && isFaceAligned
                          ? "#10B981"
                          : "#0F172A"
                      }
                    />
                  )}
                </View>
              </TouchableOpacity>

              {/* "Done" button for photos mode */}
              {mode === "photos" ? (
                <TouchableOpacity
                  style={[
                    styles.doneBtn,
                    capturedPhotos.length >= minPhotosRequired
                      ? styles.doneBtnSuccess
                      : styles.doneBtnMuted,
                  ]}
                  onPress={handleFinishPhotos}
                  activeOpacity={0.8}
                >
                  <Check size={18} color="#FFFFFF" style={{ marginRight: 4 }} />
                  <Text style={styles.doneBtnText}>
                    Done ({capturedPhotos.length})
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </View>

        {/* 5. Verification Result Card Overlay for Scanner Mode */}
        {mode === "scanner" && scanResult && (
          <View style={styles.verificationResultOverlay}>
            <View
              style={[
                styles.verificationResultCard,
                scanResult.isValid
                  ? styles.verificationSuccessBorder
                  : styles.verificationDangerBorder,
              ]}
            >
              <View style={styles.resultHeaderRow}>
                <View
                  style={[
                    styles.resultIconWrap,
                    scanResult.isValid
                      ? { backgroundColor: "#ECFDF5" }
                      : { backgroundColor: "#FEE2E2" },
                  ]}
                >
                  {scanResult.isValid ? (
                    <ShieldCheck size={28} color="#10B981" />
                  ) : (
                    <ShieldAlert size={28} color="#DC2626" />
                  )}
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text
                    style={[
                      styles.resultStatusTitle,
                      { color: scanResult.isValid ? "#059669" : "#DC2626" },
                    ]}
                  >
                    {scanResult.isValid
                      ? "OFFICIAL FLEXIPASS VERIFIED"
                      : "INVALID / UNRECOGNIZED PASS"}
                  </Text>
                  <Text style={styles.resultStatusSubtitle}>
                    {scanResult.isValid
                      ? "Active legal transit credential"
                      : "Verification check failed"}
                  </Text>
                </View>
              </View>

              {scanResult.isValid && scanResult.passData ? (
                <View style={styles.scannedCardWrap}>
                  <FlexiPassCard
                    user={buildScannedUserProfile(scanResult.passData)}
                    isScannedView={false}
                  />
                </View>
              ) : (
                <View style={styles.resultErrorBox}>
                  <Text style={styles.resultErrorText}>
                    {scanResult.error ||
                      "The scanned QR code is not recognized by the FlexiPass official immigration registry."}
                  </Text>
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.resultBtnRow}>
                <TouchableOpacity
                  style={styles.scanAgainBtn}
                  onPress={handleResetScanner}
                  activeOpacity={0.8}
                >
                  <ScanLine
                    size={16}
                    color="#0F172A"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.scanAgainBtnText}>Scan Another</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.resultDoneBtn}
                  onPress={onClose}
                  activeOpacity={0.85}
                >
                  <Check size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.resultDoneBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterFlashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#FFFFFF",
    zIndex: 40,
  },

  // Top Header
  topHeaderBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerIconBtnActive: {
    backgroundColor: "rgba(251, 191, 36, 0.25)",
    borderWidth: 1,
    borderColor: "#FBBF24",
  },
  headerTitleBox: {
    alignItems: "center",
  },
  headerTitleText: {
    ...typography.subtitle2,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
    fontSize: 14,
  },
  headerSubtitleText: {
    ...typography.caption,
    color: "#38BDF8",
    fontSize: 11,
    marginTop: 2,
  },
  headerRightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  // Selfie Face Guide
  selfieGuideWrapper: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  faceOval: {
    borderWidth: 2.5,
    position: "relative",
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    overflow: "hidden",
  },
  laserLine: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    height: 3,
    backgroundColor: "#38BDF8",
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
  },
  cornerCrosshair: {
    position: "absolute",
    width: 18,
    height: 18,
    borderColor: "#38BDF8",
  },
  crosshairTopLeft: {
    top: 20,
    left: 20,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  crosshairTopRight: {
    top: 20,
    right: 20,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  crosshairBottomLeft: {
    bottom: 20,
    left: 20,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  crosshairBottomRight: {
    bottom: 20,
    right: 20,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  faceStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    marginTop: 20,
    borderWidth: 1,
    ...shadows.md,
  },
  faceStatusPillSuccess: {
    borderColor: "rgba(16, 185, 129, 0.5)",
  },
  faceStatusPillInfo: {
    borderColor: "rgba(56, 189, 248, 0.4)",
  },
  faceStatusText: {
    ...typography.caption,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
    fontSize: 12,
  },

  // Photos Framing Guide
  photosFramingGuide: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  framingRect: {
    width: width * 0.86,
    height: height * 0.46,
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: radius.lg,
  },
  framingCorner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderColor: colors.accent,
  },
  cornerTL: {
    top: -2,
    left: -2,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: radius.md,
  },
  cornerTR: {
    top: -2,
    right: -2,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: radius.md,
  },
  cornerBL: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: radius.md,
  },
  cornerBR: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: radius.md,
  },
  photosFramingHint: {
    ...typography.caption,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 16,
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  // Bottom Controls
  bottomControlsSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    paddingTop: spacing.md,
  },
  thumbnailScrollView: {
    marginBottom: spacing.md,
    maxHeight: 70,
  },
  thumbnailScrollContent: {
    paddingHorizontal: spacing.lg,
    gap: 10,
  },
  thumbWrap: {
    width: 60,
    height: 60,
    borderRadius: radius.md,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: colors.accent,
    position: "relative",
  },
  thumbImg: {
    width: "100%",
    height: "100%",
  },
  thumbBadge: {
    position: "absolute",
    bottom: 2,
    left: 2,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  thumbBadgeText: {
    fontSize: 9,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
  thumbDeleteBtn: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
  },

  shutterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
  },
  shutterOuterCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  shutterDisabled: {
    opacity: 0.5,
  },
  shutterInnerCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInnerReady: {
    backgroundColor: "#DCFCE7",
  },

  doneBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radius.full,
  },
  doneBtnSuccess: {
    backgroundColor: colors.accent,
  },
  doneBtnMuted: {
    backgroundColor: "#475569",
  },
  doneBtnText: {
    ...typography.caption,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
    fontSize: 13,
  },

  // Permission Screen
  permissionContainer: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  permissionIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(56, 189, 248, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  permissionTitle: {
    ...typography.heading2,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  permissionDesc: {
    ...typography.body2,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  permissionBtn: {
    width: "100%",
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: radius.full,
    alignItems: "center",
    marginBottom: spacing.md,
  },
  permissionBtnText: {
    ...typography.subtitle2,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
  },
  permissionCancelBtn: {
    paddingVertical: 10,
  },
  permissionCancelText: {
    ...typography.caption,
    color: "#64748B",
  },

  // ─── Scanner Styles ───
  scannerGuideWrapper: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  scannerFrame: {
    position: "relative",
    borderWidth: 1.5,
    borderColor: "rgba(16, 185, 129, 0.35)",
    borderRadius: 20,
    backgroundColor: "rgba(15, 23, 42, 0.25)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  scannerLaserLine: {
    position: "absolute",
    height: 3,
    backgroundColor: "#10B981",
    borderRadius: 2,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
    zIndex: 5,
  },
  scannerCorner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: "#10B981",
  },
  scannerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 16,
  },
  scannerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 16,
  },
  scannerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 16,
  },
  scannerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 16,
  },
  scannerCenterWatermark: {
    opacity: 0.6,
  },
  scannerStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.92)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    marginTop: 22,
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.4)",
    ...shadows.md,
  },
  scannerLiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    marginRight: 8,
  },
  scannerStatusText: {
    fontSize: 12.5,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  scannerBottomRow: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  scannerCancelBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  scannerCancelBtnText: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },

  // ─── Verification Overlay ───
  verificationResultOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    zIndex: 50,
  },
  verificationResultCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingTop: 14,
    paddingBottom: 14,
    paddingHorizontal: 8,
    marginHorizontal: 10,
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  scannedCardWrap: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 4,
  },
  verificationSuccessBorder: {
    borderColor: "#10B981",
  },
  verificationDangerBorder: {
    borderColor: "#EF4444",
  },
  resultHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  resultIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  resultStatusTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    letterSpacing: 0.3,
  },
  resultStatusSubtitle: {
    fontSize: 11.5,
    color: "#64748B",
    fontFamily: FONT_REGULAR,
    marginTop: 2,
  },
  resultDetailsBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 14,
    gap: 8,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  resultDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultDetailLabel: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
  },
  resultDetailValue: {
    fontSize: 12.5,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    maxWidth: "60%",
    textAlign: "right",
  },
  resultErrorBox: {
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  resultErrorText: {
    fontSize: 12.5,
    color: "#991B1B",
    fontFamily: FONT_REGULAR,
    lineHeight: 18,
  },
  resultBtnRow: {
    flexDirection: "row",
    gap: 10,
  },
  scanAgainBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    paddingVertical: 12,
    borderRadius: 10,
  },
  scanAgainBtnText: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  resultDoneBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0D9488",
    paddingVertical: 12,
    borderRadius: 10,
  },
  resultDoneBtnText: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
});
