import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2 } from 'lucide-react-native';
import { colors, typography, spacing, radius, shadows, FONT_BOLD, FONT_REGULAR } from '../../theme';
import { Button } from './Button';
import { useCurrency } from '../../hooks/useCurrency';

export interface DetailRow {
  label: string;
  value: string;
}

interface SuccessViewProps {
  title?: string;
  amount?: number;
  currency?: string;
  subtitle?: string;
  reference?: string;
  details?: DetailRow[];
  onDone: () => void;
}

export const SuccessView: React.FC<SuccessViewProps> = ({
  title = 'Transaction Successful',
  amount,
  subtitle,
  reference,
  details = [],
  onDone,
}) => {
  const insets = useSafeAreaInsets();
  const { formatFromZAR } = useCurrency();

  return (
    <ScrollView
      style={styles.outerScroll}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: Math.max(insets.top + 20, spacing.xl),
          paddingBottom: Math.max(insets.bottom + 24, spacing.xxl),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.iconCircle}>
        <CheckCircle2 size={44} color={colors.emerald} />
      </View>

      <Text style={styles.title}>{title}</Text>

      {amount !== undefined && (
        <Text style={styles.amount}>{formatFromZAR(amount)}</Text>
      )}

      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      {reference ? (
        <View style={styles.refBox}>
          <Text style={styles.refLabel}>Reference Code</Text>
          <Text style={styles.refValue}>{reference}</Text>
        </View>
      ) : null}

      {details.length > 0 && (
        <View style={styles.detailsCard}>
          {details.map((d, i) => (
            <View
              key={i}
              style={[
                styles.detailRow,
                i === details.length - 1 ? styles.detailRowLast : null,
              ]}
            >
              <Text style={styles.detailLabel}>{d.label}</Text>
              <Text style={styles.detailValue} numberOfLines={3}>
                {d.value}
              </Text>
            </View>
          ))}
        </View>
      )}

      <Button title="Done" onPress={onDone} style={styles.doneBtn} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  outerScroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading2,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  amount: {
    ...typography.heading1,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: 18,
    maxWidth: '92%',
  },
  refBox: {
    backgroundColor: colors.surfaceSubtle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  refLabel: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    fontSize: 11,
  },
  refValue: {
    ...typography.subtitle2,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    marginTop: 2,
  },
  detailsCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadows.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: spacing.md,
  },
  detailRowLast: {
    borderBottomWidth: 0,
  },
  detailLabel: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    fontSize: 13,
    flex: 1,
    maxWidth: '46%',
  },
  detailValue: {
    ...typography.caption,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    fontSize: 13,
    flex: 1.2,
    textAlign: 'right',
    flexShrink: 1,
    lineHeight: 18,
  },
  doneBtn: {
    width: '100%',
  },
});
