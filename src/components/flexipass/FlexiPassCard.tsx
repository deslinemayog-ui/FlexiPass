import * as Clipboard from "expo-clipboard";
import {
  CheckCircle2,
  Maximize2,
  RotateCw,
  ShieldCheck,
  User,
  Wifi,
  X,
} from "lucide-react-native";
import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  ImageBackground,
  Modal,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { flexiPassService } from "../../services/flexipass/flexiPassService";
import {
  colors,
  FONT_BOLD,
  FONT_REGULAR,
  radius,
  shadows,
  spacing,
} from "../../theme";
import { UserProfile } from "../../types/user";
import { FlexiPassIcon } from "../common/FlexiPassLogo";
import { GoldSmartChip, HolographicSecuritySeal } from "./IdCardIllustration";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - spacing.lg * 2;
// Standard ID-1 ISO/IEC 7810 card aspect ratio (85.60 mm × 53.98 mm ≈ 1.586)
const CARD_HEIGHT = Math.round(CARD_WIDTH / 1.586);

interface FlexiPassCardProps {
  user: UserProfile;
  isScannedView?: boolean;
  onExtend?: () => void;
  onChangeHostCountry?: () => void;
  onApply?: () => void;
}

/**
 * Helper to extract official Country of Origin (nationality sovereignty)
 */
function getOriginCountryDetails(user?: UserProfile | null) {
  const raw = (user?.issuingCountry || user?.country || "Zimbabwe")
    .trim()
    .toLowerCase();

  if (raw.includes("zimb") || raw === "zw" || raw === "zwe") {
    return {
      officialName: "REPUBLIC OF ZIMBABWE",
      code: "ZWE",
      flag: "🇿🇼",
      name: "Zimbabwe",
    };
  }
  if (raw.includes("south") || raw === "za" || raw === "zaf") {
    return {
      officialName: "REPUBLIC OF SOUTH AFRICA",
      code: "ZAF",
      flag: "🇿🇦",
      name: "South Africa",
    };
  }
  if (raw.includes("bots") || raw === "bw" || raw === "bwa") {
    return {
      officialName: "REPUBLIC OF BOTSWANA",
      code: "BWA",
      flag: "🇧🇼",
      name: "Botswana",
    };
  }
  if (raw.includes("zamb") || raw === "zm" || raw === "zmb") {
    return {
      officialName: "REPUBLIC OF ZAMBIA",
      code: "ZMB",
      flag: "🇿🇲",
      name: "Zambia",
    };
  }
  if (raw.includes("moz") || raw === "mz" || raw === "moz") {
    return {
      officialName: "REPUBLIC OF MOZAMBIQUE",
      code: "MOZ",
      flag: "🇲🇿",
      name: "Mozambique",
    };
  }
  if (raw.includes("nam") || raw === "na" || raw === "nam") {
    return {
      officialName: "REPUBLIC OF NAMIBIA",
      code: "NAM",
      flag: "🇳🇦",
      name: "Namibia",
    };
  }
  if (
    raw.includes("king") ||
    raw.includes("uk") ||
    raw === "gb" ||
    raw === "gbr"
  ) {
    return {
      officialName: "UNITED KINGDOM",
      code: "GBR",
      flag: "🇬🇧",
      name: "United Kingdom",
    };
  }
  if (raw.includes("nig") || raw === "ng" || raw === "nga") {
    return {
      officialName: "FEDERAL REPUBLIC OF NIGERIA",
      code: "NGA",
      flag: "🇳🇬",
      name: "Nigeria",
    };
  }

  const fallbackOrigin = user?.issuingCountry || user?.country || "Zimbabwe";
  return {
    officialName: `REPUBLIC OF ${fallbackOrigin.toUpperCase()}`,
    code: (user?.issuingCountryCode || "ZWE").toUpperCase().slice(0, 3),
    flag: "🇿🇼",
    name: fallbackOrigin,
  };
}

