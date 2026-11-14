import * as Location from "expo-location";
import { Stack, useRouter } from "expo-router";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  ChevronRight,
  Clock,
  Compass,
  QrCode,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { doc, updateDoc } from "firebase/firestore";
import {
  CountryItem,
  CountrySelector,
  detectUserCountry,
} from "../components/common/CountrySelector";
import { FlexiPassLogo } from "../components/common/FlexiPassLogo";
import { Screen } from "../components/common/Screen";
import { FlexiPassCard } from "../components/flexipass/FlexiPassCard";
import { ChangeHostCountryModal } from "../components/modals/ChangeHostCountryModal";
import { JurisdictionPaymentModal } from "../components/modals/JurisdictionPaymentModal";
import { TravelHistoryModal } from "../components/modals/TravelHistoryModal";
import { WantedPersonsModal } from "../components/modals/WantedPersonsModal";
import { countries } from "../constants/countries";
import { setUser } from "../features/auth/authSlice";
import { db } from "../services/firebase";
import { flexiPassService } from "../services/flexipass/flexiPassService";
import {
  selectCurrentUser,
  useAppDispatch,
  useAppSelector,
} from "../store/hooks";
import { colors, FONT_BOLD, FONT_REGULAR, spacing } from "../theme";
import { UserProfile } from "../types/user";

