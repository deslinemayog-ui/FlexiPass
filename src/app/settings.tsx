import * as Clipboard from "expo-clipboard";
import { Stack, useRouter } from "expo-router";
import {
  ArrowLeft,
  ChevronRight,
  Copy,
  FileText,
  Fingerprint,
  Info,
  LogOut,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { doc, updateDoc } from "firebase/firestore";
import { Screen } from "../components/common/Screen";
import {
  logout,
  setBiometricsEnabled,
  setUser,
} from "../features/auth/authSlice";
import { auth, db } from "../services/firebase";
import { storageService } from "../services/storage/storage";
import {
  selectCurrentUser,
  useAppDispatch,
  useAppSelector,
} from "../store/hooks";
import { colors, FONT_BOLD, FONT_REGULAR, radius, spacing } from "../theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ──────────────────────────────────────────────────────────
// Sign Out Bottom-Sheet Modal
// ──────────────────────────────────────────────────────────
function SignOutModal({
  visible,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={modalStyles.sheet}>
          <View style={modalStyles.handle} />
          <View style={modalStyles.iconCircleDanger}>
            <LogOut size={26} color="#EF4444" />
          </View>

          <Text style={modalStyles.title}>Sign Out</Text>
          <Text style={modalStyles.subtitle}>
            Are you sure you want to sign out of FlexiPass? You will need your
            credentials to access your active emergency pass and verification
            barcode.
          </Text>

          <TouchableOpacity
            style={modalStyles.confirmBtnDanger}
            onPress={onConfirm}
            activeOpacity={0.8}
          >
            <LogOut size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={modalStyles.confirmBtnText}>Yes, Sign Out</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={modalStyles.cancelBtn}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={modalStyles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ──────────────────────────────────────────────────────────
// Edit Legal Name Modal
// ──────────────────────────────────────────────────────────
function EditNameModal({
  visible,
  initialFirstName,
  initialLastName,
  onClose,
  onSave,
}: {
  visible: boolean;
  initialFirstName: string;
  initialLastName: string;
  onClose: () => void;
  onSave: (first: string, last: string) => Promise<void>;
}) {
  const [first, setFirst] = useState(initialFirstName);
  const [last, setLast] = useState(initialLastName);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!first.trim() || !last.trim()) {
      Alert.alert(
        "Missing Name",
        "Please enter both first and last legal names.",
      );
      return;
    }
    setSaving(true);
    await onSave(first.trim(), last.trim());
    setSaving(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={modalStyles.sheet}>
          <View style={modalStyles.handle} />
          <Text style={modalStyles.title}>Edit Legal Name</Text>
          <Text style={modalStyles.subtitle}>
            Ensure your name matches your uploaded identity document.
          </Text>

          <View style={{ width: "100%", marginVertical: spacing.md }}>
            <Text style={styles.inputLabel}>LEGAL FIRST NAME</Text>
            <TextInput
              style={styles.textInput}
              value={first}
              onChangeText={setFirst}
              placeholder="First Name"
              placeholderTextColor="#94A3B8"
            />

            <Text style={[styles.inputLabel, { marginTop: 12 }]}>
              LEGAL SURNAME
            </Text>
            <TextInput
              style={styles.textInput}
              value={last}
              onChangeText={setLast}
              placeholder="Last Name"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <TouchableOpacity
            style={modalStyles.confirmBtnPrimary}
            onPress={handleSubmit}
            disabled={saving}
            activeOpacity={0.8}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={modalStyles.confirmBtnText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={modalStyles.cancelBtn}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={modalStyles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ──────────────────────────────────────────────────────────
// MAIN SETTINGS COMPONENT
// ──────────────────────────────────────────────────────────
export default function SettingsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  const [signOutModalVisible, setSignOutModalVisible] = useState(false);
  const [editNameVisible, setEditNameVisible] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const isVerified = user?.kycStatus === "VERIFIED";
  const docNumber =
    user?.flexiPassNumber ||
    `FP-${user?.id ? user.id.slice(-6).toUpperCase() : "928371"}`;
  const hostCountry = user?.flexiHostCountry || "South Africa";
  const originCountry = user?.issuingCountry || user?.country || "Zimbabwe";

  const firstName =
    user?.legalFirstName ||
    (user?.fullName ? user.fullName.split(" ")[0] : "Traveler");
  const lastName =
    user?.legalLastName ||
    (user?.fullName ? user.fullName.split(" ").slice(1).join(" ") : "");

  const handleCopyDocId = async () => {
    await Clipboard.setStringAsync(docNumber);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleToggleBiometrics = async (val: boolean) => {
    dispatch(setBiometricsEnabled(val));
    if (user?.id) {
      try {
        const userRef = doc(db, "users", user.id);
        await updateDoc(userRef, { isBiometricsEnabled: val });
      } catch (err) {
        console.warn("Biometrics update warning:", err);
      }
    }
  };

  const handleSaveName = async (newFirst: string, newLast: string) => {
    if (!user?.id) return;
    const newFullName = `${newFirst} ${newLast}`.trim();
    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        legalFirstName: newFirst,
        legalLastName: newLast,
        fullName: newFullName,
      });

      const updated = {
        ...user,
        legalFirstName: newFirst,
        legalLastName: newLast,
        fullName: newFullName,
      };
      await storageService.setItem(
        storageService.STORAGE_KEYS.AUTH_USER,
        updated,
      );
      dispatch(setUser(updated));
      Alert.alert(
        "Name Updated",
        "Your legal name has been successfully updated.",
      );
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Failed to update name.");
    }
  };

  const handleConfirmSignOut = async () => {
    setSignOutModalVisible(false);
    try {
      await auth.signOut();
    } catch (e) {
      console.warn("Firebase signout warning:", e);
    }
    dispatch(logout());
    router.replace("/(auth)/welcome");
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Settings & Preferences",
          headerTitleStyle: {
            fontFamily: FONT_BOLD,
            fontSize: 17,
            color: "#0F172A",
          },
          headerStyle: {
            backgroundColor: "#FFFFFF",
          },
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <ArrowLeft size={20} color="#0F172A" />
            </TouchableOpacity>
          ),
        }}
      />

      <Screen scrollable unsafe backgroundColor="#FFFFFF">
        <View style={styles.container}>
          {/* ─── Profile Summary Hero Card ─── */}
          <View style={styles.profileHeroCard}>
            <View style={styles.profileHeroTop}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>
                  {firstName.charAt(0)}
                  {lastName ? lastName.charAt(0) : ""}
                </Text>
              </View>
              <View style={styles.profileHeroText}>
                <View style={styles.nameRow}>
                  <Text style={styles.heroName} numberOfLines={1}>
                    {user?.fullName || `${firstName} ${lastName}`}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setEditNameVisible(true)}
                    style={styles.editPill}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.editPillText}>Edit</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={handleCopyDocId}
                  style={styles.docIdRow}
                  activeOpacity={0.7}
                >
                  <Text style={styles.docIdText}>ID: {docNumber}</Text>
                  <Copy
                    size={12}
                    color={copiedId ? colors.accent : "#64748B"}
                    style={{ marginLeft: 5 }}
                  />
                  {copiedId && <Text style={styles.copiedBadge}>Copied!</Text>}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.heroDivider} />

            <View style={styles.heroFooterRow}>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatLabel}>ORIGIN</Text>
                <Text style={styles.heroStatValue}>{originCountry}</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatLabel}>HOST JURISDICTION</Text>
                <Text style={styles.heroStatValue}>{hostCountry}</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatLabel}>CREDENTIAL</Text>
                <View style={styles.verifiedBadgeInline}>
                  <ShieldCheck size={11} color="#059669" />
                  <Text style={styles.verifiedBadgeInlineText}>
                    {isVerified ? "VERIFIED" : "PENDING"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* ─── Section 1: Travel Documents & Accreditation ─── */}
          <Text style={styles.sectionHeader}>
            IDENTITY & TRAVEL CREDENTIALS
          </Text>
          <View style={styles.settingsGroupCard}>
            {/* Uploaded Travel Document */}
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => router.push("/document-upload")}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: "rgba(13, 148, 136, 0.1)" },
                ]}
              >
                <FileText size={18} color={colors.accent} />
              </View>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>
                  Uploaded Travel Document
                </Text>
                <Text style={styles.settingSubtitle}>
                  {user?.idType || "Passport"} •{" "}
                  {user?.idNumber
                    ? `••••${user.idNumber.slice(-4)}`
                    : "Verified ID File"}
                </Text>
              </View>
              <ChevronRight size={17} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.rowDivider} />

            {/* AI Biometric KYC */}
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => router.push("/kyc")}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: "rgba(99, 102, 241, 0.1)" },
                ]}
              >
                <Sparkles size={18} color="#6366F1" />
              </View>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Biometric Facial KYC</Text>
                <Text style={styles.settingSubtitle}>
                  {isVerified
                    ? "100% Face Liveness Match • Verified"
                    : "Run facial verification"}
                </Text>
              </View>
              <ChevronRight size={17} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* ─── Section 2: Security & App Access ─── */}
          <Text style={styles.sectionHeader}>SECURITY & APP PROTECTION</Text>
          <View style={styles.settingsGroupCard}>
            {/* Biometric Lock Toggle */}
            <View style={styles.settingRow}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: "rgba(16, 185, 129, 0.1)" },
                ]}
              >
                <Fingerprint size={18} color="#059669" />
              </View>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Biometric App Lock</Text>
                <Text style={styles.settingSubtitle}>
                  Require Face ID / Fingerprint on launch
                </Text>
              </View>
              <Switch
                value={Boolean(user?.isBiometricsEnabled)}
                onValueChange={handleToggleBiometrics}
                trackColor={{ false: "#CBD5E1", true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* ─── Section 3: Consular Rights & 24/7 Hotline ─── */}
          <Text style={styles.sectionHeader}>
            LEGAL RIGHTS & EMERGENCY HOTLINE
          </Text>
          <View style={styles.settingsGroupCard}>
            {/* Emergency Hotline Button */}
            <TouchableOpacity
              style={styles.hotlineRow}
              onPress={() => Linking.openURL("tel:112").catch(() => {})}
              activeOpacity={0.8}
            >
              <View style={styles.hotlineIconBox}>
                <PhoneCall size={18} color="#FFFFFF" />
              </View>
              <View style={styles.settingTextCol}>
                <Text style={styles.hotlineTitle}>
                  24/7 Consular Emergency Line
                </Text>
                <Text style={styles.hotlineSubtitle}>
                  Direct emergency transit & legal repatriation support
                </Text>
              </View>
              <ChevronRight size={17} color="#0D9488" />
            </TouchableOpacity>

            <View style={styles.rowDivider} />

            {/* Jurisdiction Protection Details */}
            <View style={styles.rightsContainer}>
              <View style={styles.rightsItem}>
                <Text style={styles.rightsLabel}>Issuing Authority:</Text>
                <Text style={styles.rightsValue}>
                  Dept of Consular & Immigration Affairs
                </Text>
              </View>
              <View style={styles.rightsItem}>
                <Text style={styles.rightsLabel}>Protection Type:</Text>
                <Text style={styles.rightsValue}>
                  Consular Repatriation & Emergency Stay
                </Text>
              </View>
            </View>
          </View>

          {/* ─── Section 4: App Information ─── */}
          <Text style={styles.sectionHeader}>ABOUT FLEXIPASS</Text>
          <View style={styles.settingsGroupCard}>
            <View style={styles.settingRow}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: "rgba(100, 116, 139, 0.1)" },
                ]}
              >
                <Info size={18} color="#64748B" />
              </View>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Application Version</Text>
                <Text style={styles.settingSubtitle}>
                  v2.4.0 (Official Sovereign Release)
                </Text>
              </View>
              <Text style={styles.versionBadge}>Up to Date</Text>
            </View>
          </View>

          {/* ─── Sign Out Button ─── */}
          <TouchableOpacity
            style={styles.signOutBtn}
            onPress={() => setSignOutModalVisible(true)}
            activeOpacity={0.8}
          >
            <LogOut size={18} color="#EF4444" style={{ marginRight: 8 }} />
            <Text style={styles.signOutBtnText}>Sign Out of FlexiPass</Text>
          </TouchableOpacity>

          <View style={styles.footerWrap}>
            <Text style={styles.footerNote}>
              FlexiPass Emergency Travel Document • Encrypted & Sovereign
            </Text>
          </View>
        </View>
      </Screen>

      {/* ─── Modals ─── */}
      <EditNameModal
        visible={editNameVisible}
        initialFirstName={firstName}
        initialLastName={lastName}
        onClose={() => setEditNameVisible(false)}
        onSave={handleSaveName}
      />

      <SignOutModal
        visible={signOutModalVisible}
        onClose={() => setSignOutModalVisible(false)}
        onConfirm={handleConfirmSignOut}
      />
    </>
  );
}

