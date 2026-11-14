import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { signInWithGoogle } from "../../services/firebase/googleAuth";
import { storageService } from "../../services/storage/storage";
import { StatusState } from "../../types/common";
import { KycCertificate, UserProfile } from "../../types/user";
import { generateAccountNumber } from "../../utils/account";

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  status: StatusState;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  status: "idle",
  error: null,
};

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async () => {
    // 1. Check local storage first
    const stored = await storageService.getItem<UserProfile>(
      storageService.STORAGE_KEYS.AUTH_USER,
    );
    if (stored && stored.id) {
      try {
        const snap = await getDoc(doc(db, "users", stored.id));
        if (snap.exists()) {
          const fresh = snap.data() as UserProfile;
          await storageService.setItem(
            storageService.STORAGE_KEYS.AUTH_USER,
            fresh,
          );
          return fresh;
        }
      } catch {
        // Return stored if offline
      }
      return stored;
    }

    // 2. Check Firebase Auth
    if (auth.currentUser) {
      try {
        const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
        if (snap.exists()) {
          const user = snap.data() as UserProfile;
          await storageService.setItem(
            storageService.STORAGE_KEYS.AUTH_USER,
            user,
          );
          return user;
        }
      } catch {}
    }

    return null;
  },
);

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials: { phone: string; pass: string }) => {
    const cleanPhone = credentials.phone.replace(/\s+/g, "").trim();
    const digitsOnly = cleanPhone.replace(/\D/g, "");

    // 1. Check if existing stored user matches phone
    const stored = await storageService.getItem<UserProfile>(
      storageService.STORAGE_KEYS.AUTH_USER,
    );
    if (stored && stored.phone) {
      const storedClean = stored.phone.replace(/\s+/g, "").trim();
      const storedDigits = stored.phone.replace(/\D/g, "");
      if (
        storedClean === cleanPhone ||
        (storedDigits && storedDigits === digitsOnly)
      ) {
        return stored;
      }
    }

    // 2. Query Firestore by phone variations (e.g. +2783..., 2783..., 083...)
    const phoneCandidates = Array.from(
      new Set([
        cleanPhone,
        cleanPhone.startsWith("+") ? cleanPhone.slice(1) : `+${cleanPhone}`,
        cleanPhone.startsWith("+27") ? `0${cleanPhone.slice(3)}` : "",
        cleanPhone.startsWith("27") ? `0${cleanPhone.slice(2)}` : "",
        cleanPhone.startsWith("0") ? `+27${cleanPhone.slice(1)}` : "",
        cleanPhone.startsWith("0") ? `27${cleanPhone.slice(1)}` : "",
      ]),
    ).filter(Boolean);

    try {
      const usersRef = collection(db, "users");
      for (const candidate of phoneCandidates) {
        const q = query(usersRef, where("phone", "==", candidate), limit(1));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const found = snap.docs[0].data() as UserProfile;
          await storageService.setItem(
            storageService.STORAGE_KEYS.AUTH_USER,
            found,
          );
          return found;
        }
      }
    } catch (err) {
      console.warn("Could not query user by phone from Firestore:", err);
    }

    // 3. Create new genuine user account for this phone number if not previously registered
    const uid = `user_${Date.now()}`;
    const newProfile: UserProfile = {
      id: uid,
      accountNumber: generateAccountNumber(uid),
      fullName: `User ${cleanPhone.slice(-4) || "Member"}`,
      email: `${digitsOnly || uid}@flexiwallet.app`,
      phone: cleanPhone,
      avatarUrl: "",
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

    try {
      await setDoc(doc(db, "users", uid), newProfile);
    } catch (err) {
      console.warn("Could not save new user to Firestore:", err);
    }
    await storageService.setItem(
      storageService.STORAGE_KEYS.AUTH_USER,
      newProfile,
    );
    return newProfile;
  },
);

