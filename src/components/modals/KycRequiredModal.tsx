import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  X,
  Lock,
  Banknote,
  Coins,
  TrendingUp,
  FileCheck2,
} from 'lucide-react-native';
import { colors, typography, spacing, radius, FONT_BOLD, FONT_REGULAR } from '../../theme';

interface KycRequiredModalProps {
  visible: boolean;
  onClose: () => void;
  featureName?: string; // e.g. "Deposit Funds", "Withdraw Money", "Invest", "Apply for a Loan"
}

export const KycRequiredModal: React.FC<KycRequiredModalProps> = ({
  visible,
  onClose,
  featureName = 'Continue',
}) => {
  const router = useRouter();

  const handleGoToKyc = () => {
    onClose();
    router.push('/document-upload');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Backdrop tap to dismiss */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* Close button */}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <X size={18} color="#94A3B8" />
          </TouchableOpacity>

          {/* Icon Halo */}
          <View style={styles.iconHalo}>
            <ShieldAlert size={32} color={colors.warning || '#F59E0B'} />
          </View>

          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>IDENTITY VERIFICATION REQUIRED</Text>
          </View>

          <Text style={styles.title}>
            Verify Your ID to {featureName}
          </Text>

          <Text style={styles.subtitle}>
            Financial security regulations require all members to verify their identity (KYC Level 2) before performing transactions.
          </Text>

          {/* Feature Access Benefits List */}
          <View style={styles.benefitsCard}>
            <View style={styles.benefitRow}>
              <CheckCircle2 size={16} color={colors.emerald} style={{ marginRight: 8 }} />
              <Text style={styles.benefitText}>Deposit & receive instant bank transfers</Text>
            </View>
            <View style={styles.benefitRow}>
              <CheckCircle2 size={16} color={colors.emerald} style={{ marginRight: 8 }} />
              <Text style={styles.benefitText}>Withdraw cash via P2P local agents</Text>
            </View>
            <View style={styles.benefitRow}>
              <CheckCircle2 size={16} color={colors.emerald} style={{ marginRight: 8 }} />
              <Text style={styles.benefitText}>Earn high-yield returns with Wealth Pool</Text>
            </View>
            <View style={styles.benefitRow}>
              <CheckCircle2 size={16} color={colors.emerald} style={{ marginRight: 8 }} />
              <Text style={styles.benefitText}>Apply for instant 30-day collateral loans</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleGoToKyc}
            activeOpacity={0.8}
          >
            <ShieldCheck size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.primaryBtnText}>Verify Identity (2 Mins)</Text>
            <ArrowRight size={16} color="#FFFFFF" style={{ marginLeft: 6 }} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelBtnText}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    paddingTop: 12,
    alignItems: 'center',
    position: 'relative',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    marginBottom: 16,
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 20,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconHalo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  badgeContainer: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginBottom: 8,
  },
  badgeText: {
    ...typography.caption,
    fontFamily: FONT_BOLD,
    color: '#D97706',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  title: {
    ...typography.heading3,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    ...typography.body2,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
    paddingHorizontal: 6,
  },
  benefitsCard: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitText: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.text,
    fontSize: 13,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 16,
    backgroundColor: colors.accent,
    borderRadius: radius.xl,
    marginBottom: 10,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: {
    fontFamily: FONT_BOLD,
    fontSize: 15,
    color: '#FFFFFF',
  },
  cancelBtn: {
    width: '100%',
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontFamily: FONT_BOLD,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
