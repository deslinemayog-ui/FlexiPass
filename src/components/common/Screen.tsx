import { StatusBar } from "expo-status-bar";
import React from "react";
import { StyleSheet, View, ViewStyle, RefreshControlProps } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "../../theme";
import { GradientView } from "./GradientView";

interface ScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  backgroundColor?: string;
  gradientColors?: readonly [string, string, ...string[]];
  statusBarStyle?: "dark" | "light" | "auto";
  unsafe?: boolean;
  keyboardAvoiding?: boolean;
  keyboardVerticalOffset?: number;
  bottomOffset?: number;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}

export const Screen: React.FC<ScreenProps> = ({
  children,
  scrollable = true,
  style,
  contentContainerStyle,
  backgroundColor,
  gradientColors = ["#C8EEDB", "#DDF5EA", "#FFFFFF"],
  statusBarStyle = "dark",
  unsafe = false,
  bottomOffset = 64,
  refreshControl,
}) => {
  const insets = useSafeAreaInsets();

  /*
   * The top of the actual application content.
   */
  const topInset = unsafe ? 0 : insets.top + 6;

  /*
   * IMPORTANT:
   *
   * Instead of only adding bottom padding to the content,
   * we reserve the Android system navigation area OUTSIDE
   * of the ScrollView itself.
   */
  const bottomInset = unsafe ? 64 : insets.bottom;

  const colorsToUse = backgroundColor
    ? ([backgroundColor, backgroundColor] as const)
    : gradientColors;

  const content = scrollable ? (
    <KeyboardAwareScrollView
      bottomOffset={bottomOffset}
      refreshControl={refreshControl}
      style={[
        styles.container,
        {
          marginBottom: bottomInset,
        },
      ]}
      contentContainerStyle={[
        styles.scrollContent,
        contentContainerStyle,
        {
          paddingTop: topInset,
          paddingBottom: 110,
        },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {children}
    </KeyboardAwareScrollView>
  ) : (
    <View
      style={[
        styles.container,
        styles.nonScrollContent,
        {
          marginTop: topInset,
          marginBottom: bottomInset,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  return (
    <View style={styles.outerContainer}>
      <StatusBar style={statusBarStyle} />

      {/* Background remains edge-to-edge */}
      <GradientView colors={colorsToUse} style={StyleSheet.absoluteFill} />

      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: "#F2FAF6",
  },

  container: {
    flex: 1,
    backgroundColor: "transparent",
  },

  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  nonScrollContent: {
    paddingHorizontal: spacing.lg,
  },
});
