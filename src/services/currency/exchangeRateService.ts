import { storageService } from "../storage/storage";

export interface ExchangeRateData {
  zarToUsd: number;
  usdToZar: number;
  lastUpdated: string;
  timestamp: number;
  source: string;
}

// Default fallback rates in case device is completely offline with no cache
const DEFAULT_RATES: ExchangeRateData = {
  zarToUsd: 0.0618, // 1 ZAR ≈ 0.0618 USD
  usdToZar: 16.18, // 1 USD ≈ 16.18 ZAR
  lastUpdated: new Date().toISOString(),
  timestamp: Date.now(),
  source: "fallback",
};

const STORAGE_KEY = "@flexiwallet_fx_rates";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes cache

class ExchangeRateService {
  private inMemoryRates: ExchangeRateData | null = null;
  private isFetching = false;

  /**
   * Fetch live ZAR - USD exchange rate from free API
   * Primary: open.er-api.com (No API key required)
   * Secondary Fallback: api.frankfurter.dev (Free ECB data)
   */
  async getExchangeRates(forceRefresh = false): Promise<ExchangeRateData> {
    const now = Date.now();

    // 1. Check in-memory cache
    if (
      !forceRefresh &&
      this.inMemoryRates &&
      now - this.inMemoryRates.timestamp < CACHE_TTL_MS
    ) {
      return this.inMemoryRates;
    }

    // 2. Check persistent storage cache
    if (!forceRefresh) {
      try {
        const cached =
          await storageService.getItem<ExchangeRateData>(STORAGE_KEY);
        if (cached && now - cached.timestamp < CACHE_TTL_MS) {
          this.inMemoryRates = cached;
          return cached;
        }
      } catch {
        // Continue to network fetch
      }
    }

    // 3. Fetch from free API
    if (this.isFetching && this.inMemoryRates) {
      return this.inMemoryRates;
    }

    this.isFetching = true;
    try {
      const liveRates = await this.fetchFromPrimaryApi();
      this.inMemoryRates = liveRates;
      await storageService.setItem(STORAGE_KEY, liveRates);
      return liveRates;
    } catch (primaryErr) {
      console.warn("Primary FX API failed, trying fallback:", primaryErr);
      try {
        const fallbackRates = await this.fetchFromFallbackApi();
        this.inMemoryRates = fallbackRates;
        await storageService.setItem(STORAGE_KEY, fallbackRates);
        return fallbackRates;
      } catch (fallbackErr) {
        console.warn(
          "All FX APIs failed, using cached/default rates:",
          fallbackErr,
        );
        if (this.inMemoryRates) return this.inMemoryRates;
        const cached =
          await storageService.getItem<ExchangeRateData>(STORAGE_KEY);
        return cached || DEFAULT_RATES;
      }
    } finally {
      this.isFetching = false;
    }
  }

  /**
   * Primary Free API: open.er-api.com
   * Free, no authentication required, real-time rates
   */
  private async fetchFromPrimaryApi(): Promise<ExchangeRateData> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch("https://open.er-api.com/v6/latest/ZAR", {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();
      const zarToUsd = Number(data?.rates?.USD);

      if (!zarToUsd || isNaN(zarToUsd) || zarToUsd <= 0) {
        throw new Error("Invalid USD rate returned");
      }

      const usdToZar = Number((1 / zarToUsd).toFixed(4));

      return {
        zarToUsd: Number(zarToUsd.toFixed(6)),
        usdToZar,
        lastUpdated: new Date().toISOString(),
        timestamp: Date.now(),
        source: "open.er-api.com",
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Secondary Free API: api.frankfurter.dev
   * Free European Central Bank reference exchange rates
   */
  private async fetchFromFallbackApi(): Promise<ExchangeRateData> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(
        "https://api.frankfurter.dev/v1/latest?base=ZAR&symbols=USD",
        {
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();
      const zarToUsd = Number(data?.rates?.USD);

      if (!zarToUsd || isNaN(zarToUsd) || zarToUsd <= 0) {
        throw new Error("Invalid fallback USD rate");
      }

      const usdToZar = Number((1 / zarToUsd).toFixed(4));

      return {
        zarToUsd: Number(zarToUsd.toFixed(6)),
        usdToZar,
        lastUpdated: new Date().toISOString(),
        timestamp: Date.now(),
        source: "api.frankfurter.dev",
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Calculate ZAR to USD
   */
  async convertZarToUsd(zarAmount: number): Promise<number> {
    if (!zarAmount || isNaN(zarAmount) || zarAmount <= 0) return 0;
    const rates = await this.getExchangeRates();
    return Number((zarAmount * rates.zarToUsd).toFixed(2));
  }

  /**
   * Calculate USD to ZAR
   */
  async convertUsdToZar(usdAmount: number): Promise<number> {
    if (!usdAmount || isNaN(usdAmount) || usdAmount <= 0) return 0;
    const rates = await this.getExchangeRates();
    return Number((usdAmount * rates.usdToZar).toFixed(2));
  }

  /**
   * Synchronous helper when rate is already available in scope
   */
  calculateZarToUsd(zarAmount: number, rate?: number): number {
    if (!zarAmount || isNaN(zarAmount) || zarAmount <= 0) return 0;
    const effectiveRate =
      rate ?? (this.inMemoryRates?.zarToUsd || DEFAULT_RATES.zarToUsd);
    return Number((zarAmount * effectiveRate).toFixed(2));
  }

  /**
   * Synchronous helper when rate is already available in scope
   */
  calculateUsdToZar(usdAmount: number, rate?: number): number {
    if (!usdAmount || isNaN(usdAmount) || usdAmount <= 0) return 0;
    const effectiveRate =
      rate ?? (this.inMemoryRates?.usdToZar || DEFAULT_RATES.usdToZar);
    return Number((usdAmount * effectiveRate).toFixed(2));
  }
}

export const exchangeRateService = new ExchangeRateService();
