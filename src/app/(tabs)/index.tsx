import { Stack, useRouter } from "expo-router";
import {
  Bell,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  Globe2,
  Info,
  MapPin,
  QrCode,
  Shield,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { FlexiPassLogo } from "../../components/common/FlexiPassLogo";
import { Screen } from "../../components/common/Screen";
import { getFlagEmoji } from "../../components/common/CountrySelector";
import { ChangeHostCountryModal } from "../../components/modals/ChangeHostCountryModal";
import { JurisdictionPaymentModal } from "../../components/modals/JurisdictionPaymentModal";
import { TravelHistoryModal } from "../../components/modals/TravelHistoryModal";
import { WantedPersonsModal } from "../../components/modals/WantedPersonsModal";
import { setUser } from "../../features/auth/authSlice";
import { flexiPassService } from "../../services/flexipass/flexiPassService";
import {
  selectCurrentUser,
  selectUnreadNotificationsCount,
  useAppDispatch,
  useAppSelector,
} from "../../store/hooks";
import {
  colors,
  FONT_BOLD,
  FONT_REGULAR,
  radius,
  shadows,
  spacing,
  typography,
} from "../../theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const unreadNotifs = useAppSelector(selectUnreadNotificationsCount);

  const [refreshing, setRefreshing] = useState(false);
  const [wantedModalVisible, setWantedModalVisible] = useState(false);
  const [travelHistoryModalVisible, setTravelHistoryModalVisible] =
    useState(false);
  const [jurisdictionModalVisible, setJurisdictionModalVisible] =
    useState(false);
  const [changeCountryModalVisible, setChangeCountryModalVisible] =
    useState(false);

  const hostCountry = user?.flexiHostCountry || "South Africa";
  const flag = getFlagEmoji(hostCountry);
  const isActive = Boolean(user?.flexiPassActive);
  const daysRemaining = flexiPassService.calculateDaysRemaining(
    user?.flexiPassExpireDate
  );
  const isExpired = daysRemaining <= 0 || !isActive;

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const handleJurisdictionComplete = (data: {
    visitReason: string;
    homeAddress: string;
    isWorking: boolean;
    workAddress?: string;
    workEmail?: string;
    workPhone?: string;
    newExpireDate: number;
  }) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      flexiPassActive: true,
      flexiPassExpireDate: data.newExpireDate,
      flexiVisitReason: data.visitReason,
      flexiHomeAddress: data.homeAddress,
      flexiIsWorking: data.isWorking,
      flexiWorkAddress: data.workAddress,
      flexiWorkEmail: data.workEmail,
      flexiWorkPhone: data.workPhone,
    };
    dispatch(setUser(updatedUser));
    setJurisdictionModalVisible(false);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: "#C8EEDB",
          },
          headerShadowVisible: false,
          headerTitle: () => <FlexiPassLogo size="sm" variant="horizontal" />,
          headerRight: () => (
            <View style={styles.headerRightButtons}>
              <TouchableOpacity
                style={styles.notifBtn}
                onPress={() => router.push("/notifications")}
                activeOpacity={0.8}
              >
                <Bell size={18} color="#0F172A" />
                {unreadNotifs > 0 && <View style={styles.notifBadge} />}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.notifBtn}
                onPress={() => router.push("/profile")}
                activeOpacity={0.8}
              >
                {user?.avatarUrl ? (
                  <Image
                    source={{ uri: user.avatarUrl }}
                    style={styles.profileAvatarImg}
                  />
                ) : (
                  <User size={18} color="#0F172A" />
                )}
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <Screen unsafe>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
        >
          {/* Emergency Travel Pass Status Hero Banner */}
          <TouchableOpacity
            style={[
              styles.travelBanner,
              isExpired ? styles.travelBannerExpired : styles.travelBannerActive,
            ]}
            onPress={() => router.push("/(tabs)/pass")}
            activeOpacity={0.88}
          >
            <View style={styles.travelBannerTop}>
              <View style={styles.travelShieldIcon}>
                {isExpired ? (
                  <ShieldAlert size={22} color="#EF4444" />
                ) : (
                  <ShieldCheck size={22} color="#059669" />
                )}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.bannerBadgeRow}>
                  <Text
                    style={[
                      styles.travelBadgeText,
                      { color: isExpired ? "#EF4444" : "#059669" },
                    ]}
                  >
                    {isExpired
                      ? "ACTION REQUIRED • EXTENSION NEEDED"
                      : "OFFICIAL EMERGENCY TRAVEL CREDENTIAL"}
                  </Text>
                </View>
                <Text style={styles.travelTitle}>
                  {flag} {hostCountry} FlexiPass
                </Text>
                <Text style={styles.travelSubtitle}>
                  {user?.flexiPassNumber || "FP-CREDENTIAL"} •{" "}
                  {isExpired
                    ? "Expired or Unaccredited — tap to extend"
                    : `${daysRemaining} Days Remaining • Legally Cleared`}
                </Text>
              </View>
              <View style={styles.travelRightAction}>
                <QrCode size={20} color={colors.accent} />
              </View>
            </View>

            {/* Banner Quick Link Chips */}
            <View style={styles.bannerChipsRow}>
              <View style={styles.bannerChip}>
                <Clock size={12} color="#475569" />
                <Text style={styles.bannerChipText}>
                  {isExpired ? "0 Days" : `${daysRemaining}d Left`}
                </Text>
              </View>
              <View style={styles.bannerChip}>
                <Globe2 size={12} color="#475569" />
                <Text style={styles.bannerChipText}>{hostCountry}</Text>
              </View>
              <View style={styles.bannerChip}>
                <CheckCircle2
                  size={12}
                  color={
                    user?.kycStatus === "VERIFIED" ? "#059669" : "#F59E0B"
                  }
                />
                <Text style={styles.bannerChipText}>
                  KYC: {user?.kycStatus || "PENDING"}
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Core FlexiPass Services Grid */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Border & Pass Services</Text>
          </View>

          <View style={styles.servicesGrid}>
            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => router.push("/(tabs)/pass")}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#E6F4FE" },
                ]}
              >
                <ShieldCheck size={24} color={colors.accent} />
              </View>
              <Text style={styles.serviceTileTitle}>My FlexiPass</Text>
              <Text style={styles.serviceTileSubtitle}>
                Digital pass & ID card
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => router.push("/camera")}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#EEF2FF" },
                ]}
              >
                <Camera size={24} color="#6366F1" />
              </View>
              <Text style={styles.serviceTileTitle}>Flexi Scanner</Text>
              <Text style={styles.serviceTileSubtitle}>Instant QR camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => router.push("/(tabs)/verify")}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#ECFDF5" },
                ]}
              >
                <QrCode size={24} color="#059669" />
              </View>
              <Text style={styles.serviceTileTitle}>Verify Pass</Text>
              <Text style={styles.serviceTileSubtitle}>Search credentials</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => router.push("/kyc")}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#FDF2F8" },
                ]}
              >
                <CheckCircle2 size={24} color="#DB2777" />
              </View>
              <Text style={styles.serviceTileTitle}>AI Video KYC</Text>
              <Text style={styles.serviceTileSubtitle}>Face & document AI</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => setJurisdictionModalVisible(true)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#FEF3C7" },
                ]}
              >
                <FileCheck2 size={24} color="#D97706" />
              </View>
              <Text style={styles.serviceTileTitle}>Host Clearance</Text>
              <Text style={styles.serviceTileSubtitle}>PayFast extension</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => setWantedModalVisible(true)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#FEE2E2" },
                ]}
              >
                <Users size={24} color="#DC2626" />
              </View>
              <Text style={styles.serviceTileTitle}>Wanted Desk</Text>
              <Text style={styles.serviceTileSubtitle}>
                Interpol & police notices
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => setTravelHistoryModalVisible(true)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#F0FDF4" },
                ]}
              >
                <Compass size={24} color="#16A34A" />
              </View>
              <Text style={styles.serviceTileTitle}>Travel History</Text>
              <Text style={styles.serviceTileSubtitle}>Border ingress logs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceTile}
              onPress={() => setChangeCountryModalVisible(true)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.serviceIconCircle,
                  { backgroundColor: "#F3E8FF" },
                ]}
              >
                <MapPin size={24} color="#9333EA" />
              </View>
              <Text style={styles.serviceTileTitle}>Host Country</Text>
              <Text style={styles.serviceTileSubtitle}>Change jurisdiction</Text>
            </TouchableOpacity>
          </View>

          {/* Current Jurisdiction Compliance Summary Card */}
          <View style={styles.complianceCard}>
            <View style={styles.complianceHeaderRow}>
              <View style={styles.complianceFlagBadge}>
                <Text style={{ fontSize: 22 }}>{flag}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.complianceHostTitle}>
                  Host Jurisdiction: {hostCountry}
                </Text>
                <Text style={styles.complianceStatusSubtitle}>
                  {isExpired
                    ? "Status: Overstay Warning — Payment / Extension Due"
                    : "Status: Legally Cleared & Authorized Stay"}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setChangeCountryModalVisible(true)}
                style={styles.changeCountryBtn}
              >
                <Text style={styles.changeCountryBtnText}>Change</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.complianceDivider} />

            <View style={styles.complianceDetailsGrid}>
              <View style={styles.complianceDetailItem}>
                <Text style={styles.complianceDetailLabel}>PURPOSE OF STAY</Text>
                <Text style={styles.complianceDetailValue}>
                  {user?.flexiVisitReason || "Emergency Transit / Work"}
                </Text>
              </View>

              <View style={styles.complianceDetailItem}>
                <Text style={styles.complianceDetailLabel}>LOCAL RESIDENCE</Text>
                <Text style={styles.complianceDetailValue} numberOfLines={1}>
                  {user?.flexiHomeAddress || "Declared upon arrival"}
                </Text>
              </View>

              {user?.flexiIsWorking && (
                <View style={styles.complianceDetailItem}>
                  <Text style={styles.complianceDetailLabel}>EMPLOYMENT / WORK</Text>
                  <Text style={styles.complianceDetailValue} numberOfLines={1}>
                    {user?.flexiWorkAddress || "Registered worker"}
                  </Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.extendPassActionBtn,
                { backgroundColor: isExpired ? "#DC2626" : colors.accent },
              ]}
              onPress={() => setJurisdictionModalVisible(true)}
              activeOpacity={0.85}
            >
              <Text style={styles.extendPassActionText}>
                {isExpired
                  ? "Make Payment & Extend Jurisdiction Pass"
                  : "Extend Validity / Pay Jurisdiction Fee"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Consular & Regional Notices Info Card */}
          <View style={styles.noticeCard}>
            <View style={styles.noticeHeaderRow}>
              <Info size={16} color="#0D9488" />
              <Text style={styles.noticeHeaderTitle}>
                Border Control Notice
              </Text>
            </View>
            <Text style={styles.noticeBodyText}>
              Keep your digital FlexiPass QR code ready when crossing SADC
              border posts and checkpoints. Your biometric facial profile and ID
              verification status are synchronized with regional immigration
              authorities.
            </Text>
          </View>
        </ScrollView>
      </Screen>

      {/* Modals */}
      <WantedPersonsModal
        visible={wantedModalVisible}
        onClose={() => setWantedModalVisible(false)}
      />

      {user && (
        <TravelHistoryModal
          visible={travelHistoryModalVisible}
          onClose={() => setTravelHistoryModalVisible(false)}
          user={user}
        />
      )}

      {user && (
        <ChangeHostCountryModal
          visible={changeCountryModalVisible}
          onClose={() => setChangeCountryModalVisible(false)}
          user={user}
          currentHostCountry={hostCountry}
          onCountryChanged={(updatedFields) => {
            dispatch(setUser({ ...user, ...updatedFields }));
            setChangeCountryModalVisible(false);
          }}
        />
      )}

      {user && (
        <JurisdictionPaymentModal
          visible={jurisdictionModalVisible}
          onClose={() => setJurisdictionModalVisible(false)}
          hostCountry={hostCountry}
          user={user}
          onComplete={handleJurisdictionComplete}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  headerRightButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  notifBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  notifBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },
  profileAvatarImg: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: 110,
  },
  travelBanner: {
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1.5,
    ...shadows.sm,
  },
  travelBannerActive: {
    backgroundColor: "#F0FDF4",
    borderColor: "#86EFAC",
  },
  travelBannerExpired: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCA5A5",
  },
  travelBannerTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  travelShieldIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bannerBadgeRow: {
    marginBottom: 2,
  },
  travelBadgeText: {
    fontFamily: FONT_BOLD,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  travelTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 16,
    color: "#0F172A",
  },
  travelSubtitle: {
    fontFamily: FONT_REGULAR,
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  travelRightAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginLeft: 8,
  },
  bannerChipsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  bannerChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bannerChipText: {
    fontFamily: FONT_REGULAR,
    fontSize: 11,
    color: "#334155",
  },
  sectionHeader: {
    marginVertical: spacing.sm,
  },
  sectionTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 16,
    color: "#0F172A",
  },
  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: spacing.md,
  },
  serviceTile: {
    width: (SCREEN_WIDTH - spacing.md * 2 - 10) / 2,
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    ...shadows.sm,
  },
  serviceIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  serviceTileTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 14,
    color: "#0F172A",
  },
  serviceTileSubtitle: {
    fontFamily: FONT_REGULAR,
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  complianceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  complianceHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  complianceFlagBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  complianceHostTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 15,
    color: "#0F172A",
  },
  complianceStatusSubtitle: {
    fontFamily: FONT_REGULAR,
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  changeCountryBtn: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.md,
  },
  changeCountryBtnText: {
    fontFamily: FONT_BOLD,
    fontSize: 12,
    color: colors.accent,
  },
  complianceDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  complianceDetailsGrid: {
    gap: 8,
    marginBottom: 12,
  },
  complianceDetailItem: {
    backgroundColor: "#F8FAFC",
    padding: 10,
    borderRadius: radius.md,
  },
  complianceDetailLabel: {
    fontFamily: FONT_BOLD,
    fontSize: 10,
    color: "#64748B",
    letterSpacing: 0.5,
  },
  complianceDetailValue: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    color: "#0F172A",
    marginTop: 2,
  },
  extendPassActionBtn: {
    borderRadius: radius.lg,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  extendPassActionText: {
    fontFamily: FONT_BOLD,
    fontSize: 13,
    color: "#FFFFFF",
  },
  noticeCard: {
    backgroundColor: "#F0FDFA",
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#CCFBF1",
    marginBottom: spacing.lg,
  },
  noticeHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  noticeHeaderTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 13,
    color: "#0D9488",
  },
  noticeBodyText: {
    fontFamily: FONT_REGULAR,
    fontSize: 12,
    lineHeight: 18,
    color: "#334155",
  },
});