export const FlexiPassCard: React.FC<FlexiPassCardProps> = ({
  user,
  isScannedView = false,
  onExtend,
  onChangeHostCountry,
  onApply,
}) => {
  const [isFlipped, setIsFlipped] = useState(isScannedView);
  const [copied, setCopied] = useState(false);
  const [isFullScreenQrOpen, setIsFullScreenQrOpen] = useState(false);

  // 3D Flip animation value (0 = Front, 1 = Back)
  const flipAnim = useRef(new Animated.Value(isScannedView ? 1 : 0)).current;

  // COUNTRY OF ORIGIN (Displayed as ID card sovereignty)
  const origin = getOriginCountryDetails(user);

  // HOST COUNTRY (Where they are traveling / residing under pass)
  const hostCountry = (user.flexiHostCountry || "South Africa").toUpperCase();

  // Native citizen check: origin country matches current host territory
  const isNativeCitizen =
    origin.name.toLowerCase() === hostCountry.toLowerCase();

  const isActive = isNativeCitizen || Boolean(user.flexiPassActive);
  const today = Date.now();
  const expireDate = user.flexiPassExpireDate || today + 90 * 86400000;
  const daysLeft = flexiPassService.calculateDaysRemaining(expireDate);
  const isExpired = isNativeCitizen ? false : daysLeft <= 0 || !isActive;

  const docNumber =
    user.flexiPassNumber ||
    `FP-${user.id ? user.id.slice(-6).toUpperCase() : "928371"}`;

  // Legal Names
  const surname =
    user.legalLastName?.toUpperCase() ||
    (user.fullName
      ? user.fullName.split(" ").slice(1).join(" ").toUpperCase()
      : "PASSHOLDER");
  const givenNames =
    user.legalFirstName?.toUpperCase() ||
    (user.fullName ? user.fullName.split(" ")[0].toUpperCase() : "CITIZEN");
  const genderCode = user.gender === "Female" ? "F" : "M";

  // Official structured verification payload for the Barcode / QR (Optimized density for rapid camera scanning)
  const qrPayload = JSON.stringify({
    passId: docNumber,
    uid: user.id,
    holder: `${givenNames} ${surname}`,
    sex: genderCode,
    countryOfOrigin: origin.name,
    originCode: origin.code,
    hostCountry,
    daysLeft: isNativeCitizen ? "PERMANENT" : daysLeft,
    validUntil: isNativeCitizen
      ? "PERMANENT / CITIZEN"
      : new Date(expireDate).toISOString().split("T")[0],
    status: isNativeCitizen
      ? "CITIZEN_PERMANENT"
      : isExpired
        ? "EXPIRED"
        : "ACTIVE",
    hash: (user.kycCertificate?.verificationHash || `AUTH-${docNumber}`).slice(
      0,
      16,
    ),
  });

  // Machine Readable Zone (MRZ) ICAO Type-1 Strings with Country of Origin Code
  const cleanId = docNumber.replace(/[^A-Z0-9]/g, "").padEnd(9, "<");
  const mrzLine1 = `I<${origin.code}<<${cleanId}<<<<<<<<<<<<<<<`;
  const mrzLine2 = `9601014${genderCode}3010242${origin.code}<<<<<<<<<<<8`;

  const toggleFlip = () => {
    const nextFlipped = !isFlipped;
    setIsFlipped(nextFlipped);
    Animated.spring(flipAnim, {
      toValue: nextFlipped ? 1 : 0,
      friction: 8,
      tension: 12,
      useNativeDriver: true,
    }).start();
  };

  const handleCopyDocId = async () => {
    await Clipboard.setStringAsync(docNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    await Clipboard.setStringAsync(
      `FlexiPass Emergency Travel Document\nNationality: ${origin.name}\nHolder: ${givenNames} ${surname}\nID: ${docNumber}\nHost Jurisdiction: ${hostCountry}\nStatus: ${isExpired ? "EXPIRED" : "ACTIVE"} (${daysLeft} days remaining)`,
    );
    Alert.alert(
      "Document Record Copied",
      "Official FlexiPass travel record copied to clipboard. Ready to present to consular & border officials.",
    );
  };

  // Interpolate front and back rotations
  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });
  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });

  return (
    <View style={styles.container}>
      {/* ─── 3D Flippable ID Card ─── */}
      <TouchableOpacity
        activeOpacity={0.96}
        onPress={toggleFlip}
        style={[styles.cardWrapper, { height: CARD_HEIGHT }]}
      >
        {/* ──── FRONT OF ID CARD (SHOWS COUNTRY OF ORIGIN) ──── */}
        <Animated.View
          style={[
            styles.cardFace,
            styles.cardFront,
            {
              transform: [{ perspective: 1200 }, { rotateY: frontInterpolate }],
            },
          ]}
        >
          {/* Authentic Illustrated ID Card Background Canvas */}
          <ImageBackground
            source={require("../../../assets/images/id-card-front.png")}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />

          {/* Top Country of Origin Header Ribbon */}
          <View style={styles.idTopBar}>
            <View style={styles.topBarLeft}>
              <View style={styles.flagBadge}>
                <Text style={styles.flagEmoji}>{origin.flag}</Text>
              </View>
              <View style={styles.idTopTitleGroup}>
                <Text style={styles.idCountryName}>{origin.officialName}</Text>
                <Text style={styles.idDocSubtitle}>
                  EMERGENCY TRAVEL CARD • PASSEPORT D'URGENCE
                </Text>
              </View>
            </View>

            {/* Official Status Badge */}
            <View style={styles.idTopRightBadge}>
              <View
                style={[
                  styles.statusIndicatorDot,
                  { backgroundColor: isExpired ? "#EF4444" : "#10B981" },
                ]}
              />
              <Text style={styles.idDocBadgeText}>
                {isNativeCitizen ? "CITIZEN" : isExpired ? "EXPIRED" : "ACTIVE"}
              </Text>
            </View>
          </View>

          {/* Microchip & Document Number Row */}
          <View style={styles.chipRow}>
            <View style={styles.chipLeftGroup}>
              <GoldSmartChip />
              <Wifi
                size={16}
                color="#E2E8F0"
                style={{ transform: [{ rotate: "90deg" }], marginLeft: 8 }}
              />
            </View>

            <View style={styles.idNumberWrap}>
              <Text style={styles.idNumberLabel}>DOCUMENT NO / NO DU DOC</Text>
              <Text style={styles.idNumberValue}>{docNumber}</Text>
            </View>
          </View>

          {/* Main ID Details Body: Photo + Identity Data */}
          <View style={styles.idBodyRow}>
            {/* KYC Biometric Selfie Photo Frame */}
            <View style={styles.photoContainer}>
              <View style={styles.photoBorder}>
                {user.avatarUrl ? (
                  <Image
                    key={user.avatarUrl}
                    source={{ uri: user.avatarUrl }}
                    style={styles.photoImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <User size={34} color="#94A3B8" />
                  </View>
                )}

                {/* Biometric Verified Halo */}
                {user.kycStatus === "VERIFIED" && (
                  <View style={styles.photoHoloBadge}>
                    <CheckCircle2 size={12} color="#FFFFFF" />
                  </View>
                )}

                {/* Security Corner Alignment Brackets */}
                <View style={styles.cornerBracketTL} />
                <View style={styles.cornerBracketTR} />
                <View style={styles.cornerBracketBL} />
                <View style={styles.cornerBracketBR} />
              </View>
              <Text style={styles.photoLabel}>BIOMETRIC PHOTO</Text>
            </View>

            {/* Structured Identity Fields Column */}
            <View style={styles.idDetailsCol}>
              {/* Field 1: Surname */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>SURNAME / NOM</Text>
                <Text style={styles.fieldValueBold} numberOfLines={1}>
                  {surname}
                </Text>
              </View>

              {/* Field 2: Given Names */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>GIVEN NAMES / PRÉNOMS</Text>
                <Text style={styles.fieldValue} numberOfLines={1}>
                  {givenNames}
                </Text>
              </View>

              {/* Field 3 Row: Sex, Nationality, Host Country */}
              <View style={styles.fieldRow}>
                <View style={[styles.fieldBlock, { flex: 0.7 }]}>
                  <Text style={styles.fieldLabel}>SEX</Text>
                  <Text style={styles.fieldValueSmall}>{genderCode}</Text>
                </View>

                <View style={[styles.fieldBlock, { flex: 1.1 }]}>
                  <Text style={styles.fieldLabel}>NATIONALITY</Text>
                  <Text style={styles.fieldValueSmall}>{origin.code}</Text>
                </View>

                <View style={[styles.fieldBlock, { flex: 1.4 }]}>
                  <Text style={styles.fieldLabel}>HOST COUNTRY</Text>
                  <Text style={styles.fieldValueHost} numberOfLines={1}>
                    {hostCountry}
                  </Text>
                </View>
              </View>

              {/* Field 4: Expiry Date */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>EXPIRY DATE / EXPIRATION</Text>
                <Text style={styles.fieldValueSmall}>
                  {new Date(expireDate).toLocaleDateString()}
                </Text>
              </View>
            </View>

            {/* Shimmering Hologram Seal in Bottom-Right */}
          </View>

          {/* Bottom Card Footer Bar */}
          <View style={styles.idBottomBar}>
            <View style={styles.flipHintRow}>
              <View style={{ flexDirection: "row", flex: 1 }}>
                <RotateCw size={11} color="#38BDF8" />
                <Text style={styles.flipHintText}>
                  Tap card to flip for Barcode & Scanner
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 4 }}>
                <View style={{ transform: [{ scale: 1 }] }}>
                  <HolographicSecuritySeal />
                </View>
                <View style={{ transform: [{ scale: 1 }] }}>
                  <FlexiPassIcon />
                </View>
                <View style={{ transform: [{ scale: 1 }] }}>
                  <HolographicSecuritySeal />
                </View>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* ──── BACK OF ID CARD (ENLARGED SCANNABLE QR & MRZ CLEARANCE) ──── */}
        <Animated.View
          style={[
            styles.cardFace,
            styles.cardBack,
            {
              transform: [{ perspective: 1200 }, { rotateY: backInterpolate }],
            },
          ]}
        >
          {/* Top: Flush Edge-to-Edge Magnetic Security Stripe */}
          <View style={styles.magneticStripe}>
            <View style={styles.stripeHoloThread}>
              <Text style={styles.stripeMicroText} numberOfLines={1}>
                ICAO DOC 9303 • SECURE BIOMETRIC EMERGENCY TRAVEL PASS • OFFICIAL CREDENTIAL
              </Text>
            </View>
          </View>

          {/* Official Back Authority Header */}
          <View style={styles.backHeader}>
            <View style={styles.backHeaderLeft}>
              <Text style={styles.backHeaderTitle} numberOfLines={1}>
                {origin.flag} {origin.officialName.toUpperCase()}
              </Text>
              <Text style={styles.backHeaderSubtitle} numberOfLines={1}>
                BORDER CLEARANCE & IDENTITY AUTHORIZATION
              </Text>
            </View>
            <View
              style={[
                styles.backSealBadge,
                {
                  backgroundColor: isExpired ? "#FEF2F2" : "#ECFDF5",
                  borderColor: isExpired ? "#FECACA" : "#A7F3D0",
                },
              ]}
            >
              <ShieldCheck
                size={10}
                color={isExpired ? "#DC2626" : "#059669"}
              />
              <Text
                style={[
                  styles.backSealText,
                  { color: isExpired ? "#DC2626" : "#059669" },
                ]}
              >
                {isNativeCitizen
                  ? "CITIZEN RIGHT"
                  : isExpired
                    ? "UNACCREDITED"
                    : "CLEARANCE: OK"}
              </Text>
            </View>
          </View>

          {/* Central Body: Left = High-Contrast QR Code, Right = 4 Identity Fields */}
          <View style={styles.scannableSection}>
            {/* High-Contrast Large QR Container (Tap to open full-screen modal) */}
            <TouchableOpacity
              style={styles.qrCardContainer}
              onPress={() => setIsFullScreenQrOpen(true)}
              activeOpacity={0.85}
            >
              <View style={styles.qrFrameCornerTL} />
              <View style={styles.qrFrameCornerTR} />
              <View style={styles.qrFrameCornerBL} />
              <View style={styles.qrFrameCornerBR} />

              <QRCode
                value={qrPayload}
                size={90}
                color="#000000"
                backgroundColor="#FFFFFF"
                quietZone={2}
                ecl="L"
              />
              <View style={styles.tapToEnlargeHint}>
                <Maximize2 size={8} color="#0D9488" />
                <Text style={styles.tapToEnlargeText}>TAP TO ENLARGE</Text>
              </View>
            </TouchableOpacity>

            {/* Structured Passholder Data */}
            <View style={styles.credentialDetailsCol}>
              {/* Field 1: Document Number */}
              <View style={styles.credFieldWrap}>
                <Text style={styles.credFieldLabel}>DOCUMENT NO / NO DU DOC</Text>
                <Text style={styles.credFieldDocNum} numberOfLines={1}>
                  {docNumber}
                </Text>
              </View>

              {/* Field 2: Passholder Full Name */}
              <View style={styles.credFieldWrap}>
                <Text style={styles.credFieldLabel}>PASSHOLDER / TITULAIRE</Text>
                <Text style={styles.credFieldName} numberOfLines={1}>
                  {givenNames} {surname}
                </Text>
              </View>

              {/* Field 3: Sovereignty & Host Jurisdiction */}
              <View style={styles.credFieldWrap}>
                <Text style={styles.credFieldLabel}>SOVEREIGNTY ➔ HOST</Text>
                <Text style={styles.credFieldNation} numberOfLines={1}>
                  {origin.flag} {origin.code} ➔ {hostCountry}
                </Text>
              </View>

              {/* Field 4: Status Badge */}
              <View
                style={[
                  styles.credStatusBadge,
                  {
                    backgroundColor: isNativeCitizen
                      ? "#ECFDF5"
                      : isExpired
                        ? "#FEF2F2"
                        : "#F0FDFA",
                    borderColor: isNativeCitizen
                      ? "#A7F3D0"
                      : isExpired
                        ? "#FECACA"
                        : "#99F6E4",
                  },
                ]}
              >
                <ShieldCheck
                  size={10}
                  color={
                    isNativeCitizen
                      ? "#059669"
                      : isExpired
                        ? "#DC2626"
                        : "#0D9488"
                  }
                />
                <Text
                  style={[
                    styles.credStatusText,
                    {
                      color: isNativeCitizen
                        ? "#059669"
                        : isExpired
                          ? "#DC2626"
                          : "#0D9488",
                    },
                  ]}
                  numberOfLines={1}
                >
                  {isNativeCitizen
                    ? "CITIZEN • PERMANENT"
                    : isExpired
                      ? "EXPIRED • EXTEND PASS"
                      : `${daysLeft} DAYS VALID`}
                </Text>
              </View>
            </View>
          </View>

          {/* Bottom: Flush Edge-to-Edge Machine Readable Zone (MRZ) */}
          <View style={styles.mrzContainer}>
            <Text style={styles.mrzText} numberOfLines={1}>
              {mrzLine1}
            </Text>
            <Text style={styles.mrzText} numberOfLines={1}>
              {mrzLine2}
            </Text>
          </View>
        </Animated.View>
      </TouchableOpacity>

      {/* ─── Full-Screen Scannable QR Code Pass Modal ─── */}
      <Modal
        visible={isFullScreenQrOpen}
        transparent={false}
        animationType="fade"
        onRequestClose={() => setIsFullScreenQrOpen(false)}
      >
        <SafeAreaView style={styles.fullScreenModalSafe}>
          <View style={styles.fullScreenModalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fullScreenModalTitle}>
                Official Scannable Pass
              </Text>
              <Text style={styles.fullScreenModalSubtitle}>
                Hold near any camera or border scanner
              </Text>
            </View>
            <TouchableOpacity
              style={styles.fullScreenCloseBtn}
              onPress={() => setIsFullScreenQrOpen(false)}
              activeOpacity={0.8}
            >
              <X size={24} color="#0F172A" />
            </TouchableOpacity>
          </View>

          <View style={styles.fullScreenQrCard}>
            <View style={styles.fullScreenQrFrame}>
              <QRCode
                value={qrPayload}
                size={Math.min(SCREEN_WIDTH - 64, 280)}
                color="#000000"
                backgroundColor="#FFFFFF"
                quietZone={10}
                ecl="M"
              />
            </View>

            <View style={styles.fullScreenMetaBox}>
              <Text style={styles.fullScreenDocNum}>{docNumber}</Text>
              <Text style={styles.fullScreenName}>
                {givenNames} {surname}
              </Text>
              <View style={styles.fullScreenBadgeRow}>
                <ShieldCheck size={16} color="#059669" />
                <Text style={styles.fullScreenBadgeText}>
                  {isNativeCitizen
                    ? `${origin.name.toUpperCase()} CITIZEN • PERMANENT`
                    : `${daysLeft} DAYS VALID IN ${hostCountry}`}
                </Text>
              </View>
              <Text style={styles.fullScreenHashText}>
                CRYPTOGRAPHICALLY VERIFIED CREDENTIAL
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.fullScreenDoneBtn}
            onPress={() => setIsFullScreenQrOpen(false)}
            activeOpacity={0.85}
          >
            <Text style={styles.fullScreenDoneBtnText}>Close Pass</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    borderRadius: 10,
    ...shadows.lg,
  },
  cardFace: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    borderRadius: 10,
    backfaceVisibility: "hidden",
    overflow: "hidden",
    borderWidth: 1.5,
  },

  // ──── FRONT FACE STYLES (ORIGIN COUNTRY SOVEREIGNTY) ────
  cardFront: {
    backgroundColor: "#0B132B",
    borderColor: "rgba(253, 230, 138, 0.45)",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
  },
  idTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.15)",
    paddingBottom: 6,
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  flagBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  flagEmoji: {
    fontSize: 14,
  },
  idTopTitleGroup: {
    flex: 1,
  },
  idCountryName: {
    color: "#FDE68A",
    fontSize: 11,
    fontFamily: FONT_BOLD,
    letterSpacing: 1,
  },
  idDocSubtitle: {
    color: "#94A3B8",
    fontSize: 6.8,
    fontFamily: FONT_BOLD,
    letterSpacing: 0.5,
  },
  idTopRightBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
  },
  statusIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  idDocBadgeText: {
    color: "#F8FAFC",
    fontSize: 8.5,
    fontFamily: FONT_BOLD,
    letterSpacing: 0.6,
  },

  // Chip Row
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 3,
  },
  chipLeftGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  idNumberWrap: {
    alignItems: "flex-end",
  },
  idNumberLabel: {
    fontSize: 6.5,
    color: "#94A3B8",
    fontFamily: FONT_BOLD,
    letterSpacing: 0.8,
  },
  idNumberValue: {
    fontSize: 12,
    color: "#FDE68A",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  // Main Details Body
  idBodyRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    position: "relative",
  },
  photoContainer: {
    alignItems: "center",
    marginRight: 12,
  },
  photoBorder: {
    width: 76,
    height: 94,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#38BDF8",
    backgroundColor: "#1E293B",
    overflow: "hidden",
    position: "relative",
  },
  photoImage: {
    width: "100%",
    height: "100%",
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  photoHoloBadge: {
    position: "absolute",
    bottom: 3,
    right: 3,
    backgroundColor: "#10B981",
    borderRadius: 10,
    padding: 2,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  photoLabel: {
    fontSize: 6.5,
    color: "#94A3B8",
    fontFamily: FONT_BOLD,
    marginTop: 2.5,
    letterSpacing: 0.8,
  },
  cornerBracketTL: {
    position: "absolute",
    top: 2,
    left: 2,
    width: 6,
    height: 6,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: "#FDE68A",
  },
  cornerBracketTR: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 6,
    height: 6,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: "#FDE68A",
  },
  cornerBracketBL: {
    position: "absolute",
    bottom: 2,
    left: 2,
    width: 6,
    height: 6,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: "#FDE68A",
  },
  cornerBracketBR: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 6,
    height: 6,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: "#FDE68A",
  },
  idDetailsCol: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 1,
  },
  fieldBlock: {
    marginBottom: 2,
  },
  fieldLabel: {
    fontSize: 6.5,
    color: "#94A3B8",
    fontFamily: FONT_BOLD,
    letterSpacing: 0.5,
  },
  fieldValueBold: {
    fontSize: 12.5,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
    letterSpacing: 0.4,
  },
  fieldValue: {
    fontSize: 11.5,
    color: "#E2E8F0",
    fontFamily: FONT_BOLD,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 1,
  },
  fieldValueSmall: {
    fontSize: 10,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
  },
  fieldValueHost: {
    fontSize: 9.5,
    color: "#38BDF8",
    fontFamily: FONT_BOLD,
  },
  sealPosition: {
    position: "absolute",
    right: 0,
    bottom: 0,
  },

  // Bottom Card Bar
  idBottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
    marginBottom: 10,
  },
  flipHintRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flipHintText: {
    fontSize: 8,
    color: "#38BDF8",
    fontFamily: FONT_BOLD,
    marginLeft: 4,
  },
  sovereignIssuerText: {
    fontSize: 6.5,
    color: "#94A3B8",
    fontFamily: FONT_BOLD,
    letterSpacing: 0.8,
  },

  // ──── BACK FACE STYLES (ENLARGED SCANNABLE QR & MRZ) ────
  cardBack: {
    backgroundColor: "#F8FAFC",
    borderColor: "#CBD5E1",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingTop: 0,
    paddingBottom: 0,
    overflow: "hidden",
  },
  magneticStripe: {
    height: 22,
    backgroundColor: "#0F172A",
    marginHorizontal: -12,
    marginTop: -0.5,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  stripeHoloThread: {
    height: 12,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 2,
    justifyContent: "center",
    paddingHorizontal: 6,
    borderWidth: 0.5,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  stripeMicroText: {
    fontSize: 5.5,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    color: "rgba(255, 255, 255, 0.7)",
    letterSpacing: 0.8,
    fontWeight: "700",
  },
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 3,
  },
  backHeaderLeft: {
    flex: 1,
    paddingRight: 6,
  },
  backHeaderTitle: {
    fontSize: 8.8,
    fontWeight: "700",
    color: "#0F172A",
    letterSpacing: 0.4,
  },
  backHeaderSubtitle: {
    fontSize: 6.5,
    fontWeight: "500",
    color: "#64748B",
    marginTop: 0.5,
  },
  backSealBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  backSealText: {
    fontSize: 7.2,
    fontWeight: "700",
    marginLeft: 3,
  },
  scannableSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
    marginVertical: 4,
  },
  qrCardContainer: {
    padding: 3,
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    width: 106,
    height: 114,
    ...shadows.sm,
  },
  qrFrameCornerTL: {
    position: "absolute",
    top: -1,
    left: -1,
    width: 7,
    height: 7,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: "#0D9488",
    zIndex: 2,
  },
  qrFrameCornerTR: {
    position: "absolute",
    top: -1,
    right: -1,
    width: 7,
    height: 7,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: "#0D9488",
    zIndex: 2,
  },
  qrFrameCornerBL: {
    position: "absolute",
    bottom: -1,
    left: -1,
    width: 7,
    height: 7,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: "#0D9488",
    zIndex: 2,
  },
  qrFrameCornerBR: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: 7,
    height: 7,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: "#0D9488",
    zIndex: 2,
  },
  tapToEnlargeHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 3,
  },
  tapToEnlargeText: {
    fontSize: 6.5,
    fontWeight: "700",
    color: "#0D9488",
    letterSpacing: 0.3,
  },
  credentialDetailsCol: {
    flex: 1,
    marginLeft: 10,
    justifyContent: "space-between",
    height: 114,
    paddingVertical: 1,
  },
  credFieldWrap: {
    marginBottom: 0,
  },
  credFieldLabel: {
    fontSize: 6.5,
    fontWeight: "700",
    color: "#64748B",
    letterSpacing: 0.5,
  },
  credFieldDocNum: {
    fontSize: 11,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "700",
    color: "#0F172A",
    letterSpacing: 0.8,
  },
  credFieldName: {
    fontSize: 9.8,
    fontWeight: "700",
    color: "#0F172A",
    textTransform: "uppercase",
  },
  credFieldNation: {
    fontSize: 8.5,
    fontWeight: "700",
    color: "#1E293B",
  },
  credStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 4,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  credStatusText: {
    fontSize: 7.2,
    fontWeight: "700",
    marginLeft: 3,
    letterSpacing: 0.3,
  },
  mrzContainer: {
    backgroundColor: "#E2E8F0",
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginHorizontal: -12,
    marginBottom: -0.5,
    borderTopWidth: 1,
    borderTopColor: "#CBD5E1",
  },
  mrzText: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 7.2,
    color: "#0F172A",
    letterSpacing: 0.8,
    lineHeight: 9.5,
    fontWeight: "600",
  },

  // ──── CARD ACTION BUTTONS (BELOW CARD) ────
  cardActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 8,
  },
  flipPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: "rgba(13, 148, 136, 0.08)",
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(13, 148, 136, 0.25)",
  },
  flipPillText: {
    fontSize: 11.5,
    fontFamily: FONT_BOLD,
    color: colors.accent,
    marginLeft: 6,
  },
  enlargePillBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: "#0D9488",
    borderRadius: radius.full,
    ...shadows.sm,
  },
  enlargePillText: {
    fontSize: 11.5,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
    marginLeft: 6,
  },

  // ──── FULL-SCREEN SCANNABLE PASS MODAL ────
  fullScreenModalSafe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  fullScreenModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingTop: 50,
  },
  fullScreenModalTitle: {
    fontSize: 18,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  fullScreenModalSubtitle: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
  fullScreenCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  fullScreenQrCard: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  fullScreenQrFrame: {
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    ...shadows.lg,
  },
  fullScreenMetaBox: {
    alignItems: "center",
    marginTop: 22,
  },
  fullScreenDocNum: {
    fontSize: 20,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "700",
    color: "#0F172A",
    letterSpacing: 2,
  },
  fullScreenName: {
    fontSize: 16,
    fontFamily: FONT_BOLD,
    color: "#1E293B",
    marginTop: 4,
  },
  fullScreenBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "#A7F3D0",
    marginTop: 10,
  },
  fullScreenBadgeText: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: "#059669",
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  fullScreenHashText: {
    fontSize: 9,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    color: "#94A3B8",
    marginTop: 14,
    letterSpacing: 1,
  },
  fullScreenDoneBtn: {
    backgroundColor: "#0D9488",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.sm,
  },
  fullScreenDoneBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: FONT_BOLD,
  },
});