export default function FlexiPassDashboardScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  // Modals state
  const [changeCountryVisible, setChangeCountryVisible] = useState(false);
  const [jurisdictionModalVisible, setJurisdictionModalVisible] =
    useState(false);
  const [travelHistoryVisible, setTravelHistoryVisible] = useState(false);
  const [wantedPersonsVisible, setWantedPersonsVisible] = useState(false);

  // Auto-detected current country via geolocation
  const [currentCountry, setCurrentCountry] = useState<CountryItem>(() => {
    return (
      detectUserCountry() || {
        name: "South Africa",
        dialCode: "+27",
        isoCode: "ZA",
      }
    );
  });

  // Geolocation detection on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const reverse = await Location.reverseGeocodeAsync({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
          if (reverse && reverse.length > 0 && isMounted) {
            const iso = reverse[0].isoCountryCode?.toUpperCase();
            const countryName = reverse[0].country;
            if (iso) {
              const matched = countries.find((c) => c.isoCode === iso);
              if (matched) {
                setCurrentCountry(matched);
                return;
              }
            }
            if (countryName) {
              const matched = countries.find(
                (c) => c.name.toLowerCase() === countryName.toLowerCase(),
              );
              if (matched) {
                setCurrentCountry(matched);
              }
            }
          }
        }
      } catch (err) {
        console.log("Geolocation fallback to timezone/device locale:", err);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const isVerified = user?.kycStatus === "VERIFIED";
  const isActive = Boolean(user?.flexiPassActive);
  const hostCountry = currentCountry.name;
  const docNumber =
    user?.flexiPassNumber ||
    `FP-${user?.id ? user.id.slice(-6).toUpperCase() : "928371"}`;

  const today = Date.now();
  const expireDate = user?.flexiPassExpireDate || today + 90 * 86400000;
  const daysLeft = flexiPassService.calculateDaysRemaining(expireDate);

  // Authorization check for current jurisdiction
  const originCountry = user?.issuingCountry || user?.country || "Zimbabwe";
  const isNativeCitizen =
    originCountry.toLowerCase() === currentCountry.name.toLowerCase();
  const hasActiveHostPermit =
    user?.flexiHostCountry?.toLowerCase() ===
      currentCountry.name.toLowerCase() &&
    isActive &&
    daysLeft > 0;
  const isAllowedInTerritory = isNativeCitizen || hasActiveHostPermit;
  const isExpired = isNativeCitizen ? false : daysLeft <= 0 || !isActive;

  // First name extraction
  const firstName =
    user?.legalFirstName ||
    (user?.fullName ? user.fullName.split(" ")[0] : "Traveler");

  // One-tap +90 Days Extension
  const handleExtendPass = async () => {
    if (isNativeCitizen) {
      Alert.alert(
        "Citizen Status Active",
        `You are a verified native citizen of ${currentCountry.name}. Your right of residence is permanent and does not expire. Extension is only required when visiting foreign jurisdictions.`,
        [{ text: "OK" }],
      );
      return;
    }
    setJurisdictionModalVisible(true);
  };

  // Host Country Selector callback
  const handleSelectCountry = (country: CountryItem) => {
    setCurrentCountry(country);
  };

  // Jurisdiction Payment & Visit Information Complete
  const handleJurisdictionPaymentComplete = async (data: {
    visitReason: string;
    homeAddress: string;
    isWorking: boolean;
    workAddress?: string;
    workEmail?: string;
    workPhone?: string;
    newExpireDate: number;
  }) => {
    if (!user?.id) return;
    try {
      const updatedUser: UserProfile = {
        ...user,
        flexiHostCountry: currentCountry.name,
        flexiPassActive: true,
        flexiPassExpireDate: data.newExpireDate,
        flexiVisitReason: data.visitReason,
        flexiHomeAddress: data.homeAddress,
        flexiIsWorking: data.isWorking,
        flexiWorkAddress: data.workAddress,
        flexiWorkEmail: data.workEmail,
        flexiWorkPhone: data.workPhone,
        travelHistory: [
          {
            id: `tx-${Date.now()}`,
            timestamp: `${new Date().toISOString().split("T")[0]} 09:15 CAT`,
            country: currentCountry.name,
            checkpointName: `${currentCountry.name} Border Management Authority`,
            direction: "INGRESS",
            officerBadge: "BMA-8842",
            status: "APPROVED",
            notes: `90-Day Legal Emergency Residence Pass registered for reason: ${data.visitReason}.`,
          },
          ...(user.travelHistory || []),
        ],
      };

      dispatch(setUser(updatedUser));

      // Persist to Firestore
      try {
        const userRef = doc(db, "users", user.id);
        await updateDoc(userRef, {
          flexiHostCountry: currentCountry.name,
          flexiPassActive: true,
          flexiPassExpireDate: data.newExpireDate,
          flexiVisitReason: data.visitReason,
          flexiHomeAddress: data.homeAddress,
          flexiIsWorking: data.isWorking,
          flexiWorkAddress: data.workAddress || null,
          flexiWorkEmail: data.workEmail || null,
          flexiWorkPhone: data.workPhone || null,
          travelHistory: updatedUser.travelHistory,
        });
      } catch (e) {
        console.log("Could not update Firestore user record:", e);
      }
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.message || "Failed to update jurisdiction authorization.",
      );
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitleAlign: "left",
          headerTitle: () => <FlexiPassLogo size="md" variant="horizontal" />,
          headerStyle: {
            backgroundColor: "#FFFFFF",
          },
          headerShadowVisible: false,
          headerRight: () => (
            <View style={styles.headerRightContainer}>
              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={() => router.push("/notifications")}
                activeOpacity={0.75}
              >
                <Bell size={18} color="#0F172A" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={() => router.push("/settings" as any)}
                activeOpacity={0.75}
              >
                <Settings size={18} color="#0F172A" />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <Screen scrollable unsafe backgroundColor="#F8FAFC">
        <View style={styles.dashboardContainer}>
          {/* ─── Simple Welcome on Top of ID Card ─── */}
          <View style={styles.welcomeSimpleRow}>
            <Text style={styles.welcomeSimpleGreeting} numberOfLines={1}>
              Welcome,{" "}
              <Text style={styles.welcomeSimpleName}>
                {user?.fullName || firstName}
              </Text>
            </Text>
          </View>

          {/* ─── Country Selector (Active Geolocation & Territory Switcher) ─── */}
          <View style={styles.countrySelectorWrapper}>
            <CountrySelector
              selectedIsoCode={currentCountry.isoCode}
              onSelectCountry={handleSelectCountry}
              hideLabel
              triggerStyle={styles.countrySelectorTrigger}
            />
          </View>

          {/* ─── Unauthorized Jurisdiction Callout (if not allowed in territory) ─── */}
          {!isAllowedInTerritory && (
            <View style={styles.unauthorizedCard}>
              <View style={styles.unauthorizedHeader}>
                <View style={styles.unauthorizedIconCircle}>
                  <AlertTriangle size={18} color="#DC2626" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.unauthorizedTitle}>
                    Current Jurisdiction: {currentCountry.name}
                  </Text>
                  <Text style={styles.unauthorizedBadge}>PERMIT REQUIRED</Text>
                </View>
              </View>

              <Text style={styles.unauthorizedBody}>
                You are currently in {currentCountry.name}. You do not hold an
                active legal emergency travel permit for this territory. Please
                state your reason of visit, addresses, and make a payment to
                extend/activate your pass.
              </Text>

              <TouchableOpacity
                style={styles.unauthorizedPayBtn}
                onPress={() => setJurisdictionModalVisible(true)}
                activeOpacity={0.85}
              >
                <Text style={styles.unauthorizedPayBtnText}>
                  Make Payment & Extend (+90 Days)
                </Text>
                <ArrowRight
                  size={15}
                  color="#FFFFFF"
                  style={{ marginLeft: 6 }}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* ─── Centerpiece: Flippable Illustrated ID Card ─── */}
          {user && (
            <FlexiPassCard
              user={{
                ...user,
                flexiHostCountry: currentCountry.name,
                flexiPassActive: isNativeCitizen
                  ? true
                  : Boolean(user.flexiPassActive),
              }}
              onExtend={handleExtendPass}
              onChangeHostCountry={() => setChangeCountryVisible(true)}
              onApply={() => setJurisdictionModalVisible(true)}
            />
          )}

          {/* ─── Key Travel Pass Metrics ─── */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeaderTitle}>Passholder Status</Text>
            <View style={styles.liveIndicator}>
              <View style={styles.livePulseDot} />
              <Text style={styles.liveIndicatorText}>LIVE STATUS</Text>
            </View>
          </View>

          <View style={styles.statsGrid}>
            {/* Metric 1: Remaining Days Button */}
            <TouchableOpacity
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={handleExtendPass}
            >
              <View style={styles.statCardTopRow}>
                <View
                  style={[
                    styles.statIconBox,
                    {
                      backgroundColor: isNativeCitizen
                        ? "#ECFDF5"
                        : isExpired
                          ? "#FEE2E2"
                          : daysLeft < 8
                            ? "#FEF3C7"
                            : "#ECFDF5",
                    },
                  ]}
                >
                  <Clock
                    size={18}
                    color={
                      isNativeCitizen
                        ? "#059669"
                        : isExpired
                          ? "#EF4444"
                          : daysLeft < 8
                            ? "#D97706"
                            : "#059669"
                    }
                  />
                </View>
                <ChevronRight size={14} color="#94A3B8" />
              </View>
              <View style={styles.statCardBottom}>
                <Text
                  style={[
                    styles.statValue,
                    {
                      color: isNativeCitizen
                        ? "#059669"
                        : isExpired
                          ? "#EF4444"
                          : daysLeft < 8
                            ? "#D97706"
                            : "#0F172A",
                    },
                  ]}
                >
                  {isNativeCitizen
                    ? "Permanent"
                    : isExpired
                      ? "0 Days"
                      : `${daysLeft} Days`}
                </Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                  {isNativeCitizen
                    ? `Citizen of ${currentCountry.name}`
                    : `Remaining in ${hostCountry}`}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Metric 2: Pass Status Button */}
            <TouchableOpacity
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/camera",
                  params: { mode: "scanner" },
                })
              }
            >
              <View style={styles.statCardTopRow}>
                <View
                  style={[
                    styles.statIconBox,
                    {
                      backgroundColor: !isAllowedInTerritory
                        ? "#FEE2E2"
                        : isNativeCitizen
                          ? "#ECFDF5"
                          : isExpired
                            ? "#FEE2E2"
                            : "#ECFDF5",
                    },
                  ]}
                >
                  <ShieldCheck
                    size={18}
                    color={
                      !isAllowedInTerritory
                        ? "#DC2626"
                        : isNativeCitizen
                          ? "#10B981"
                          : isExpired
                            ? "#EF4444"
                            : "#10B981"
                    }
                  />
                </View>
                <ChevronRight size={14} color="#94A3B8" />
              </View>
              <View style={styles.statCardBottom}>
                <Text
                  style={[
                    styles.statValue,
                    {
                      color: !isAllowedInTerritory
                        ? "#DC2626"
                        : isNativeCitizen
                          ? "#059669"
                          : isExpired
                            ? "#EF4444"
                            : "#059669",
                    },
                  ]}
                >
                  {!isAllowedInTerritory
                    ? "UNAUTHORIZED"
                    : isNativeCitizen
                      ? "CITIZEN"
                      : isExpired
                        ? "EXPIRED"
                        : "VERIFIED"}
                </Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                  Consular Status
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* ─── Quick Actions & Passholder Tools ─── */}
          <View style={[styles.sectionHeaderRow, { marginTop: spacing.lg }]}>
            <Text style={styles.sectionHeaderTitle}>Passholder Actions</Text>
          </View>

          <View style={styles.actionsGrid}>
            {/* Tool 1: Travel History */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setTravelHistoryVisible(true)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.actionIconBox,
                  { backgroundColor: "rgba(13, 148, 136, 0.12)" },
                ]}
              >
                <Compass size={22} color={colors.accent} />
              </View>
              <Text style={styles.actionCardTitle}>Travel History</Text>
              <Text style={styles.actionCardDesc}>
                View border crossings & stamps
              </Text>
            </TouchableOpacity>

            {/* Tool 2: Extend Pass (+90 Days) / Citizen Status */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={handleExtendPass}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.actionIconBox,
                  {
                    backgroundColor: isNativeCitizen
                      ? "rgba(16, 185, 129, 0.14)"
                      : "rgba(245, 158, 11, 0.14)",
                  },
                ]}
              >
                {isNativeCitizen ? (
                  <ShieldCheck size={22} color="#059669" />
                ) : (
                  <RefreshCw size={22} color="#D97706" />
                )}
              </View>
              <Text style={styles.actionCardTitle}>
                {isNativeCitizen ? "Citizen Status" : "Extend & Pay"}
              </Text>
              <Text style={styles.actionCardDesc}>
                {isNativeCitizen
                  ? "Permanent residence"
                  : "+90 days authorization"}
              </Text>
            </TouchableOpacity>

            {/* Tool 3: Wanted Registry */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setWantedPersonsVisible(true)}
              activeOpacity={0.8}
            >
              <View
                style={[styles.actionIconBox, { backgroundColor: "#FEE2E2" }]}
              >
                <ShieldAlert size={22} color="#DC2626" />
              </View>
              <Text style={styles.actionCardTitle}>Wanted Registry</Text>
              <Text style={styles.actionCardDesc}>
                Interpol red notice bulletins
              </Text>
            </TouchableOpacity>

            {/* Tool 4: FlexiPass Camera Scanner */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() =>
                router.push({
                  pathname: "/camera",
                  params: { mode: "scanner" },
                })
              }
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.actionIconBox,
                  { backgroundColor: "rgba(16, 185, 129, 0.12)" },
                ]}
              >
                <QrCode size={22} color="#059669" />
              </View>
              <Text style={styles.actionCardTitle}>FlexiPass Scanner</Text>
              <Text style={styles.actionCardDesc}>
                Live camera QR verification
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Screen>

      {/* ─── Modals ─── */}
      <ChangeHostCountryModal
        visible={changeCountryVisible}
        user={user!}
        currentHostCountry={hostCountry}
        onClose={() => setChangeCountryVisible(false)}
        onCountryChanged={(updated) => {
          if (user) dispatch(setUser({ ...user, ...updated }));
        }}
      />

      {user && (
        <JurisdictionPaymentModal
          visible={jurisdictionModalVisible}
          hostCountry={currentCountry.name}
          user={user}
          onClose={() => setJurisdictionModalVisible(false)}
          onComplete={handleJurisdictionPaymentComplete}
        />
      )}

      {user && (
        <TravelHistoryModal
          visible={travelHistoryVisible}
          user={user}
          onClose={() => setTravelHistoryVisible(false)}
        />
      )}

      <WantedPersonsModal
        visible={wantedPersonsVisible}
        onClose={() => setWantedPersonsVisible(false)}
      />
    </>
  );
}

