import { useEffect, useState, useCallback } from 'react';
import {
  exchangeRateService,
  ExchangeRateData,
} from '../services/currency/exchangeRateService';
import { formatCurrency } from '../utils/currency';

export function useExchangeRate() {
  const [rates, setRates] = useState<ExchangeRateData>({
    zarToUsd: 0.0618,
    usdToZar: 16.18,
    lastUpdated: new Date().toISOString(),
    timestamp: Date.now(),
    source: 'initial',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = useCallback(async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);
      const data = await exchangeRateService.getExchangeRates(forceRefresh);
      setRates(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch exchange rates');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const toUSD = useCallback(
    (zarAmount: number): number => {
      return exchangeRateService.calculateZarToUsd(zarAmount, rates.zarToUsd);
    },
    [rates.zarToUsd]
  );

  const toZAR = useCallback(
    (usdAmount: number): number => {
      return exchangeRateService.calculateUsdToZar(usdAmount, rates.usdToZar);
    },
    [rates.usdToZar]
  );

  const formatConverted = useCallback(
    (amount: number, fromCurrency: 'ZAR' | 'USD'): string => {
      if (!amount || amount <= 0) return fromCurrency === 'ZAR' ? '$0.00' : 'R0.00';
      if (fromCurrency === 'ZAR') {
        const usd = toUSD(amount);
        return formatCurrency(usd, 'USD');
      } else {
        const zar = toZAR(amount);
        return formatCurrency(zar, 'ZAR');
      }
    },
    [toUSD, toZAR]
  );

  return {
    rates,
    zarToUsd: rates.zarToUsd,
    usdToZar: rates.usdToZar,
    loading,
    error,
    refresh: () => fetchRates(true),
    toUSD,
    toZAR,
    formatConverted,
  };
}
