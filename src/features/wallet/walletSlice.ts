import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { CurrencyCode, StatusState } from '../../types/common';
import { Beneficiary } from '../../types/user';
import { storageService } from '../../services/storage/storage';

export interface WalletBalance {
  currency: CurrencyCode;
  available: number;
  reserved?: number;
  symbol: string;
}

interface WalletState {
  balances: WalletBalance[];
  transactions: any[];
  beneficiaries: Beneficiary[];
  selectedCurrency: CurrencyCode;
  isBalanceHidden: boolean;
  status: StatusState;
  error: string | null;
}

const initialState: WalletState = {
  balances: [
    { currency: 'ZAR', symbol: 'R', available: 0, reserved: 0 },
    { currency: 'USD', symbol: '$', available: 0, reserved: 0 },
  ],
  transactions: [],
  beneficiaries: [],
  selectedCurrency: 'ZAR',
  isBalanceHidden: false,
  status: 'idle',
  error: null,
};

export const fetchWalletData = createAsyncThunk(
  'wallet/fetchWalletData',
  async () => {
    const savedCurrency = await storageService.getItem<CurrencyCode>(
      storageService.STORAGE_KEYS.SELECTED_CURRENCY
    );
    return {
      balances: [
        { currency: 'ZAR', symbol: 'R', available: 0, reserved: 0 },
        { currency: 'USD', symbol: '$', available: 0, reserved: 0 },
      ],
      transactions: [],
      beneficiaries: [],
      savedCurrency: savedCurrency || 'ZAR',
    };
  }
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    toggleHideBalance(state) {
      state.isBalanceHidden = !state.isBalanceHidden;
    },
    setBalances(state, action: PayloadAction<WalletBalance[]>) {
      state.balances = action.payload;
    },
    setSelectedCurrency(state, action: PayloadAction<CurrencyCode>) {
      state.selectedCurrency = action.payload;
      storageService.setItem(
        storageService.STORAGE_KEYS.SELECTED_CURRENCY,
        action.payload
      );
    },
    addTransactionLocal(state, action: PayloadAction<any>) {
      state.transactions.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWalletData.fulfilled, (state, action) => {
        state.selectedCurrency = action.payload.savedCurrency;
        state.status = 'succeeded';
      });
  },
});

export const {
  toggleHideBalance,
  setBalances,
  setSelectedCurrency,
  addTransactionLocal,
} = walletSlice.actions;

export default walletSlice.reducer;
