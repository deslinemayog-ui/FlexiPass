import { Tabs } from "expo-router";
import { Home, QrCode, ShieldCheck } from "lucide-react-native";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, FONT_BOLD, typography } from "../../theme";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  // Edge-to-edge safe bottom positioning:
  // Lifts the floating tab bar safely above Android 3-button/gesture bars and iOS home bar
  const bottomPosition =
    insets.bottom > 0
      ? insets.bottom + 10
      : Platform.OS === "android"
        ? 20
        : 16;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: "transparent" },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          position: "absolute",
          bottom: bottomPosition,
          left: 20,
          right: 20,
          backgroundColor: "#FFFFFF",
          borderRadius: 28,
          borderTopWidth: 0,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          borderWidth: 3,
          borderColor: "#C8EEDB",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 10,
          marginHorizontal: 10,
        },
        tabBarLabelStyle: {
          ...typography.caption,
          fontFamily: FONT_BOLD,
          fontSize: 11,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="pass"
        options={{
          title: "FlexiPass",
          tabBarIcon: ({ color, size }) => (
            <ShieldCheck color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="verify"
        options={{
          title: "Verify",
          tabBarIcon: ({ color, size }) => (
            <QrCode color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
