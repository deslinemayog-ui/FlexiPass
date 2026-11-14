import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch } from '../store/hooks';
import { fetchCurrentUser } from '../features/auth/authSlice';
import { fetchWalletData } from '../features/wallet/walletSlice';
import { fetchNotifications } from '../features/notifications/notificationSlice';
import { colors } from '../theme';

export default function Index() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    let isMounted = true;
    async function initApp() {
      try {
        const user = await dispatch(fetchCurrentUser()).unwrap();
        if (user && user.id) {
          // Preload data in background while user unlocks
          Promise.all([
            dispatch(fetchWalletData()),
            dispatch(fetchNotifications()),
          ]).catch((e) => console.warn('Background data preload warning:', e));

          if (isMounted) {
            router.replace('/lock-screen');
          }
          return;
        }
      } catch (err) {
        console.log('No active session, redirecting to welcome:', err);
      }

      if (isMounted) {
        router.replace('/(auth)/welcome');
      }
    }

    initApp();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
