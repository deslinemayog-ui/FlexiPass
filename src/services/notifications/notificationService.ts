import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Platform } from "react-native";
import { colors } from "../../theme";
import { db } from "../firebase";

// Configure foreground notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  /**
   * Register device for push notifications and save push token to Firestore under `users/{userId}`
   */
  async registerForPushNotificationsAsync(
    userId?: string,
  ): Promise<string | null> {
    let token: string | null = null;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "FlexiWallet Notifications",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: colors.accent,
        enableVibrate: true,
        showBadge: true,
      });

      // High-priority channel for P2P trading alerts
      await Notifications.setNotificationChannelAsync("p2p_alerts", {
        name: "P2P Trading & Requests",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 300, 150, 300],
        lightColor: "#059669",
        enableVibrate: true,
        showBadge: true,
      });
    }

    if (!Device.isDevice) {
      console.log("Push notifications require a physical device");
      return null;
    }

    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.warn("Push notification permission not granted!");
        return null;
      }

      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.easConfig?.projectId ??
        "3e851e81-423f-4eee-b308-9f312af64e5b";

      const pushTokenData = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      token = pushTokenData.data;

      // Persist token in Firestore user profile if logged in
      if (userId && token) {
        await setDoc(
          doc(db, "users", userId),
          { notificationToken: token },
          { merge: true },
        );
        console.log(`Push token stored for user ${userId}:`, token);
      }
    } catch (error) {
      console.warn("Push token acquisition warning:", error);
    }

    return token;
  },

  /**
   * Send local push notification immediately on this device
   */
  async scheduleLocalNotification(
    title: string,
    body: string,
    data: Record<string, any> = {},
  ) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: "default",
          color: colors.accent,
        },
        trigger: null, // show immediately
      });
    } catch (e) {
      console.warn("Failed to schedule local notification:", e);
    }
  },

  /**
   * Send remote push notification to an Expo push token via Expo Push API
   */
  async sendRemotePushNotification(
    targetToken: string | null | undefined,
    title: string,
    body: string,
    data: Record<string, any> = {},
  ): Promise<void> {
    if (!targetToken || !targetToken.startsWith("ExponentPushToken")) {
      return;
    }

    const message = {
      to: targetToken,
      sound: "default",
      title,
      body,
      data,
      priority: "high",
      channelId: data?.channelId || "default",
      color: colors.accent,
    };

    try {
      await fetch("https://exp.host/--/api/v2/push/send?useFcmV1=true", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(message),
      });
    } catch (error) {
      console.warn("Error sending remote push notification:", error);
    }
  },

  /**
   * Look up recipient user's push token and notify them
   */
  async notifyUser(
    userId: string,
    title: string,
    body: string,
    data: Record<string, any> = {},
  ) {
    if (!userId) return;
    try {
      const userSnap = await getDoc(doc(db, "users", userId));
      if (userSnap.exists()) {
        const token = userSnap.data()?.notificationToken;
        if (token) {
          await this.sendRemotePushNotification(token, title, body, data);
        }
      }
    } catch (err) {
      console.warn(`Failed to notify user ${userId}:`, err);
    }
  },
};
export const phoneNoValidation = (
  phone: string,
  countryCode: string,
): string | false => {
  // Clean up inputs
  let cleanPhone = phone.replace(/[^0-9+]/g, ""); // Remove all non-numeric characters except +
  let cleanCountryCode = countryCode.replace(/[^0-9+]/g, ""); // Remove all non-numeric characters except +

  // Remove + from country code if present
  if (cleanCountryCode.startsWith("+")) {
    cleanCountryCode = cleanCountryCode.slice(1);
  }

  // Check if phone number already has country code
  const hasCountryCode =
    cleanPhone.startsWith("+") ||
    cleanPhone.startsWith(cleanCountryCode) ||
    (cleanPhone.startsWith("00") &&
      cleanPhone.slice(2, 2 + cleanCountryCode.length) === cleanCountryCode);

  // If phone number already has country code, validate and return it
  if (hasCountryCode) {
    let finalNumber = cleanPhone;

    // Remove + if present
    if (finalNumber.startsWith("+")) {
      finalNumber = finalNumber.slice(1);
    }

    // Remove 00 prefix if present
    if (finalNumber.startsWith("00")) {
      finalNumber = finalNumber.slice(2);
    }

    // Validate length (country code + number)
    if (finalNumber.length >= 10 && finalNumber.length <= 15) {
      return finalNumber; // Return without + prefix
    }
    return false;
  }

  // If phone number doesn't have country code, add it
  let finalNumber = cleanPhone;

  // Remove leading 0 if present
  if (finalNumber.startsWith("0")) {
    finalNumber = finalNumber.slice(1);
  }

  // Combine country code and number
  finalNumber = cleanCountryCode + finalNumber;

  // Validate final length
  if (finalNumber.length >= 10 && finalNumber.length <= 15) {
    return finalNumber; // Return without + prefix
  }

  return false;
};
export const sendSms = async (to: string, body: string): Promise<boolean> => {
  const username = "maggroup";
  const password = "M0t0r@cc1d3nt@#12";
  const stripped = to.replace(/\s/g, "").replace(/^(\+|00)/, "");
  const normalised = stripped.startsWith("0")
    ? `27${stripped.slice(1)}`
    : stripped;
  try {
    const res = await fetch("https://api.bulksms.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + btoa(`${username}:${password}`),
      },
      body: JSON.stringify({ to: [normalised], body, from: "011827374849" }),
    });
    console.log("message sent!!!!!", res, normalised);
    return res.ok;
  } catch (e) {
    if (
      e instanceof Error &&
      e.message === "Please allow SMS permission to proceed"
    ) {
      throw e;
    }
    console.error(e);
    return false;
  }
};