// ──────────────────────────────────────────────────────────
// STYLES
// ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  dashboardContainer: {
    paddingHorizontal: 0,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl * 2,
  },
  headerRightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginRight: 6,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  // Welcome Simple on Top of Card
  welcomeSimpleRow: {
    paddingTop: spacing.xs,
    paddingBottom: 2,
  },
  welcomeSimpleGreeting: {
    fontSize: 16,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    letterSpacing: -0.2,
  },
  welcomeSimpleName: {
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },

  // Country Selector Wrapper
  countrySelectorWrapper: {
    marginTop: 6,
    marginBottom: 10,
  },
  countrySelectorTrigger: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  // Unauthorized Jurisdiction Alert Card
  unauthorizedCard: {
    marginBottom: 14,
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#FCA5A5",
    padding: 14,
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  unauthorizedHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  unauthorizedIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  unauthorizedTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#991B1B",
  },
  unauthorizedBadge: {
    fontSize: 9.5,
    fontFamily: FONT_BOLD,
    color: "#DC2626",
    letterSpacing: 0.5,
  },
  unauthorizedBody: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#7F1D1D",
    lineHeight: 18,
    marginBottom: 12,
  },
  unauthorizedPayBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DC2626",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  unauthorizedPayBtnText: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },

  // Section Headers
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.md,
    marginBottom: spacing.xs + 2,
  },
  sectionHeaderTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
    marginRight: 5,
  },
  liveIndicatorText: {
    fontSize: 9,
    fontFamily: FONT_BOLD,
    color: "#059669",
    letterSpacing: 0.8,
  },

  // Stats Grid (Strict 2-in-a-row layout)
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  statCard: {
    width: "48.2%",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 13,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    minHeight: 104,
    justifyContent: "space-between",
  },
  statCardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  statIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statCardBottom: {
    marginTop: 2,
  },
  statValue: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: 10.5,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },

  // Actions Grid (Strict 2-in-a-row layout)
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  actionCard: {
    width: "48.2%",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  actionCardTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  actionCardDesc: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
});
