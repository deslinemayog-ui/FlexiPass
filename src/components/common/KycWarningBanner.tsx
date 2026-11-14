import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldAlert, ArrowRight } from 'lucide-react-native';
import { colors, typography, radius, spacing, FONT_BOLD, FONT_REGULAR } from '../../theme';

interface KycWarningBannerProps {
  message?: string;
  onPress?: () => void;
}

export const KycWarningBanner: React.FC<KycWarningBannerProps> = ({
  message = 'Identity verification (KYC) required to unlock deposits, withdrawals, wealth investments, and loans.',
  onPress,
}) => {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push('/document-upload');
    }
  };

  return (
    <TouchableOpacity
      style={styles.bannerContainer}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={styles.iconCircle}>
        <ShieldAlert size={18} color="#D97706" />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.bannerTitle}>KYC Verification Required</Text>
        <Text style={styles.bannerSubtitle}>{message}</Text>
      </View>
      <View style={styles.actionPill}>
        <Text style={styles.actionText}>Verify</Text>
        <ArrowRight size={12} color="#D97706" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: radius.lg,
    padding: spacing.sm + 2,
    marginVertical: spacing.xs,
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
    marginRight: 8,
  },
  bannerTitle: {
    ...typography.caption,
    fontFamily: FONT_BOLD,
    color: '#92400E',
    fontSize: 12,
    marginBottom: 2,
  },
  bannerSubtitle: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: '#78350F',
    fontSize: 11,
    lineHeight: 15,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: '#FCD34D',
    gap: 3,
  },
  actionText: {
    ...typography.caption,
    fontFamily: FONT_BOLD,
    color: '#D97706',
    fontSize: 11,
  },
});
