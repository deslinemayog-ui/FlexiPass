import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Platform } from "react-native";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { UserProfile } from "../../types/user";
import { auth, db, googleProvider } from "../firebase";
import { storageService } from "../storage/storage";
import { generateAccountNumber } from "../../utils/account";

const GOOGLE_WEB_CLIENT_ID =
  "1002346445735-h4m5ldlpfi3jqio4ovcgovc9nob61ioc.apps.googleusercontent.com";

// Configure Native Google Play Services Sign-In
if (Platform.OS !== "web") {
  try {
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      offlineAccess: false,
    });
  } catch (err) {
    console.warn("GoogleSignin.configure error:", err);
  }
}

/**
 * Creates or updates user record in Firestore `users/{uid}` and returns the UserProfile
 */
async function syncUserToFirestore(
  uid: string,
  email: string | null,
  displayName: string | null,
  photoURL: string | null,
): Promise<UserProfile> {
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);

  let profile: UserProfile;

  if (snap.exists()) {
    const data = snap.data();
    profile = {
      ...(data as UserProfile),
      accountNumber: data.accountNumber || generateAccountNumber(uid),
    };
  } else {
    profile = {
      id: uid,
      accountNumber: generateAccountNumber(uid),
      fullName: displayName || "Google User",
      email: email || "user@flexiwallet.app",
      phone: "",
      avatarUrl: photoURL || "",
      kycLevel: "LEVEL_1",
      kycStatus: "PENDING",
      idNumber: "",
      isBiometricsEnabled: false,
      isPinSet: true,
      pin: "000000",
      createdAt: new Date().toISOString(),
      balances: [
        { currency: "ZAR", symbol: "R", available: 0, reserved: 0 },
        { currency: "USD", symbol: "$", available: 0, reserved: 0 },
      ],
    };

    await setDoc(userRef, profile);
  }

  // Save to local storage for quick offline access
  await storageService.setItem(storageService.STORAGE_KEYS.AUTH_USER, profile);
  return profile;
}

/**
 * Executes Native Google Sign-In with Firebase Authentication:
 * - On Web: Uses Firebase signInWithPopup
 * - On Native (Android / iOS): Uses Google Play Services Native One-Tap modal (Zero browser redirects)
 */
export async function signInWithGoogle(): Promise<UserProfile> {
  // 1. Web Platform
  if (Platform.OS === "web") {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result?.user) {
        const u = result.user;
        return await syncUserToFirestore(
          u.uid,
          u.email,
          u.displayName,
          u.photoURL,
        );
      }
    } catch (webErr) {
      console.warn("Web Google Popup error:", webErr);
    }
  }

  // 2. Native Mobile Platform (Android / iOS) via Google Play Services Native Sign-In
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();

    const idToken =
      response.data?.idToken || (response as any).idToken;
    const user =
      response.data?.user || (response as any).user;

    if (idToken) {
      const credential = GoogleAuthProvider.credential(idToken);
      const userCred = await signInWithCredential(auth, credential);
      const u = userCred.user;
      return await syncUserToFirestore(
        u.uid,
        u.email || user?.email,
        u.displayName || user?.name,
        u.photoURL || user?.photo,
      );
    }

    if (user?.email) {
      return await syncUserToFirestore(
        user.id || `google_${Date.now()}`,
        user.email,
        user.name,
        user.photo,
      );
    }
  } catch (nativeErr: any) {
    if (nativeErr.code === statusCodes.SIGN_IN_CANCELLED) {
      console.log("User cancelled Google Sign-In");
      throw new Error("Google Sign-In was cancelled.");
    } else if (nativeErr.code === statusCodes.IN_PROGRESS) {
      console.log("Google Sign-In already in progress");
      throw new Error("Google Sign-In is already in progress.");
    } else if (nativeErr.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      console.warn("Google Play Services not available");
      throw new Error("Google Play Services are not available on this device.");
    } else {
      console.error(
        "❌ [Google Sign-In Error]:",
        nativeErr?.message || nativeErr,
      );
      throw new Error(
        nativeErr?.message || "Google Sign-In failed. Please try again.",
      );
    }
  }

  throw new Error("Unable to complete Google Sign-In.");
}
