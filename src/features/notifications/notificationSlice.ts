import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AppNotification } from '../../types/notification';
import { StatusState } from '../../types/common';
import { firestoreNotifications } from '../../services/firebase/firestoreNotifications';
import { RootState } from '../../store/store';

interface NotificationState {
  notifications: AppNotification[];
  status: StatusState;
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  status: 'idle',
  error: null,
};

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (_, { getState }) => {
    const state = getState() as RootState;
    const userId = state.auth?.user?.id || '';
    return await firestoreNotifications.getNotifications(userId);
  }
);

export const markNotificationReadThunk = createAsyncThunk(
  'notifications/markRead',
  async (id: string) => {
    await firestoreNotifications.markNotificationRead(id);
    return id;
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload;
        state.status = 'succeeded';
      })
      .addCase(markNotificationReadThunk.fulfilled, (state, action) => {
        const notif = state.notifications.find((n) => n.id === action.payload);
        if (notif) notif.isRead = true;
      });
  },
});

export default notificationSlice.reducer;
