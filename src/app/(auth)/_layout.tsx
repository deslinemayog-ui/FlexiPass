import { Stack } from 'expo-router';
import { colors, FONT_BOLD } from '../../theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: '#C8EEDB' },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          fontFamily: FONT_BOLD,
          fontSize: 18,
          color: colors.primary,
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Welcome Back' }} />
      <Stack.Screen name="otp" options={{ title: 'Verify Phone' }} />
      <Stack.Screen name="profile-setup" options={{ title: 'Profile Setup' }} />
      <Stack.Screen name="register" options={{ title: 'Create Account' }} />
    </Stack>
  );
}
