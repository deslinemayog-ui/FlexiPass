import { collection, doc, getDoc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { db } from "../firebase";
import { storageService } from "../storage/storage";
import { UserProfile } from "../../types/user";

export interface HostCountryFlexiPass {
  id: string;
  name: string;
  dialCode: string;
  isoCode: string;
  currency: string;
  currencySymbol: string;
  amount: number;
  cycle: number; // in months
  description: string;
  flagEmoji: string;
}

export const DEFAULT_FLEXI_COUNTRIES: HostCountryFlexiPass[] = [
  {
    id: "za",
    name: "South Africa",
    dialCode: "+27",
    isoCode: "ZA",
    currency: "ZAR",
    currencySymbol: "R",
    amount: 450,
    cycle: 3,
    description: "Official 90-Day Host Country Emergency Travel Pass",
    flagEmoji: "🇿🇦",
  },
  {
    id: "zw",
    name: "Zimbabwe",
    dialCode: "+263",
    isoCode: "ZW",
    currency: "USD",
    currencySymbol: "$",
    amount: 30,
    cycle: 3,
    description: "Emergency Consular Repatriation & Host Transit Document",
    flagEmoji: "🇿🇼",
  },
  {
    id: "bw",
    name: "Botswana",
    dialCode: "+267",
    isoCode: "BW",
    currency: "BWP",
    currencySymbol: "P",
    amount: 380,
    cycle: 3,
    description: "Emergency SADC Border Travel Pass & Clearance",
    flagEmoji: "🇧🇼",
  },
  {
    id: "na",
    name: "Namibia",
    dialCode: "+264",
    isoCode: "NA",
    currency: "NAD",
    currencySymbol: "N$",
    amount: 420,
    cycle: 3,
    description: "Namibian Consular Emergency Permit",
    flagEmoji: "🇳🇦",
  },
  {
    id: "zm",
    name: "Zambia",
    dialCode: "+260",
    isoCode: "ZM",
    currency: "ZMW",
    currencySymbol: "ZK",
    amount: 650,
    cycle: 3,
    description: "Zambian Emergency Host Country Travel Document",
    flagEmoji: "🇿🇲",
  },
  {
    id: "mz",
    name: "Mozambique",
    dialCode: "+258",
    isoCode: "MZ",
    currency: "MZN",
    currencySymbol: "MT",
    amount: 1900,
    cycle: 3,
    description: "Mozambique Emergency Diplomatic Transit Document",
    flagEmoji: "🇲🇿",
  },
  {
    id: "uk",
    name: "United Kingdom",
    dialCode: "+44",
    isoCode: "GB",
    currency: "GBP",
    currencySymbol: "£",
    amount: 85,
    cycle: 6,
    description: "UK Emergency Host Certificate of Identity & Transit",
    flagEmoji: "🇬🇧",
  },
];

export const flexiPassService = {
  /**
   * Fetch host country details for a dialCode / country name.
   */
  async getHostCountryDetails(dialCodeOrName?: string): Promise<HostCountryFlexiPass[]> {
    try {
      if (dialCodeOrName) {
        const cleanCode = dialCodeOrName.trim();
        const q = query(
          collection(db, "flexiCountries"),
          where("dialCode", "==", cleanCode)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          return snap.docs.map((d) => ({ id: d.id, ...d.data() } as HostCountryFlexiPass));
        }
      }
    } catch (e) {
      console.warn("Could not load from Firestore flexiCountries, using defaults:", e);
    }

    if (!dialCodeOrName) return DEFAULT_FLEXI_COUNTRIES;

    const matched = DEFAULT_FLEXI_COUNTRIES.filter(
      (c) =>
        c.dialCode === dialCodeOrName ||
        c.name.toLowerCase() === dialCodeOrName.toLowerCase() ||
        c.isoCode.toLowerCase() === dialCodeOrName.toLowerCase()
    );

    return matched.length > 0 ? matched : [DEFAULT_FLEXI_COUNTRIES[0]];
  },

  /**
   * Activate FlexiPass for a user profile
   */
  async activateFlexiPass(
    userId: string,
    hostCountry: HostCountryFlexiPass,
    physicalAddress?: {
      address?: string;
      city?: string;
      province?: string;
      country?: string;
      postalCode?: string;
    }
  ): Promise<Partial<UserProfile>> {
    const today = Date.now();
    const cycleMonths = hostCountry.cycle || 3;
    const expireDate = today + cycleMonths * 30 * 24 * 60 * 60 * 1000;
    const passNumber = `FP-${today.toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const flexiUpdate: Partial<UserProfile> = {
      flexiPassActive: true,
      flexiHostCountry: hostCountry.name,
      flexiPassExpireDate: expireDate,
      flexiPassAmount: hostCountry.amount,
      flexiPassCycle: cycleMonths,
      flexiActivationDate: today,
      flexiPassNumber: passNumber,
      flexiAddress: physicalAddress,
    };

    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, flexiUpdate);
    } catch (err) {
      console.warn("Firestore update error for flexiPass activation:", err);
    }

    // Update locally in storage
    const stored = await storageService.getItem<UserProfile>(
      storageService.STORAGE_KEYS.AUTH_USER
    );
    if (stored) {
      const merged = { ...stored, ...flexiUpdate };
      await storageService.setItem(storageService.STORAGE_KEYS.AUTH_USER, merged);
    }

    return flexiUpdate;
  },

  /**
   * Extend an existing FlexiPass
   */
  async extendFlexiPass(
    userId: string,
    currentExpireDate: number,
    additionalMonths: number = 3
  ): Promise<number> {
    const baseDate = Math.max(Date.now(), currentExpireDate || Date.now());
    const newExpireDate = baseDate + additionalMonths * 30 * 24 * 60 * 60 * 1000;

    const update = {
      flexiPassActive: true,
      flexiPassExpireDate: newExpireDate,
    };

    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, update);
    } catch (err) {
      console.warn("Firestore extend error:", err);
    }

    const stored = await storageService.getItem<UserProfile>(
      storageService.STORAGE_KEYS.AUTH_USER
    );
    if (stored) {
      const merged = { ...stored, ...update };
      await storageService.setItem(storageService.STORAGE_KEYS.AUTH_USER, merged);
    }

    return newExpireDate;
  },

  /**
   * Calculate remaining days left
   */
  calculateDaysRemaining(expireTimestamp?: number): number {
    if (!expireTimestamp) return 0;
    const diffMs = expireTimestamp - Date.now();
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  },

  /**
   * Change host country for an active pass holder
   */
  async changeHostCountry(
    userId: string,
    newCountry: HostCountryFlexiPass
  ): Promise<Partial<UserProfile>> {
    const today = Date.now();
    const cycleMonths = newCountry.cycle || 3;
    const expireDate = today + cycleMonths * 30 * 24 * 60 * 60 * 1000;

    const update: Partial<UserProfile> = {
      flexiPassActive: true,
      flexiHostCountry: newCountry.name,
      flexiPassExpireDate: expireDate,
      flexiPassAmount: newCountry.amount,
      flexiPassCycle: cycleMonths,
      flexiActivationDate: today,
    };

    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, update);
    } catch (err) {
      console.warn("Firestore changeHostCountry error:", err);
    }

    const stored = await storageService.getItem<UserProfile>(
      storageService.STORAGE_KEYS.AUTH_USER
    );
    if (stored) {
      const merged = { ...stored, ...update };
      await storageService.setItem(storageService.STORAGE_KEYS.AUTH_USER, merged);
    }

    return update;
  },

  /**
   * Deactivate host country to switch
   */
  async deactivateHostCountry(userId: string): Promise<void> {
    const update = {
      flexiPassActive: false,
    };
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, update);
    } catch (err) {
      console.warn("Error deactivating host country:", err);
    }
  },

  /**
   * Parse / verify scanned official QR code
   */
  async verifyScannedPass(payloadString: string): Promise<{
    isValid: boolean;
    passData?: any;
    error?: string;
  }> {
    try {
      let data: any;
      if (payloadString.startsWith("{")) {
        data = JSON.parse(payloadString);
        const userIdToLookup = data.uid || data.id;
        if (userIdToLookup) {
          try {
            const userRef = doc(db, "users", userIdToLookup);
            const snap = await getDoc(userRef);
            if (snap.exists()) {
              data = { ...snap.data(), ...data };
            }
          } catch (fetchErr) {
            console.log("Firestore profile lookup info:", fetchErr);
          }
        }
      } else {
        // Plain ID format, lookup in Firestore
        const userRef = doc(db, "users", payloadString.trim());
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          data = snap.data();
        } else {
          return {
            isValid: false,
            error: "Document ID not found in official registry",
          };
        }
      }

      const today = Date.now();
      const expireDate = data.flexiPassExpireDate || 0;
      const daysLeft = Math.ceil((expireDate - today) / (1000 * 60 * 60 * 24));
      const isExpired = daysLeft <= 0;

      return {
        isValid: true,
        passData: {
          ...data,
          daysLeft,
          isExpired,
          status: isExpired ? "EXPIRED" : "ACTIVE",
        },
      };
    } catch (e: any) {
      return { isValid: false, error: e?.message || "Invalid QR Code format" };
    }
  },
};
