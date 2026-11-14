import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import {
  AlertCircle,
  Building,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Globe2,
  HelpCircle,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react-native";
import { Screen } from "../../components/common/Screen";
import { FlexiPassCard } from "../../components/flexipass/FlexiPassCard";
import { JurisdictionPaymentModal } from "../../components/modals/JurisdictionPaymentModal";
import {
  DEFAULT_FLEXI_COUNTRIES,
  flexiPassService,
} from "../../services/flexipass/flexiPassService";
import { setUser } from "../../features/auth/authSlice";
import { selectCurrentUser, useAppDispatch, useAppSelector } from "../../store/hooks";
import { colors, FONT_BOLD, FONT_REGULAR, radius, shadows, spacing, typography } from "../../theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function FlexiPassHubScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  const [refreshing, setRefreshing] = useState(false);
  const [applyModalVisible, setApplyModalVisible] = useState(false);

  const isActive = Boolean(user?.flexiPassActive);
  const daysRemaining = flexiPassService.calculateDaysRemaining(user?.flexiPassExpireDate);
  const isExpired = daysRemaining <= 0 || !isActive;

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const handleExtendPass = async () => {
    if (!user) return;
    try {
      const newExpire = await flexiPassService.extendFlexiPass(
        user.id,
        user.flexiPassExpireDate || Date.now(),
        3
      );
      dispatch(
        setUser({
          ...user,
          flexiPassExpireDate: newExpire,
          flexiPassActive: true,
        })
      );
      Alert.alert(
        "FlexiPass Extended",
        "Your emergency travel pass has been successfully extended by 90 days."
      );
    } catch (e: any) {
      Alert.alert("Extension Error", e?.message || "Failed to extend pass.");
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "FlexiPass Credential Hub",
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
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() =>
                router.push({
                  pathname: "/camera",
                  params: { mode: "scanner" },
                })
              }
              activeOpacity={0.75}
            >
              <ShieldCheck size={18} color="#0F172A" />
            </TouchableOpacity>
          ),
        }}
      />
      <Screen scrollable unsafe backgroundColor={colors.background}>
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
          {/* Header Banner */}
          <View style={styles.hubBanner}>
            <View style={styles.bannerBadge}>
              <Sparkles size={13} color="#FFFFFF" style={{ marginRight: 4 }} />
              <Text style={styles.bannerBadgeText}>EMERGENCY CONSULAR TRAVEL CREDENTIAL</Text>
            </View>
            <Text style={styles.bannerTitle}>Host Country FlexiPass</Text>
            <Text style={styles.bannerSubtitle}>
              Official fast-track travel authorization for foreign nationals and residents in their host nation.
            </Text>
          </View>

          {/* Main Scannable FlexiPass Credential Card */}
          <View style={styles.cardSection}>
            {user && (
              <FlexiPassCard
                user={user}
                onExtend={handleExtendPass}
                onChangeHostCountry={() => setApplyModalVisible(true)}
                onApply={() => setApplyModalVisible(true)}
              />
            )}
          </View>

          {/* Quick Action Buttons */}
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setApplyModalVisible(true)}
              activeOpacity={0.85}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: "rgba(13, 148, 136, 0.12)" }]}>
                <Plus size={22} color={colors.accent} />
              </View>
              <Text style={styles.actionTitle}>Apply for Pass</Text>
              <Text style={styles.actionDesc}>Select host country & issue</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() =>
                router.push({
                  pathname: "/camera",
                  params: { mode: "scanner" },
                })
              }
              activeOpacity={0.85}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: "rgba(99, 102, 241, 0.12)" }]}>
                <ShieldCheck size={22} color={colors.indigo} />
              </View>
              <Text style={styles.actionTitle}>FlexiPass Scanner</Text>
              <Text style={styles.actionDesc}>Verify border clearance</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("/kyc")}
              activeOpacity={0.85}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: "rgba(16, 185, 129, 0.12)" }]}>
                <CheckCircle2 size={22} color="#10B981" />
              </View>
              <Text style={styles.actionTitle}>AI Video KYC</Text>
              <Text style={styles.actionDesc}>Biometric face match</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={handleExtendPass}
              activeOpacity={0.85}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: "rgba(245, 158, 11, 0.12)" }]}>
                <RefreshCw size={22} color="#D97706" />
              </View>
              <Text style={styles.actionTitle}>Extend Pass</Text>
              <Text style={styles.actionDesc}>Add +90 days validity</Text>
            </TouchableOpacity>
          </View>

          {/* Available Host Countries Section */}
          <View style={styles.sectionHeader}>
            <Globe2 size={18} color={colors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>Supported Host Countries</Text>
          </View>

          <View style={styles.countriesList}>
            {DEFAULT_FLEXI_COUNTRIES.map((country) => (
              <View key={country.id} style={styles.countryRowCard}>
                <Text style={styles.countryFlag}>{country.flagEmoji}</Text>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.countryName}>{country.name}</Text>
                  <Text style={styles.countryDesc}>{country.description}</Text>
                  <View style={styles.countryPillRow}>
                    <Clock size={11} color={colors.accent} style={{ marginRight: 4 }} />
                    <Text style={styles.countryPillText}>{country.cycle} Months Validity</Text>
                  </View>
                </View>
                <View style={styles.countryRightCol}>
                  <Text style={styles.countryPrice}>
                    {country.currencySymbol}{country.amount}
                  </Text>
                  <TouchableOpacity
                    style={styles.selectCountryBtn}
                    onPress={() => setApplyModalVisible(true)}
                  >
                    <Text style={styles.selectCountryBtnText}>Apply</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          {/* Consular & Immigration Information Notice */}
          <View style={styles.noticeCard}>
            <View style={styles.noticeHeader}>
              <AlertCircle size={20} color={colors.accent} style={{ marginRight: 8 }} />
              <Text style={styles.noticeTitle}>Emergency Travel Document Notice</Text>
            </View>
            <Text style={styles.noticeBody}>
              FlexiPass is officially recognized for emergency cross-border transit, consular identification, and host country residency status. Always keep your QR code ready for official scanning at immigration checkpoints and law enforcement verification.
            </Text>
          </View>
        </ScrollView>

        {/* Modals */}
        {user && (
          <JurisdictionPaymentModal
            visible={applyModalVisible}
            onClose={() => setApplyModalVisible(false)}
            hostCountry={user.flexiHostCountry || "South Africa"}
            user={user}
            onComplete={(data) => {
              dispatch(
                setUser({
                  ...user,
                  flexiPassActive: true,
                  flexiPassExpireDate: data.newExpireDate,
                  flexiVisitReason: data.visitReason,
                  flexiHomeAddress: data.homeAddress,
                  flexiIsWorking: data.isWorking,
                  flexiWorkAddress: data.workAddress,
                  flexiWorkEmail: data.workEmail,
                  flexiWorkPhone: data.workPhone,
                }),
              );
              Alert.alert(
                "Pass Activated & Extended",
                "Your FlexiPass has been credited with +90 days via PayFast.",
              );
            }}
          />
        )}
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
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  hubBanner: {
    backgroundColor: "#0F172A",
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  bannerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  bannerBadgeText: {
    fontSize: 8.5,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
    letterSpacing: 0.8,
  },
  bannerTitle: {
    fontSize: 20,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#94A3B8",
    lineHeight: 18,
  },
  cardSection: {
    marginBottom: spacing.sm,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: spacing.lg,
  },
  actionCard: {
    width: (SCREEN_WIDTH - spacing.md * 2 - 10) / 2,
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    ...shadows.sm,
  },
  actionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  actionDesc: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  countriesList: {
    gap: 8,
    marginBottom: spacing.lg,
  },
  countryRowCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  countryFlag: {
    fontSize: 30,
  },
  countryName: {
    fontSize: 15,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  countryDesc: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
  countryPillRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  countryPillText: {
    fontSize: 10,
    fontFamily: FONT_BOLD,
    color: colors.accent,
  },
  countryRightCol: {
    alignItems: "flex-end",
    marginLeft: 10,
  },
  countryPrice: {
    fontSize: 15,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    marginBottom: 6,
  },
  selectCountryBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.md,
  },
  selectCountryBtnText: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
  noticeCard: {
    backgroundColor: "rgba(13, 148, 136, 0.08)",
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(13, 148, 136, 0.25)",
  },
  noticeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  noticeTitle: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: colors.accent,
  },
  noticeBody: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#334155",
    lineHeight: 18,
  },
});
