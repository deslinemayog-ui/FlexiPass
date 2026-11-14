import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShieldCheck, X } from 'lucide-react-native';
import { colors, typography, spacing, radius, shadows, FONT_BOLD, FONT_REGULAR } from '../../theme';
import { Button } from './Button';
import { useCurrency } from '../../hooks/useCurrency';

export interface ReviewItem {
  label: string;
  value: string;
  isBold?: boolean;
}

interface ConfirmationModalProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  items: ReviewItem[];
  totalAmount?: number;
  totalCurrency?: string;
  confirmText?: string;
  children?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  title = 'Review Transaction',
  subtitle = 'Please verify all details before confirming.',
  items,
  totalAmount,
  totalCurrency = 'ZAR',
  confirmText = 'Confirm Payment',
  children,
  onConfirm,
  onCancel,
  loading = false,
}) => {
  const insets = useSafeAreaInsets();
  const { formatFromZAR } = useCurrency();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={[styles.contentCard, { paddingBottom: Math.max(insets.bottom + 12, spacing.lg) }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <ShieldCheck size={22} color={colors.accent} />
              <Text style={styles.title}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onCancel} style={styles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

          {/* Scrollable body so items never overflow modal boundaries */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollBodyContent}
            showsVerticalScrollIndicator={false}
          >
            {children}

            <View style={styles.detailsBox}>
              {items.map((item, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.itemRow,
                    idx === items.length - 1 && totalAmount === undefined ? styles.itemRowLast : null,
                  ]}
                >
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Text
                    style={[styles.itemValue, item.isBold ? styles.boldValue : null]}
                    numberOfLines={4}
                  >
                    {item.value}
                  </Text>
                </View>
              ))}

              {totalAmount !== undefined && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Payable</Text>
                  <Text style={styles.totalValue}>{formatFromZAR(totalAmount)}</Text>
                </View>
              )}
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <Button
              title="Cancel"
              onPress={onCancel}
              variant="outline"
              style={styles.cancelBtn}
              disabled={loading}
            />
            <Button
              title={confirmText}
              onPress={onConfirm}
              variant="secondary"
              loading={loading}
              style={styles.confirmBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  contentCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    maxHeight: '90%',
    ...shadows.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    ...typography.subtitle1,
    fontFamily: FONT_BOLD,
    color: colors.primary,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  subtitle: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 16,
  },
  scrollBody: {
    flexShrink: 1,
    marginBottom: spacing.md,
  },
  scrollBodyContent: {
    paddingBottom: spacing.xs,
  },
  detailsBox: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: spacing.md,
  },
  itemRowLast: {
    borderBottomWidth: 0,
  },
  itemLabel: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    fontSize: 13,
    flex: 1,
    maxWidth: '48%',
  },
  itemValue: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.primary,
    fontSize: 13,
    flex: 1.2,
    textAlign: 'right',
    flexShrink: 1,
    lineHeight: 18,
  },
  boldValue: {
    fontFamily: FONT_BOLD,
    color: colors.primary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1.5,
    borderTopColor: colors.border,
    marginTop: spacing.xs,
    paddingVertical: spacing.sm,
  },
  totalLabel: {
    ...typography.subtitle2,
    fontFamily: FONT_BOLD,
    color: colors.primary,
  },
  totalValue: {
    ...typography.subtitle1,
    fontFamily: FONT_BOLD,
    color: colors.accent,
  },
  btnRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  cancelBtn: {
    flex: 1,
  },
  confirmBtn: {
    flex: 1.5,
  },
});
