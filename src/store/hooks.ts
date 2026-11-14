import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Selectors
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;

export const selectBalances = (state: RootState) => state.wallet.balances;
export const selectZarBalance = (state: RootState) =>
  state.wallet.balances.find((b) => b.currency === 'ZAR')?.available ?? 0;
export const selectUsdBalance = (state: RootState) =>
  state.wallet.balances.find((b) => b.currency === 'USD')?.available ?? 0;

export const selectSelectedCurrency = (state: RootState) =>
  state.wallet.selectedCurrency || 'ZAR';
export const selectTransactions = (state: RootState) => state.wallet.transactions;
export const selectBeneficiaries = (state: RootState) => state.wallet.beneficiaries;
export const selectIsBalanceHidden = (state: RootState) => state.wallet.isBalanceHidden;

export const selectNotifications = (state: RootState) => state.notifications.notifications;
export const selectUnreadNotificationsCount = (state: RootState) =>
  state.notifications.notifications.filter((n) => !n.isRead).length;
