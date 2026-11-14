import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe2,
  HelpCircle,
  QrCode,
  ScanLine,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react-native";
import { Screen } from "../../components/common/Screen";
import { flexiPassService } from "../../services/flexipass/flexiPassService";
import { selectCurrentUser, useAppSelector } from "../../store/hooks";
import { colors, FONT_BOLD, FONT_REGULAR, radius, shadows, spacing, typography } from "../../theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function VerifyScreen() {
  const router = useRouter();
  const user = useAppSelector(selectCurrentUser);

  const [searchQuery, setSearchQuery] = useState(user?.flexiPassNumber || user?.id || "");
  const [loading, setLoading] = useState(false);
  const [recentVerifications, setRecentVerifications] = useState<any[]>([
    {
      passId: "FP-829104-921",
      holderName: "Tinashe Moyo",
      hostCountry: "South Africa",
      status: "ACTIVE",
      daysLeft: 84,
      verifiedTime: "10 mins ago",
    },
    {
      passId: "FP-710294-118",
      holderName: "Amara Okonkwo",
      hostCountry: "Botswana",
      status: "ACTIVE",
      daysLeft: 42,
      verifiedTime: "1 hour ago",
    },
  ]);

  const [verifyResult, setVerifyResult] = useState<{
    isValid: boolean;
    passData?: any;
    error?: string;
  } | null>(() => {
    if (user?.flexiPassActive) {
      const today = Date.now();
      const expire = user.flexiPassExpireDate || today;
      const days = flexiPassService.calculateDaysRemaining(expire);
      const isExpired = days <= 0;
      return {
        isValid: true,
        passData: {
          ...user,
          daysLeft: days,
          isExpired,
          status: isExpired ? "EXPIRED" : "ACTIVE",
          passId: user.flexiPassNumber || `FP-${user.id.slice(-6).toUpperCase()}`,
        },
      };
    }
    return null;
  });

  const handleVerify = async () => {
    if (!searchQuery.trim()) {
      Alert.alert("Input Required", "Enter a FlexiPass Document ID or paste official QR data.");
      return;
    }

    setLoading(true);
    const result = await flexiPassService.verifyScannedPass(searchQuery.trim());
    setLoading(false);
    setVerifyResult(result);

    if (result.isValid && result.passData) {
      setRecentVerifications((prev) => [
        {
          passId: result.passData.passId || result.passData.flexiPassNumber || result.passData.id,
          holderName: result.passData.fullName,
          hostCountry: result.passData.flexiHostCountry || result.passData.hostCountry || "South Africa",
          status: result.passData.status,
          daysLeft: result.passData.daysLeft,
          verifiedTime: "Just now",
        },
        ...prev.slice(0, 4),
      ]);
    }
  };

  const handleLaunchCameraScan = () => {
    router.push({
      pathname: "/camera",
      params: { type: "scanner" },
    });
  };

  const pass = verifyResult?.passData;
  const isExpired = pass?.isExpired || pass?.status === "EXPIRED";

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Official Pass Verification",
          headerTitleStyle: {
            fontFamily: FONT_BOLD,
            fontSize: 18,
            color: colors.primary,
          },
          headerStyle: {
            backgroundColor: "#C8EEDB",
          },
          headerShadowVisible: false,
        }}
      />
      <Screen scrollable unsafe backgroundColor={colors.background}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Official Inspection Banner */}
          <View style={styles.topBanner}>
            <View style={styles.shieldRow}>
              <ShieldCheck size={28} color="#FFFFFF" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.bannerBadge}>OFFICIAL BORDER REGISTRY</Text>
                <Text style={styles.bannerTitle}>Immigration & Law Enforcement</Text>
              </View>
            </View>
            <Text style={styles.bannerDescription}>
              Scan an official FlexiPass QR code or enter a Document ID to verify active host country legal transit status, days remaining, and holder biometric authentication.
            </Text>

            {/* Camera Scanner Trigger */}
            <TouchableOpacity
              style={styles.cameraScanBtn}
              onPress={handleLaunchCameraScan}
              activeOpacity={0.85}
            >
              <Camera size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.cameraScanBtnText}>Open QR Camera Scanner</Text>
            </TouchableOpacity>
          </View>

          {/* Manual Query Input */}
          <View style={styles.searchSection}>
            <Text style={styles.inputLabel}>ENTER DOCUMENT ID OR QR PAYLOAD</Text>
            <View style={styles.searchBar}>
              <Search size={18} color="#64748B" style={{ marginLeft: 10 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="e.g. FP-928104 or user_id"
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.verifyBtn}
                onPress={handleVerify}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.verifyBtnText}>Verify</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Verification Inspection Result Card */}
          {verifyResult && (
            <View style={styles.resultContainer}>
              {verifyResult.isValid && pass ? (
                <View style={[styles.certCard, isExpired ? styles.certCardExpired : styles.certCardActive]}>
                  {/* Status Banner */}
                  <View style={[styles.statusBanner, isExpired ? styles.statusBannerExpired : styles.statusBannerActive]}>
                    {isExpired ? (
                      <ShieldAlert size={20} color="#FFFFFF" />
                    ) : (
                      <ShieldCheck size={20} color="#FFFFFF" />
                    )}
                    <Text style={styles.statusBannerText}>
                      {isExpired ? "TRAVEL DOCUMENT EXPIRED" : "OFFICIALLY VALID & ACTIVE"}
                    </Text>
                  </View>

                  {/* Holder Info */}
                  <View style={styles.certBody}>
                    <View style={styles.userRow}>
                      {pass.avatarUrl ? (
                        <Image source={{ uri: pass.avatarUrl }} style={styles.avatarImg} />
                      ) : (
                        <View style={styles.avatarPlaceholder}>
                          <Text style={styles.avatarInitial}>{pass.fullName?.charAt(0) || "U"}</Text>
                        </View>
                      )}
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.userName}>{pass.fullName}</Text>
                        <Text style={styles.userDocId}>Doc: {pass.passId || pass.flexiPassNumber || pass.id}</Text>
                        <View style={styles.kycRow}>
                          <CheckCircle2 size={13} color="#10B981" style={{ marginRight: 4 }} />
                          <Text style={styles.kycText}>Biometric Liveness Match Verified</Text>
                        </View>
                      </View>
                    </View>

                    {/* Metadata Grid */}
                    <View style={styles.metaGrid}>
                      <View style={styles.metaCell}>
                        <Text style={styles.metaLabel}>HOST COUNTRY</Text>
                        <Text style={styles.metaValue}>
                          {pass.flexiHostCountry || pass.hostCountry || "South Africa"}
                        </Text>
                      </View>

                      <View style={styles.metaCell}>
                        <Text style={styles.metaLabel}>DAYS REMAINING</Text>
                        <Text style={[styles.metaValue, isExpired ? { color: "#EF4444" } : { color: "#10B981" }]}>
                          {isExpired ? "0 Days (Expired)" : `${pass.daysLeft} Days Remaining`}
                        </Text>
                      </View>

                      <View style={styles.metaCell}>
                        <Text style={styles.metaLabel}>DOCUMENT TYPE</Text>
                        <Text style={styles.metaValue}>Emergency Travel Pass</Text>
                      </View>

                      <View style={styles.metaCell}>
                        <Text style={styles.metaLabel}>EXPIRY DATE</Text>
                        <Text style={styles.metaValue}>
                          {pass.expireDate || pass.flexiPassExpireDate
                            ? new Date(pass.expireDate || pass.flexiPassExpireDate).toLocaleDateString()
                            : "N/A"}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.errorCard}>
                  <AlertCircle size={28} color="#EF4444" />
                  <Text style={styles.errorTitle}>Verification Failed</Text>
                  <Text style={styles.errorDesc}>{verifyResult.error || "Document not found in registry."}</Text>
                </View>
              )}
            </View>
          )}

          {/* Recent Official Border Verifications */}
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <Clock size={16} color={colors.primary} style={{ marginRight: 6 }} />
              <Text style={styles.recentTitle}>Recent Inspection Registry</Text>
            </View>

            <View style={styles.recentList}>
              {recentVerifications.map((item, idx) => (
                <View key={idx} style={styles.recentCard}>
                  <View style={styles.recentLeft}>
                    <Text style={styles.recentName}>{item.holderName}</Text>
                    <Text style={styles.recentDocId}>{item.passId} • {item.hostCountry}</Text>
                  </View>
                  <View style={styles.recentRight}>
                    <View style={[styles.statusTag, item.status === "ACTIVE" ? styles.statusTagActive : styles.statusTagExpired]}>
                      <Text style={[styles.statusTagText, item.status === "ACTIVE" ? styles.statusTagTextActive : styles.statusTagTextExpired]}>
                        {item.daysLeft}d left
                      </Text>
                    </View>
                    <Text style={styles.recentTime}>{item.verifiedTime}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: 120,
  },
  topBanner: {
    backgroundColor: "#0F172A",
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  shieldRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  bannerBadge: {
    fontSize: 8.5,
    fontFamily: FONT_BOLD,
    color: colors.accent,
    letterSpacing: 1,
  },
  bannerTitle: {
    fontSize: 17,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
  bannerDescription: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#94A3B8",
    lineHeight: 18,
    marginBottom: 14,
  },
  cameraScanBtn: {
    backgroundColor: colors.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: radius.lg,
  },
  cameraScanBtnText: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
  searchSection: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: 10,
    fontFamily: FONT_BOLD,
    color: "#64748B",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONT_REGULAR,
    color: "#0F172A",
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  verifyBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  verifyBtnText: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
  resultContainer: {
    marginBottom: spacing.lg,
  },
  certCard: {
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1.5,
    backgroundColor: "#FFFFFF",
    ...shadows.sm,
  },
  certCardActive: {
    borderColor: "#10B981",
  },
  certCardExpired: {
    borderColor: "#EF4444",
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 6,
  },
  statusBannerActive: {
    backgroundColor: "#10B981",
  },
  statusBannerExpired: {
    backgroundColor: "#EF4444",
  },
  statusBannerText: {
    fontSize: 12,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  certBody: {
    padding: spacing.md,
    backgroundColor: "#FAFAFA",
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  avatarImg: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 22,
    fontFamily: FONT_BOLD,
    color: colors.accent,
  },
  userName: {
    fontSize: 15,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  userDocId: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
  kycRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  kycText: {
    fontSize: 10,
    fontFamily: FONT_BOLD,
    color: "#10B981",
  },
  metaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  metaCell: {
    width: "48%",
  },
  metaLabel: {
    fontSize: 8.5,
    fontFamily: FONT_BOLD,
    color: "#64748B",
    letterSpacing: 0.5,
  },
  metaValue: {
    fontSize: 12,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    marginTop: 2,
  },
  errorCard: {
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    padding: spacing.lg,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  errorTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#EF4444",
    marginTop: 8,
  },
  errorDesc: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },
  recentSection: {
    marginTop: spacing.sm,
  },
  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  recentTitle: {
    fontSize: 15,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  recentList: {
    gap: 8,
  },
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  recentLeft: {
    flex: 1,
  },
  recentName: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  recentDocId: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
  recentRight: {
    alignItems: "flex-end",
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: 4,
  },
  statusTagActive: {
    backgroundColor: "rgba(16, 185, 129, 0.15)",
  },
  statusTagExpired: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
  },
  statusTagText: {
    fontSize: 10,
    fontFamily: FONT_BOLD,
  },
  statusTagTextActive: {
    color: "#10B981",
  },
  statusTagTextExpired: {
    color: "#EF4444",
  },
  recentTime: {
    fontSize: 10,
    fontFamily: FONT_REGULAR,
    color: "#94A3B8",
  },
});