// ──────────────────────────────────────────────────────────
// STYLES
// ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
  container: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl * 2,
  },

  // Profile Hero Card
  profileHeroCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    marginBottom: spacing.lg,
  },
  profileHeroTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#0D9488",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#A7F3D0",
  },
  avatarInitials: {
    fontSize: 20,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
  profileHeroText: {
    flex: 1,
    marginLeft: 14,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroName: {
    fontSize: 17,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    flex: 1,
    marginRight: 8,
  },
  editPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: "rgba(13, 148, 136, 0.12)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(13, 148, 136, 0.25)",
  },
  editPillText: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: colors.accent,
  },
  docIdRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  docIdText: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
  },
  copiedBadge: {
    fontSize: 10,
    fontFamily: FONT_BOLD,
    color: colors.accent,
    marginLeft: 6,
  },
  heroDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 14,
  },
  heroFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroStatItem: {
    alignItems: "center",
    flex: 1,
  },
  heroStatLabel: {
    fontSize: 9.5,
    fontFamily: FONT_BOLD,
    color: "#94A3B8",
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  heroStatValue: {
    fontSize: 12.5,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  heroStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#E2E8F0",
  },
  verifiedBadgeInline: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  verifiedBadgeInlineText: {
    fontSize: 10,
    fontFamily: FONT_BOLD,
    color: "#059669",
    marginLeft: 3,
  },

  // Sections
  sectionHeader: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: "#94A3B8",
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 2,
  },
  settingsGroupCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: spacing.lg,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  settingTextCol: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  settingTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  settingSubtitle: {
    fontSize: 11.5,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginLeft: 62,
  },
  versionBadge: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    color: "#059669",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },

  // Hotline Row
  hotlineRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  hotlineIconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: "#0D9488",
    alignItems: "center",
    justifyContent: "center",
  },
  hotlineTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0D9488",
  },
  hotlineSubtitle: {
    fontSize: 11.5,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    marginTop: 2,
  },
  rightsContainer: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "rgba(241, 245, 249, 0.6)",
  },
  rightsItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  rightsLabel: {
    fontSize: 11.5,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
  },
  rightsValue: {
    fontSize: 11.5,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    maxWidth: "55%",
    textAlign: "right",
  },

  // Sign out button
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: spacing.xs,
  },
  signOutBtnText: {
    color: "#EF4444",
    fontFamily: FONT_BOLD,
    fontSize: 14,
  },
  footerWrap: {
    alignItems: "center",
    marginTop: spacing.lg,
  },
  footerNote: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    color: "#94A3B8",
    textAlign: "center",
  },

  // Text Input
  inputLabel: {
    fontSize: 10.5,
    fontFamily: FONT_BOLD,
    color: "#64748B",
    marginBottom: 5,
    letterSpacing: 0.6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: FONT_REGULAR,
    color: colors.text,
    backgroundColor: "#F8FAFC",
  },
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.xl,
    paddingTop: 12,
    paddingBottom: 36,
    alignItems: "center",
  },
  handle: {
    width: 44,
    height: 5,
    backgroundColor: "#CBD5E1",
    borderRadius: 3,
    marginBottom: 16,
  },
  iconCircleDanger: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: spacing.md,
  },
  confirmBtnDanger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EF4444",
    width: "100%",
    paddingVertical: 14,
    borderRadius: radius.md,
    marginTop: 8,
  },
  confirmBtnPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
    width: "100%",
    paddingVertical: 14,
    borderRadius: radius.md,
    marginTop: 8,
  },
  confirmBtnText: {
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
    fontSize: 14,
  },
  cancelBtn: {
    paddingVertical: 12,
    width: "100%",
    alignItems: "center",
    marginTop: 6,
  },
  cancelBtnText: {
    color: "#64748B",
    fontFamily: FONT_BOLD,
    fontSize: 14,
  },
});
