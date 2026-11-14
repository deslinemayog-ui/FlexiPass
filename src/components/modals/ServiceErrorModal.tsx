import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertTriangle, X, Clock, Wrench } from 'lucide-react-native';
import { colors, typography, spacing, radius, shadows, FONT_BOLD, FONT_REGULAR } from '../../theme';
import { Button } from '../common/Button';

interface ServiceErrorModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  rawError?: string | null;
  onClose: () => void;
}

export const ServiceErrorModal: React.FC<ServiceErrorModalProps> = ({
  visible,
  title = "Service Temporarily Unavailable",
  message = "We are aware of this issue and our technical team is currently resolving it. Please try again shortly.",
  rawError,
  onClose,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.card, { paddingBottom: Math.max(insets.bottom + 16, spacing.lg) }]}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.iconContainer}>
            <View style={styles.iconBadge}>
              <AlertTriangle size={32} color="#D97706" />
            </View>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {rawError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorLabel}>System Output:</Text>
              <Text style={styles.errorText} numberOfLines={3}>
                {rawError}
              </Text>
            </View>
          ) : null}

          <View style={styles.infoBadge}>
            <Clock size={14} color={colors.textMuted} />
            <Text style={styles.infoBadgeText}>Estimated resolution: Within a few minutes</Text>
          </View>

          <Button
            title="Understood"
            onPress={onClose}
            variant="secondary"
            size="lg"
            style={styles.actionBtn}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.lg,
  },
  closeBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    padding: spacing.xs,
    zIndex: 10,
  },
  iconContainer: {
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  title: {
    ...typography.heading3,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.body2,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  errorBox: {
    width: '100%',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    marginBottom: spacing.md,
  },
  errorLabel: {
    ...typography.caption,
    fontFamily: FONT_BOLD,
    color: colors.textMuted,
    marginBottom: 2,
    fontSize: 11,
  },
  errorText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  infoBadgeText: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
  },
  actionBtn: {
    width: '100%',
  },
});
