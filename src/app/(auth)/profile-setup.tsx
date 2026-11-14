import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, setDoc } from "firebase/firestore";
import { ArrowRight, CheckCircle2, User } from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import { Button } from "../../components/common/Button";
import { Input } from "../../components/common/Input";
import { Screen } from "../../components/common/Screen";
import { setUser } from "../../features/auth/authSlice";
import { fetchNotifications } from "../../features/notifications/notificationSlice";
import { fetchWalletData } from "../../features/wallet/walletSlice";
import { db } from "../../services/firebase";
import { storageService } from "../../services/storage/storage";
import { useAppDispatch } from "../../store/hooks";
import {
  colors,
  FONT_BOLD,
  FONT_REGULAR,
  radius,
  spacing,
  typography,
} from "../../theme";
import { UserProfile } from "../../types/user";
import { generateAccountNumber } from "../../utils/account";

type GenderOption = "Male" | "Female";

export default function ProfileSetupScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{
    phone?: string;
    displayPhone?: string;
    countryCode?: string;
    countryIso?: string;
    google?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    uid?: string;
    avatarUrl?: string;
  }>();

  const isGoogle = params.google === "true";

  // Auto-populate first and last name from Google if available
  const [legalFirstName, setLegalFirstName] = useState(params.firstName || "");
  const [legalLastName, setLegalLastName] = useState(params.lastName || "");
  const [gender, setGender] = useState<GenderOption>("Male");
  const [loading, setLoading] = useState(false);
  const [firstNameError, setFirstNameError] = useState<string | null>(null);
  const [lastNameError, setLastNameError] = useState<string | null>(null);

  const genderOptions: Array<{
    id: GenderOption;
    label: string;
    icon: string;
  }> = [
    { id: "Male", label: "Male", icon: "👨" },
    { id: "Female", label: "Female", icon: "👩" },
  ];

  const handleCompleteSetup = async () => {
    let valid = true;

    if (!legalFirstName.trim()) {
      setFirstNameError("Please enter your legal first name");
      valid = false;
    } else {
      setFirstNameError(null);
    }

    if (!legalLastName.trim()) {
      setLastNameError("Please enter your legal surname");
      valid = false;
    } else {
      setLastNameError(null);
    }

    if (!valid) return;

    setLoading(true);

    try {
      const uid = params.uid || `user_${Date.now()}`;
      const fullName = `${legalFirstName.trim()} ${legalLastName.trim()}`;
      const email =
        params.email ||
        (params.phone
          ? `${params.phone.replace(/\D/g, "")}@flexipass.app`
          : `${uid}@flexipass.app`);

      const profile: UserProfile = {
        id: uid,
        accountNumber: generateAccountNumber(uid),
        fullName,
        legalFirstName: legalFirstName.trim(),
        legalLastName: legalLastName.trim(),
        gender,
        email,
        phone: params.phone || "",
        avatarUrl: params.avatarUrl || "",
        kycLevel: "LEVEL_1",
        kycStatus: "PENDING",
        idNumber: "",
        isBiometricsEnabled: false,
        isPinSet: false,
        pin: "000000",
        createdAt: new Date().toISOString(),
        balances: [
          { currency: "ZAR", symbol: "R", available: 0, reserved: 0 },
          { currency: "USD", symbol: "$", available: 0, reserved: 0 },
        ],
      };

      // 1. Write user profile to Firestore
      try {
        const userRef = doc(db, "users", uid);
        await setDoc(userRef, profile, { merge: true });
        console.log(`✅ User profile ${uid} persisted in Firestore`);
      } catch (firestoreErr) {
        console.warn("Could not write profile to Firestore:", firestoreErr);
      }

      // 2. Persist in AsyncStorage
      await storageService.setItem(
        storageService.STORAGE_KEYS.AUTH_USER,
        profile,
      );

      // 3. Set Redux user and authenticate
      dispatch(setUser(profile));

      // 4. Fetch fresh data for the newly registered account
      await Promise.all([
        dispatch(fetchWalletData()),
        dispatch(fetchNotifications()),
      ]);

      setLoading(false);

      // 5. Navigate: Send to document-upload first to provide ID/Passport before KYC face matching
      if (profile.kycStatus !== "VERIFIED") {
        router.replace("/document-upload");
      } else {
        router.replace("/profile");
      }
    } catch (err: any) {
      setLoading(false);
      console.error("Profile creation error:", err);
      Alert.alert(
        "Setup Error",
        err?.message || "Failed to complete profile setup. Please try again.",
      );
    }
  };

  return (
    <Screen scrollable={false} unsafe backgroundColor={colors.background}>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
        style={styles.keyboardContainer}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header Description */}
          <View style={styles.headerBox}>
            <View style={styles.iconCircle}>
              <User size={32} color={colors.accent} />
            </View>
            <Text style={styles.title}>
              {isGoogle ? "Verify Your Legal Name" : "Personal Details"}
            </Text>
            <Text style={styles.subtitle}>
              Please provide your full legal name and gender as they appear on
              your government ID.
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Legal First Name */}
            <Input
              label="Legal First Name"
              placeholder="e.g. Sipho"
              value={legalFirstName}
              onChangeText={(txt) => {
                setLegalFirstName(txt);
                if (firstNameError) setFirstNameError(null);
              }}
              error={firstNameError || undefined}
              leftIcon={<User size={18} color={colors.textSecondary} />}
              autoCapitalize="words"
            />

            {/* Legal Surname */}
            <View style={styles.fieldSpacing}>
              <Input
                label="Legal Surname"
                placeholder="e.g. Ndlovu"
                value={legalLastName}
                onChangeText={(txt) => {
                  setLegalLastName(txt);
                  if (lastNameError) setLastNameError(null);
                }}
                error={lastNameError || undefined}
                leftIcon={<User size={18} color={colors.textSecondary} />}
                autoCapitalize="words"
              />
            </View>

            {/* Gender Selection */}
            <View style={styles.genderContainer}>
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.genderOptionsRow}>
                {genderOptions.map((opt) => {
                  const isSelected = gender === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[
                        styles.genderChip,
                        isSelected && styles.genderChipSelected,
                      ]}
                      onPress={() => setGender(opt.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.genderEmoji}>{opt.icon}</Text>
                      <Text
                        style={[
                          styles.genderText,
                          isSelected && styles.genderTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                      {isSelected && (
                        <CheckCircle2
                          size={16}
                          color={colors.accent}
                          style={styles.checkIcon}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Default Password Info Callout */}

            {/* Submit Button */}
            <Button
              title="Continue to KYC & Pass"
              onPress={handleCompleteSetup}
              variant="primary"
              size="lg"
              loading={loading}
              icon={<ArrowRight size={18} color={colors.textWhite} />}
              style={styles.submitBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl + 40,
  },
  headerBox: {
    alignItems: "center",
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(217, 119, 6, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
    borderWidth: 1.5,
    borderColor: "rgba(217, 119, 6, 0.25)",
  },
  title: {
    ...typography.heading2,
    color: colors.primary,
    fontFamily: FONT_BOLD,
    textAlign: "center",
  },
  subtitle: {
    ...typography.body2,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  card: {
    marginTop: spacing.xs,
  },
  fieldSpacing: {
    marginTop: spacing.md,
  },
  genderContainer: {
    marginTop: spacing.lg,
  },
  fieldLabel: {
    ...typography.body2,
    fontFamily: FONT_BOLD,
    color: colors.text,
    marginBottom: spacing.xs + 2,
  },
  genderOptionsRow: {
    gap: spacing.xs + 2,
  },
  genderChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: radius.lg,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  genderChipSelected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(217, 119, 6, 0.06)",
  },
  genderEmoji: {
    fontSize: 18,
    marginRight: spacing.sm,
  },
  genderText: {
    ...typography.body2,
    color: colors.textSecondary,
    flex: 1,
    fontFamily: FONT_REGULAR,
  },
  genderTextSelected: {
    color: colors.primary,
    fontFamily: FONT_BOLD,
  },
  checkIcon: {
    marginLeft: spacing.xs,
  },
  passcodeCallout: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(217, 119, 6, 0.08)",
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: "rgba(217, 119, 6, 0.25)",
  },
  passcodeTextWrap: {
    marginLeft: spacing.sm + 2,
    flex: 1,
  },
  passcodeTitle: {
    ...typography.caption,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    fontSize: 13,
  },
  passcodeDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
    fontSize: 11,
  },
  submitBtn: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
  },
});
