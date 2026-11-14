import { useCallback } from 'react';
import { useAppDispatch, useAppSelector, selectSelectedCurrency } from '../store/hooks';
import { setSelectedCurrency } from '../features/wallet/walletSlice';
import { CurrencyCode } from '../types/common';
import { useExchangeRate } from './useExchangeRate';
import { formatCurrency } from '../utils/currency';

export function useCurrency() {
  const dispatch = useAppDispatch();
  const selectedCurrency = useAppSelector(selectSelectedCurrency);
  const { toUSD, toZAR, usdToZar, zarToUsd, rates, loading, refresh } = useExchangeRate();

  const isUSD = selectedCurrency === 'USD';
  // User explicitly requested: "I see the amount input has a prefix of R but when its in USD, we NEED the prefix of USD."
  const currencySymbol = isUSD ? 'USD' : 'R';

  const setCurrency = useCallback(
    (newCurrency: CurrencyCode) => {
      dispatch(setSelectedCurrency(newCurrency));
    },
    [dispatch]
  );

  /**
   * Converts a base ZAR amount to the current active global currency and formats it.
   */
  const formatFromZAR = useCallback(
    (amountInZar: number): string => {
      if (isUSD) {
        const converted = toUSD(amountInZar);
        return formatCurrency(converted, 'USD');
      }
      return formatCurrency(amountInZar, 'ZAR');
    },
    [isUSD, toUSD]
  );

  /**
   * Converts a base ZAR amount to the current active global currency as a raw number.
   */
  const convertFromZAR = useCallback(
    (amountInZar: number): number => {
      return isUSD ? toUSD(amountInZar) : amountInZar;
    },
    [isUSD, toUSD]
  );

  /**
   * Converts an amount entered in the current global currency into ZAR
   * (Essential for Ozow, PayFast, and backend transactions that operate in ZAR).
   */
  const convertToZAR = useCallback(
    (amountInActiveCurrency: number): number => {
      return isUSD ? toZAR(amountInActiveCurrency) : amountInActiveCurrency;
    },
    [isUSD, toZAR]
  );

  return {
    currency: selectedCurrency,
    isUSD,
    currencySymbol,
    setCurrency,
    formatFromZAR,
    convertFromZAR,
    convertToZAR,
    toUSD,
    toZAR,
    usdToZar,
    zarToUsd,
    rates,
    loading,
    refresh,
  };
}
