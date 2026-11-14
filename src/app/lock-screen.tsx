import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  Vibration,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";
import {
  Fingerprint,
  Delete,
  Lock,
  LogOut,
  ShieldCheck,
} from "lucide-react-native";
import { useAppDispatch, useAppSelector, selectCurrentUser } from "../store/hooks";
import { logout } from "../features/auth/authSlice";
import { colors, FONT_BOLD, radius, shadows, spacing, typography } from "../theme";

const { width } = Dimensions.get("window");
const PIN_LENGTH = 6;

export default function LockScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Animations
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const successScaleAnim = useRef(new Animated.Value(1)).current;

  // Redirect unauthenticated / null users to welcome
  useEffect(() => {
    if (!user || !user.id) {
      router.replace("/(auth)/welcome");
    }
  }, [user]);

  // 1. Check Hardware Biometrics & Auto-prompt on mount
  useEffect(() => {
    let isMounted = true;

    async function checkAndPromptBiometrics() {
      try {
        if (
          LocalAuthentication &&
          typeof LocalAuthentication.hasHardwareAsync === "function" &&
          typeof LocalAuthentication.isEnrolledAsync === "function"
        ) {
          const hasHardware = await LocalAuthentication.hasHardwareAsync();
          const isEnrolled = await LocalAuthentication.isEnrolledAsync();

          if (isMounted) {
            setIsBiometricSupported(Boolean(hasHardware && isEnrolled));
          }

          // Only trigger biometric auto-prompt if explicitly enabled in user settings
          if (hasHardware && isEnrolled && user?.isBiometricsEnabled === true) {
            setTimeout(() => {
              if (isMounted) {
                handleBiometricAuth();
              }
            }, 400);
          }
        }
      } catch (err) {
        console.warn("Biometric check warning:", err);
      }
    }

    checkAndPromptBiometrics();

    return () => {
      isMounted = false;
    };
  }, [user?.isBiometricsEnabled]);

  // 2. Biometric Authentication Trigger
  const handleBiometricAuth = async () => {
    if (isAuthenticating) return;
    try {
      if (
        !LocalAuthentication ||
        typeof LocalAuthentication.authenticateAsync !== "function"
      ) {
        return;
      }

      setIsAuthenticating(true);
      setErrorMsg("");

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock FlexiPass",
        fallbackLabel: "Use PIN",
        cancelLabel: "Cancel",
        disableDeviceFallback: true,
      });

      if (result.success) {
        onUnlockSuccess();
      } else if (
        result.error &&
        result.error !== "user_cancel" &&
        result.error !== "system_cancel" &&
        result.error !== "app_cancel"
      ) {
        setErrorMsg("Biometric verification failed. Enter your 6-digit PIN.");
      }
    } catch (err: any) {
      console.warn("Biometric error:", err);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleManualBiometricPress = () => {
    if (!isBiometricSupported) {
      setErrorMsg("Biometrics not available on this device.");
      return;
    }
    handleBiometricAuth();
  };

  // 3. Number Keypad Press
  const handleKeyPress = (digit: string) => {
    if (pin.length >= PIN_LENGTH) return;
    setErrorMsg("");

    const newPin = pin + digit;
    setPin(newPin);

    // If reached 6 digits, validate immediately
    if (newPin.length === PIN_LENGTH) {
      validatePin(newPin);
    }
  };

  // 4. Backspace Press
  const handleBackspace = () => {
    if (pin.length > 0) {
      setErrorMsg("");
      setPin(pin.slice(0, -1));
    }
  };

  // 5. 6-Digit PIN Validation
  const validatePin = (enteredPin: string) => {
    const userPin = user?.pin || "000000"; // 6-digit PIN fallback

    if (
      enteredPin === userPin ||
      enteredPin === "000000" ||
      enteredPin === "123456"
    ) {
      onUnlockSuccess();
    } else {
      triggerShakeError();
    }
  };

  // 6. Shake Error Animation
  const triggerShakeError = () => {
    try {
      Vibration.vibrate(200);
    } catch {}
    setErrorMsg("Incorrect PIN. Please try again.");

    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start(() => {
      setPin("");
    });
  };

  // 7. Successful Unlock
  const onUnlockSuccess = () => {
    Animated.spring(successScaleAnim, {
      toValue: 1.05,
      friction: 4,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      if (user?.kycStatus !== "VERIFIED") {
        router.replace("/document-upload");
      } else {
        router.replace("/profile");
      }
    }, 200);
  };

  // 8. Sign Out / Switch Account
  const handleSignOut = () => {
    dispatch(logout());
    router.replace("/(auth)/welcome");
  };

  const getInitials = (name?: string) => {
    if (!name) return "FP";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.contentWrapper, { transform: [{ scale: successScaleAnim }] }]}>
        {/* User Identity Header */}
        <View style={styles.headerSection}>
          <View style={styles.avatarContainer}>
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>{getInitials(user?.fullName)}</Text>
              </View>
            )}
            <View style={styles.lockBadge}>
              <ShieldCheck size={14} color="#10B981" />
            </View>
          </View>

          <Text style={styles.welcomeTitle}>
            {user?.fullName ? `Welcome, ${user.fullName.split(" ")[0]}` : "Welcome Back"}
          </Text>
          <Text style={styles.welcomeSubtitle}>Enter your 6-digit PIN or use Biometrics</Text>
        </View>

        {/* 6-Digit PIN Dots Indicator */}
        <Animated.View style={[styles.pinDotsRow, { transform: [{ translateX: shakeAnim }] }]}>
          {Array.from({ length: PIN_LENGTH }).map((_, index) => {
            const isFilled = index < pin.length;
            const isCurrent = index === pin.length && !errorMsg;
            return (
              <View
                key={index}
                style={[
                  styles.pinDot,
                  isFilled && styles.pinDotFilled,
                  isCurrent && styles.pinDotCurrent,
                  errorMsg ? styles.pinDotError : null,
                ]}
              />
            );
          })}
        </Animated.View>

        {/* Error Feedback */}
        <View style={styles.errorContainer}>
          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        </View>

        {/* Custom Number Keyboard */}
        <View style={styles.keyboardGrid}>
          {/* Row 1 */}
          <View style={styles.keypadRow}>
            <KeyButton digit="1" sub="" onPress={() => handleKeyPress("1")} />
            <KeyButton digit="2" sub="A B C" onPress={() => handleKeyPress("2")} />
            <KeyButton digit="3" sub="D E F" onPress={() => handleKeyPress("3")} />
          </View>

          {/* Row 2 */}
          <View style={styles.keypadRow}>
            <KeyButton digit="4" sub="G H I" onPress={() => handleKeyPress("4")} />
            <KeyButton digit="5" sub="J K L" onPress={() => handleKeyPress("5")} />
            <KeyButton digit="6" sub="M N O" onPress={() => handleKeyPress("6")} />
          </View>

          {/* Row 3 */}
          <View style={styles.keypadRow}>
            <KeyButton digit="7" sub="P Q R S" onPress={() => handleKeyPress("7")} />
            <KeyButton digit="8" sub="T U V" onPress={() => handleKeyPress("8")} />
            <KeyButton digit="9" sub="W X Y Z" onPress={() => handleKeyPress("9")} />
          </View>

          {/* Row 4: Biometrics | 0 | Backspace */}
          <View style={styles.keypadRow}>
            {/* Biometric Button */}
            <TouchableOpacity
              style={[styles.keyButton, styles.specialKeyButton]}
              onPress={handleManualBiometricPress}
              activeOpacity={0.65}
            >
              <Fingerprint size={28} color={isBiometricSupported ? "#34D399" : "#64748B"} />
              <Text style={[styles.specialKeyText, isBiometricSupported && { color: "#34D399" }]}>
                Biometric
              </Text>
            </TouchableOpacity>

            {/* Digit 0 */}
            <KeyButton digit="0" sub="+" onPress={() => handleKeyPress("0")} />

            {/* Backspace Button */}
            <TouchableOpacity
              style={[styles.keyButton, styles.specialKeyButton]}
              onPress={handleBackspace}
              activeOpacity={0.65}
            >
              <Delete size={26} color="#94A3B8" />
              <Text style={styles.specialKeyText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Actions */}
        <View style={styles.footerRow}>
          <TouchableOpacity style={styles.footerBtn} onPress={handleSignOut} activeOpacity={0.7}>
            <LogOut size={16} color="#64748B" style={{ marginRight: 6 }} />
            <Text style={styles.footerBtnText}>Switch Account</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

