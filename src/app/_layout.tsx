import { useOTA } from "@/hooks/useOTA";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { ModalController } from "../components/modals/ModalController";
import { fetchCurrentUser } from "../features/auth/authSlice";
import { notificationService } from "../services/notifications/notificationService";
import {
  selectCurrentUser,
  useAppDispatch,
  useAppSelector,
} from "../store/hooks";
import { store } from "../store/store";
import { colors, FONT_BOLD } from "../theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

function NotificationResponseListener() {
  const router = useRouter();

  useEffect(() => {
    const handleNotificationData = (data?: Record<string, any>) => {
      if (!data) return;

      // 1. Explicit path / route
      if (data.url && typeof data.url === "string") {
        const path = data.url.startsWith("/") ? data.url : `/${data.url}`;
        router.push(path as any);
        return;
      }

      // 2. Notifications tab
      if (data.type === "notifications" || data.type === "general") {
        router.push("/notifications");
      }
    };

    // Listen for notification taps when the app is running in foreground / background
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response?.notification?.request?.content?.data;
        handleNotificationData(data);
      },
    );

    // Handle cold launch from a notification press
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response?.notification?.request?.content?.data) {
          handleNotificationData(response.notification.request.content.data);
        }
      })
      .catch((err) => console.warn("Notification last response error:", err));

    return () => {
      subscription.remove();
    };
  }, [router]);

  return null;
}

function SessionHydrationListener() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const ota = useOTA();
  // Automatically hydrate authenticated session from local storage or Firestore on app load / refresh
  useEffect(() => {
    if (!user) {
      dispatch(fetchCurrentUser());
    }
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;

    // Register for push notifications and store token in user profile
    notificationService
      .registerForPushNotificationsAsync(user.id)
      .catch((err) => {
        console.warn("Push registration warning:", err);
      });
  }, [user?.id]);

  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "AGaramondPro-Regular": require("../../assets/fonts/AGaramondPro-Regular.otf"),
    "AGaramondPro-Bold": require("../../assets/fonts/AGaramondPro-Bold.otf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <Provider store={store}>
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
        <NotificationResponseListener />
        <SessionHydrationListener />
        <ModalController />
        <SafeAreaProvider>
          <Stack
            screenOptions={{
              headerShown: true,
              headerStyle: { backgroundColor: "#C8EEDB" },
              headerTintColor: colors.primary,
              headerTitleStyle: {
                fontFamily: FONT_BOLD,
                fontSize: 18,
                color: colors.primary,
              },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.background },
              animation: "slide_from_right",
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="lock-screen"
              options={{ headerShown: false, animation: "fade" }}
            />
            <Stack.Screen name="camera" options={{ headerShown: false }} />
            <Stack.Screen
              name="profile"
              options={{ presentation: "card", title: "FlexiPass Dashboard" }}
            />
            <Stack.Screen
              name="settings"
              options={{ presentation: "card", title: "Settings" }}
            />
            <Stack.Screen
              name="document-upload"
              options={{ presentation: "card", title: "Upload Document" }}
            />
            <Stack.Screen
              name="kyc"
              options={{ presentation: "card", title: "Identity Verification" }}
            />
            <Stack.Screen
              name="notifications"
              options={{ presentation: "card", title: "Notifications" }}
            />
          </Stack>
        </SafeAreaProvider>
      </KeyboardProvider>
    </Provider>
  );
}