export const registerUserThunk = createAsyncThunk(
  "auth/registerUser",
  async (data: {
    fullName: string;
    email: string;
    phone: string;
    idNumber: string;
  }) => {
    const uid = `user_${Date.now()}`;
    const profile: UserProfile = {
      id: uid,
      accountNumber: generateAccountNumber(uid),
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      avatarUrl: "",
      kycLevel: "LEVEL_1",
      kycStatus: "PENDING",
      idNumber: data.idNumber.trim(),
      isBiometricsEnabled: false,
      isPinSet: true,
      pin: "000000",
      createdAt: new Date().toISOString(),
      balances: [
        { currency: "ZAR", symbol: "R", available: 0, reserved: 0 },
        { currency: "USD", symbol: "$", available: 0, reserved: 0 },
      ],
    };

    // Store in Firestore
    try {
      const userRef = doc(db, "users", profile.id);
      await setDoc(userRef, profile);
    } catch (err) {
      console.warn("Could not write user to Firestore:", err);
    }

    await storageService.setItem(
      storageService.STORAGE_KEYS.AUTH_USER,
      profile,
    );
    return profile;
  },
);

export const updateKycStatusThunk = createAsyncThunk(
  "auth/updateKycStatus",
  async (
    payload: { cert: KycCertificate; avatarUrl?: string } | KycCertificate,
    { getState },
  ) => {
    const cert = "cert" in payload ? payload.cert : payload;
    const newAvatarUrl = "avatarUrl" in payload ? payload.avatarUrl : undefined;

    const state = getState() as { auth: AuthState };
    const user = state.auth.user;
    if (!user) throw new Error("No user logged in");

    // Clean kycDocumentDetails without heavy base64 strings
    const cleanKycDocDetails = user.kycDocumentDetails
      ? {
          ...user.kycDocumentDetails,
          documentBase64: undefined, // Strip large base64 payload to prevent exceeding Firestore 1MB doc size limit
        }
      : undefined;

    const photoToUse = newAvatarUrl || user.avatarUrl;

    const updatedUser: UserProfile = {
      ...user,
      ...(photoToUse ? { avatarUrl: photoToUse } : {}),
      kycLevel: cert.kycLevel,
      kycStatus: "VERIFIED",
      kycCertificate: cert,
      kycDocumentDetails: cleanKycDocDetails,
      flexiPassActive: true,
      flexiPassNumber:
        user.flexiPassNumber ||
        `FP-${user.id ? user.id.slice(-6).toUpperCase() : "928371"}`,
      flexiPassExpireDate:
        user.flexiPassExpireDate || Date.now() + 90 * 86400000,
    };

    // Prepare Firestore-safe payload (remove any undefined and base64 fields)
    const firestorePayload = JSON.parse(JSON.stringify(updatedUser));
    if (firestorePayload.kycDocumentDetails?.documentBase64) {
      delete firestorePayload.kycDocumentDetails.documentBase64;
    }

    try {
      const userRef = doc(db, "users", user.id);
      await setDoc(userRef, firestorePayload, {
        merge: true,
      });
      console.log(`✅ [Firestore Auth]: Successfully saved KYC status VERIFIED for user ${user.id}`);
    } catch (err: any) {
      console.error("❌ [Firestore Auth Error]: Failed to persist KYC status to Firestore:", err);
      throw new Error(`Failed to save KYC status to Firebase: ${err?.message || err}`);
    }

    await storageService.setItem(
      storageService.STORAGE_KEYS.AUTH_USER,
      updatedUser,
    );
    return updatedUser;
  },
);

