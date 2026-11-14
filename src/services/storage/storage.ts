import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryStore = new Map<string, string>();
const isWeb = Platform.OS === 'web';
let useNativeStorage = !isWeb;

const STORAGE_KEYS = {
  AUTH_USER: '@flexiwallet_user',
  WALLET_BALANCES: '@flexiwallet_balances',
  TRANSACTIONS: '@flexiwallet_transactions',
  LOANS: '@flexiwallet_loans',
  INVESTMENTS: '@flexiwallet_investments',
  BENEFICIARIES: '@flexiwallet_beneficiaries',
  P2P_ORDERS: '@flexiwallet_p2p_orders',
  NOTIFICATIONS: '@flexiwallet_notifications',
  SELECTED_CURRENCY: '@flexiwallet_selected_currency',
};

export const storageService = {
  async getItem<T>(key: string): Promise<T | null> {
    if (isWeb && typeof window !== 'undefined' && window.localStorage) {
      try {
        const val = window.localStorage.getItem(key);
        return val ? JSON.parse(val) : null;
      } catch {
        // fallback
      }
    }

    if (useNativeStorage) {
      try {
        const jsonValue = await AsyncStorage.getItem(key);
        if (jsonValue != null) return JSON.parse(jsonValue);
      } catch (e: any) {
        if (e?.message?.includes('Native module is null')) {
          useNativeStorage = false;
        }
      }
    }

    const memVal = memoryStore.get(key);
    return memVal ? JSON.parse(memVal) : null;
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    const jsonValue = JSON.stringify(value);
    memoryStore.set(key, jsonValue);

    if (isWeb && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(key, jsonValue);
        return;
      } catch {
        // fallback
      }
    }

    if (useNativeStorage) {
      try {
        await AsyncStorage.setItem(key, jsonValue);
      } catch (e: any) {
        if (e?.message?.includes('Native module is null')) {
          useNativeStorage = false;
        }
      }
    }
  },

  async removeItem(key: string): Promise<void> {
    memoryStore.delete(key);

    if (isWeb && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(key);
        return;
      } catch {
        // fallback
      }
    }

    if (useNativeStorage) {
      try {
        await AsyncStorage.removeItem(key);
      } catch (e: any) {
        if (e?.message?.includes('Native module is null')) {
          useNativeStorage = false;
        }
      }
    }
  },

  STORAGE_KEYS,
};


