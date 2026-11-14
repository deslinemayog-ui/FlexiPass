import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, ShieldAlert, Landmark, PiggyBank, Coins, MessageSquare, ChevronRight } from 'lucide-react-native';

import { Screen } from '../components/common/Screen';
import { EmptyState } from '../components/common/EmptyState';
import { colors, typography, spacing, radius, shadows, FONT_BOLD, FONT_REGULAR } from '../theme';
import { useAppDispatch, useAppSelector, selectNotifications } from '../store/hooks';
import { markNotificationReadThunk } from '../features/notifications/notificationSlice';
import { formatRelativeTime } from '../utils/date';

export default function NotificationsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const notifications = useAppSelector(selectNotifications);

  const getIcon = (type: string) => {
    switch (type) {
      case 'SECURITY':
        return <ShieldAlert size={20} color={colors.accent} />;
      case 'LOAN':
        return <Landmark size={20} color={colors.indigo} />;
      case 'INVESTMENT':
        return <PiggyBank size={20} color={colors.emerald} />;
      case 'P2P':
        return <Coins size={20} color={colors.warning} />;
      default:
        return <Bell size={20} color={colors.primary} />;
    }
  };

  return (
    <Screen unsafe>

      {/* Quick Access to P2P Trade Chats */}
      <TouchableOpacity
        style={styles.chatHistoryBanner}
        onPress={() => router.push('/chat-history' as any)}
        activeOpacity={0.85}
      >
        <View style={styles.chatIconBox}>
          <MessageSquare size={20} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.chatBannerTitle}>P2P Trade Chats</Text>
          <Text style={styles.chatBannerSubtitle}>
            Return to your active or past cash-out chat rooms
          </Text>
        </View>
        <ChevronRight size={18} color="#64748B" />
      </TouchableOpacity>

      {notifications.length === 0 ? (
        <EmptyState title="No Notifications" message="You are all caught up!" />
      ) : (
        <View style={styles.list}>
          {notifications.map((n) => (
            <TouchableOpacity
              key={n.id}
              style={[styles.card, !n.isRead ? styles.unreadCard : null]}
              onPress={() => dispatch(markNotificationReadThunk(n.id))}
              activeOpacity={0.8}
            >
              <View style={styles.iconCircle}>{getIcon(n.type)}</View>
              <View style={styles.content}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{n.title}</Text>
                  {!n.isRead && <View style={styles.dot} />}
                </View>
                <Text style={styles.message}>{n.message}</Text>
                <Text style={styles.time}>{formatRelativeTime(n.createdAt)}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chatHistoryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    gap: 12,
    ...shadows.sm,
  },
  chatIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBannerTitle: {
    ...typography.subtitle2,
    color: '#0F172A',
    fontFamily: FONT_BOLD,
    fontSize: 14,
  },
  chatBannerSubtitle: {
    ...typography.caption,
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  list: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  unreadCard: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.accentLight,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.subtitle2,
    color: colors.primary,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  message: {
    ...typography.body2,
    color: colors.textSecondary,
    marginTop: 2,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 4,
  },
});
