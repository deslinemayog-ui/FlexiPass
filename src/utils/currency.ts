import { CurrencyCode } from '../types/common';
import { exchangeRateService } from '../services/currency/exchangeRateService';

export const formatCurrency = (
  amount: number,
  currency: CurrencyCode = 'ZAR'
): string => {
  const formattedNumber = amount.toLocaleString('en-ZA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  switch (currency) {
    case 'ZAR':
      return `R${formattedNumber}`;
    case 'USD':
      return `$${formattedNumber}`;
    default:
      return `${currency} ${formattedNumber}`;
  }
};

export const formatZAR = (amount: number): string => formatCurrency(amount, 'ZAR');
export const formatUSD = (amount: number): string => formatCurrency(amount, 'USD');

/**
 * Convert ZAR to USD using free live API rates (async)
 */
export const convertZARtoUSD = async (zarAmount: number): Promise<number> => {
  return exchangeRateService.convertZarToUsd(zarAmount);
};

/**
 * Convert USD to ZAR using free live API rates (async)
 */
export const convertUSDtoZAR = async (usdAmount: number): Promise<number> => {
  return exchangeRateService.convertUsdToZar(usdAmount);
};

/**
 * Synchronously calculate ZAR to USD with provided or cached rate
 */
export const calculateZarToUsd = (zarAmount: number, rate?: number): number => {
  return exchangeRateService.calculateZarToUsd(zarAmount, rate);
};

/**
 * Synchronously calculate USD to ZAR with provided or cached rate
 */
export const calculateUsdToZar = (usdAmount: number, rate?: number): number => {
  return exchangeRateService.calculateUsdToZar(usdAmount, rate);
};
