import { useRouter } from "expo-router";
import {
  ChevronRight,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react-native";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Button } from "../../components/common/Button";
import { FlexiPassLogo } from "../../components/common/FlexiPassLogo";
import { Screen } from "../../components/common/Screen";
import {
  colors,
  FONT_BOLD,
  FONT_REGULAR,
  radius,
  spacing,
  typography,
} from "../../theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface CarouselSlide {
  id: string;
  badge: string;
  badgeIcon: React.ReactNode;
  title: string;
  subtitle: string;
  illustration: any;
}

export default function WelcomeScreen() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const slides: CarouselSlide[] = [
    {
      id: "1",
      badge: "EMERGENCY TRAVEL PASS",
      badgeIcon: <Shield size={13} color={colors.accent} />,
      title: "Emergency Travel Pass",
      subtitle: "Instant host country credential & legal clearance",
      illustration: require("../../../assets/images/welcome-pass-doc.png"),
    },
    {
      id: "2",
      badge: "OFFICIAL QR CLEARANCE",
      badgeIcon: <ShieldCheck size={13} color="#10B981" />,
      title: "Border QR Clearance",
      subtitle: "Scannable official status for immigration officers",
      illustration: require("../../../assets/images/welcome-qr-scan.png"),
    },
    {
      id: "3",
      badge: "BIOMETRIC VERIFICATION",
      badgeIcon: <Sparkles size={13} color="#6366F1" />,
      title: "Biometric Identity KYC",
      subtitle: "Fast facial match and secure digital accreditation",
      illustration: require("../../../assets/images/welcome-ai-kyc.png"),
    },
  ];

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    if (index >= 0 && index < slides.length) {
      setActiveIndex(index);
    }
  };

  const handleNext = () => {
    if (activeIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: activeIndex + 1,
        animated: true,
      });
    } else {
      router.push("/(auth)/login");
    }
  };

  const handleSkip = () => {
    router.push("/(auth)/login");
  };

  const renderSlide = ({ item }: { item: CarouselSlide }) => {
    return (
      <View style={styles.slide}>
        {/* Passport / Emergency Credential Illustration */}
        <View style={styles.heroSection}>
          <View style={styles.illustrationWrap}>
            <Image
              source={item.illustration}
              style={styles.illustrationImg}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Minimal, Punchy Text Area */}
        <View style={styles.textSection}>
          <View style={styles.badgeRow}>
            {item.badgeIcon}
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>
    );
  };

  return (
    <Screen
      scrollable={false}
      statusBarStyle="dark"
      style={styles.screenOverride}
    >
      <View style={styles.container}>
        {/* Top App Header with Brand Logo & Skip Button */}
        <View style={styles.topBar}>
          <FlexiPassLogo size="md" variant="horizontal" />

          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>Skip</Text>
            <ChevronRight size={16} color={colors.accent} />
          </TouchableOpacity>
        </View>

        {/* Swipeable Carousel */}
        <FlatList
          ref={flatListRef}
          data={slides}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          decelerationRate="fast"
          snapToInterval={SCREEN_WIDTH}
          snapToAlignment="center"
          bounces={false}
          style={styles.carousel}
        />

        {/* Bottom Pagination Indicators & Actions */}
        <View style={styles.bottomArea}>
          {/* Animated Pagination Dots */}
          <View style={styles.paginationRow}>
            {slides.map((_, index) => {
              const isActive = index === activeIndex;
              return (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    isActive && styles.paginationDotActive,
                  ]}
                />
              );
            })}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <Button
              title={activeIndex === slides.length - 1 ? "Get Started" : "Next"}
              onPress={handleNext}
              variant="primary"
              size="lg"
              style={styles.primaryActionBtn}
            />

            <TouchableOpacity
              onPress={handleSkip}
              style={styles.loginLinkButton}
              activeOpacity={0.7}
            >
              <Text style={styles.loginLinkText}>
                Already have an account?{" "}
                <Text style={styles.loginLinkHighlight}>Log In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenOverride: {
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  brandLogo: {
    width: 32,
    height: 32,
    tintColor: colors.success,
    marginRight: 8,
    transform: [{ scale: 1.4 }],
  },
  brandTitle: {
    ...typography.heading3,
    color: colors.success,
    fontFamily: FONT_BOLD,
    fontSize: 20,
    letterSpacing: -0.5,
  },
  skipButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: spacing.sm + 2,
    backgroundColor: "rgba(13, 148, 136, 0.1)",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(13, 148, 136, 0.25)",
  },
  skipText: {
    ...typography.caption,
    color: colors.accent,
    fontFamily: FONT_BOLD,
    marginRight: 2,
    fontSize: 12,
  },
  carousel: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    paddingHorizontal: spacing.xl,
    justifyContent: "center",
    alignItems: "center",
  },
  heroSection: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    elevation: 0,
    shadowOpacity: 0,
  },
  illustrationWrap: {
    width: Math.min(SCREEN_WIDTH * 0.88, 300),
    height: Math.min(SCREEN_WIDTH * 0.88, 300),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    elevation: 0,
    shadowColor: "transparent",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  illustrationImg: {
    width: "100%",
    height: "100%",
  },
  textSection: {
    alignItems: "center",
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(13, 148, 136, 0.1)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs - 1,
    borderRadius: radius.full,
    marginBottom: spacing.xs + 2,
    borderWidth: 1,
    borderColor: "rgba(13, 148, 136, 0.2)",
  },
  badgeText: {
    ...typography.caption,
    color: colors.accent,
    fontFamily: FONT_BOLD,
    marginLeft: 5,
    letterSpacing: 0.5,
    fontSize: 10,
  },
  title: {
    ...typography.heading2,
    color: colors.primary,
    textAlign: "center",
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -0.5,
    fontFamily: FONT_BOLD,
  },
  subtitle: {
    ...typography.body2,
    color: colors.textSecondary,
    textAlign: "center",
    fontFamily: FONT_REGULAR,
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 280,
  },
  bottomArea: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md * 4,
  },
  paginationRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: spacing.md,
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(15, 23, 42, 0.15)",
  },
  paginationDotActive: {
    width: 26,
    backgroundColor: colors.accent,
    borderRadius: 4,
  },
  actionButtons: {
    gap: spacing.xs + 2,
  },
  primaryActionBtn: {
    width: "100%",
    backgroundColor: colors.accent,
  },
  loginLinkButton: {
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
  loginLinkText: {
    ...typography.body2,
    color: colors.textSecondary,
    fontSize: 13,
  },
  loginLinkHighlight: {
    color: colors.accent,
    fontFamily: FONT_BOLD,
  },
});