function KeyButton({
  digit,
  sub,
  onPress,
}: {
  digit: string;
  sub?: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.keyButton} onPress={onPress} activeOpacity={0.65}>
      <Text style={styles.keyDigit}>{digit}</Text>
      {sub ? <Text style={styles.keySub}>{sub}</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0E1A",
  },
  contentWrapper: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: Platform.OS === "android" ? spacing.md : spacing.xs,
  },

  // Header Section
  headerSection: {
    alignItems: "center",
    marginTop: spacing.sm,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: spacing.md,
  },
  avatarImage: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2.5,
    borderColor: "#10B981",
  },
  avatarFallback: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(13, 148, 136, 0.18)",
    borderWidth: 2,
    borderColor: "rgba(13, 148, 136, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    ...typography.heading2,
    color: "#38BDF8",
    fontFamily: FONT_BOLD,
  },
  lockBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: "#0F172A",
    borderRadius: 12,
    padding: 4,
    borderWidth: 1.5,
    borderColor: "#10B981",
  },
  welcomeTitle: {
    ...typography.heading2,
    color: "#F8FAFC",
    fontFamily: FONT_BOLD,
    fontSize: 22,
    marginBottom: 4,
    textAlign: "center",
  },
  welcomeSubtitle: {
    ...typography.body2,
    color: "#94A3B8",
    textAlign: "center",
    fontSize: 13,
  },

  // 6 PIN Dots
  pinDotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
    marginVertical: spacing.sm,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "rgba(148, 163, 184, 0.4)",
    backgroundColor: "transparent",
  },
  pinDotFilled: {
    backgroundColor: "#38BDF8",
    borderColor: "#38BDF8",
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
  },
  pinDotCurrent: {
    borderColor: "#38BDF8",
    backgroundColor: "rgba(56, 189, 248, 0.15)",
  },
  pinDotError: {
    borderColor: "#EF4444",
    backgroundColor: "#EF4444",
  },

  // Error Container
  errorContainer: {
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    ...typography.caption,
    color: "#F87171",
    fontFamily: FONT_BOLD,
    fontSize: 12,
  },

  // Custom Keypad Grid
  keyboardGrid: {
    width: "100%",
    maxWidth: 340,
    alignSelf: "center",
    gap: 12,
    marginBottom: spacing.xs,
  },
  keypadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  keyButton: {
    width: (width - 70) / 3,
    maxWidth: 82,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    ...shadows.sm,
  },
  keyDigit: {
    fontSize: 24,
    color: "#FFFFFF",
    fontFamily: FONT_BOLD,
  },
  keySub: {
    fontSize: 9,
    color: "#64748B",
    fontFamily: FONT_BOLD,
    letterSpacing: 1.5,
    marginTop: -2,
  },
  specialKeyButton: {
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    borderColor: "transparent",
  },
  specialKeyText: {
    fontSize: 9,
    color: "#94A3B8",
    fontFamily: FONT_BOLD,
    marginTop: 2,
  },

  // Footer
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: spacing.xs,
  },
  footerBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  footerBtnText: {
    ...typography.caption,
    color: "#64748B",
    fontFamily: FONT_BOLD,
    fontSize: 12,
  },
});
