import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import walletReducer from '../features/wallet/walletSlice';
import notificationReducer from '../features/notifications/notificationSlice';
import modalReducer from '../features/modal/modalSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
  wallet: walletReducer,
  notifications: notificationReducer,
  modalState: modalReducer,
});
