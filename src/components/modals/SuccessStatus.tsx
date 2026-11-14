import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CheckCircle2, XCircle } from 'lucide-react-native';
import { colors, FONT_BOLD, FONT_REGULAR, spacing, radius } from '../../theme';
import { useDispatch } from 'react-redux';
import { setModalState } from '../../features/modal/modalSlice';

interface SuccessStatusProps {
  attr: {
    status?: boolean;
    message?: string;
    [key: string]: any;
  };
}

const SuccessStatus = memo(({ attr }: SuccessStatusProps) => {
  const dispatch = useDispatch();
  const { status, message } = attr;

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        {status ? (
          <CheckCircle2 size={130} color={colors.emerald} strokeWidth={1.75} />
        ) : (
          <XCircle size={130} color={colors.danger} strokeWidth={1.75} />
        )}
      </View>

      <Text style={[styles.title, { color: status ? colors.emerald : colors.danger }]}>
        {status ? 'Transaction Successful' : 'Transaction Unsuccessful'}
      </Text>

      <Text style={styles.message}>
        {message || (status ? 'Your transaction has been processed successfully.' : 'Your transaction was cancelled or could not be processed.')}
      </Text>

      <TouchableOpacity
        style={[styles.dismissBtn, { backgroundColor: status ? colors.emerald : colors.primary }]}
        onPress={() => dispatch(setModalState({ isVisible: false }))}
        activeOpacity={0.8}
      >
        <Text style={styles.dismissBtnText}>
          {status ? 'DONE' : 'CLOSE'}
        </Text>
      </TouchableOpacity>
    </View>
  );
});

export default SuccessStatus;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  iconContainer: {
    marginBottom: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: FONT_BOLD,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  message: {
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  dismissBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissBtnText: {
    fontFamily: FONT_BOLD,
    color: '#FFFFFF',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});