export const loginWithGoogleThunk = createAsyncThunk(
  "auth/loginWithGoogle",
  async () => {
    return await signInWithGoogle();
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserProfile | null>) {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      if (action.payload) {
        storageService.setItem(
          storageService.STORAGE_KEYS.AUTH_USER,
          action.payload,
        );
      } else {
        storageService.removeItem(storageService.STORAGE_KEYS.AUTH_USER);
      }
    },
    setAuthenticated(state, action: PayloadAction<boolean>) {
      state.isAuthenticated = action.payload;
    },
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      storageService.removeItem(storageService.STORAGE_KEYS.AUTH_USER);
      try {
        auth.signOut();
      } catch {}
    },
    toggleBiometrics(state) {
      if (state.user) {
        state.user.isBiometricsEnabled = !state.user.isBiometricsEnabled;
        storageService.setItem(
          storageService.STORAGE_KEYS.AUTH_USER,
          state.user,
        );
      }
    },
    setBiometricsEnabled(state, action: PayloadAction<boolean>) {
      if (state.user) {
        state.user.isBiometricsEnabled = action.payload;
        storageService.setItem(
          storageService.STORAGE_KEYS.AUTH_USER,
          state.user,
        );
      }
    },
    setPinCode(state, action: PayloadAction<string>) {
      if (state.user) {
        state.user.isPinSet = true;
        state.user.pin = action.payload;
        storageService.setItem(
          storageService.STORAGE_KEYS.AUTH_USER,
          state.user,
        );
      }
    },
    updateAvatarUrl(state, action: PayloadAction<string>) {
      if (state.user) {
        state.user.avatarUrl = action.payload;
        storageService.setItem(
          storageService.STORAGE_KEYS.AUTH_USER,
          state.user,
        );
      }
    },
    updateUserProfileName(state, action: PayloadAction<string>) {
      if (state.user) {
        state.user.fullName = action.payload;
        storageService.setItem(
          storageService.STORAGE_KEYS.AUTH_USER,
          state.user,
        );
      }
    },
    updateKycDocumentDetails(
      state,
      action: PayloadAction<{
        idType: "NATIONAL_ID" | "PASSPORT" | "DRIVERS_LICENSE";
        idNumber: string;
        issuingCountry: string;
        issuingCountryCode?: string;
        idDocumentUrl?: string;
        idDocumentName?: string;
        extractedName?: string;
        documentBase64?: string;
        mimeType?: string;
        isVerified?: boolean;
        verificationMessage?: string;
      }>,
    ) {
      if (state.user) {
        state.user.idType = action.payload.idType;
        state.user.idNumber = action.payload.idNumber;
        state.user.issuingCountry = action.payload.issuingCountry;
        state.user.issuingCountryCode = action.payload.issuingCountryCode;
        if (action.payload.idDocumentUrl) {
          state.user.idDocumentUrl = action.payload.idDocumentUrl;
        }
        if (action.payload.idDocumentName) {
          state.user.idDocumentName = action.payload.idDocumentName;
        }
        state.user.kycDocumentDetails = {
          extractedName:
            action.payload.extractedName ||
            action.payload.idDocumentName ||
            state.user.fullName,
          documentType: action.payload.idType,
          documentNumber: action.payload.idNumber,
          documentImageUri: action.payload.idDocumentUrl,
          mimeType: action.payload.mimeType || "image/jpeg",
          isVerified: action.payload.isVerified ?? true,
          verificationMessage: action.payload.verificationMessage,
          idType: action.payload.idType,
          idNumber: action.payload.idNumber,
          issuingCountry: action.payload.issuingCountry,
        };
        storageService.setItem(
          storageService.STORAGE_KEYS.AUTH_USER,
          state.user,
        );

        if (state.user.id) {
          const userRef = doc(db, "users", state.user.id);
          setDoc(
            userRef,
            {
              idType: action.payload.idType,
              idNumber: action.payload.idNumber,
              issuingCountry: action.payload.issuingCountry,
              issuingCountryCode: action.payload.issuingCountryCode || "",
              idDocumentUrl: action.payload.idDocumentUrl || "",
              idDocumentName: action.payload.idDocumentName || "",
              kycDocumentDetails: {
                extractedName:
                  action.payload.extractedName ||
                  action.payload.idDocumentName ||
                  state.user.fullName,
                documentType: action.payload.idType,
                documentNumber: action.payload.idNumber,
                documentImageUri: action.payload.idDocumentUrl || "",
                mimeType: action.payload.mimeType || "image/jpeg",
                isVerified: action.payload.isVerified ?? true,
                verificationMessage: action.payload.verificationMessage || "",
              },
            },
            { merge: true },
          ).catch((e) => console.warn("Firestore kyc doc details sync warning:", e));
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch user";
        state.isAuthenticated = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(registerUserThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginWithGoogleThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(updateKycStatusThunk.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export const {
  setUser,
  setAuthenticated,
  logout,
  toggleBiometrics,
  setBiometricsEnabled,
  setPinCode,
  updateAvatarUrl,
  updateUserProfileName,
  updateKycDocumentDetails,
} = authSlice.actions;
export default authSlice.reducer;
