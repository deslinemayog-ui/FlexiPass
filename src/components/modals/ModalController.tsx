import React, { memo } from 'react';
import {
  StyleSheet,
  ScrollView,
  Text,
  View,
  Modal,
  KeyboardAvoidingView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeftCircle, MoreHorizontal } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { setModalState } from '../../features/modal/modalSlice';
import SuccessStatus from './SuccessStatus';
import { colors, FONT_BOLD, radius, spacing } from '../../theme';

const COMPONENT_MAP: { [key: string]: any } = {
  SUCCESS_STATUS: SuccessStatus,
};

export const ModalController = memo(() => {
  const modalState = useSelector((state: RootState) => state.modalState);
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { isVisible, attr } = modalState;
  const headerText = attr?.headerText || 'STATUS';

  const componentKey = headerText.split(' ').join('_').toUpperCase();
  const SelectedComponent = COMPONENT_MAP[componentKey] || SuccessStatus;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={() => dispatch(setModalState({ isVisible: false }))}
    >
      <View style={styles.overlay}>
        <View style={styles.centeredView}>
          {/* Header Bar matching Mrdocs */}
          <View style={styles.profileFooterHeader}>
            <View style={styles.handleContainer}>
              <View style={styles.dragPill} />
            </View>
            <TouchableOpacity
              onPress={() => dispatch(setModalState({ isVisible: false }))}
              style={styles.statsContainer}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ArrowLeftCircle size={22} color="#64748B" />
              <Text style={styles.headerTitleText}>{headerText}</Text>
            </TouchableOpacity>
          </View>

          {/* Body Content */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.scrollView}
            contentContainerStyle={{
              paddingBottom: Math.max(insets.bottom + 24, 34),
            }}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              enabled
            >
              {SelectedComponent && <SelectedComponent attr={attr} />}
            </KeyboardAvoidingView>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});

export default ModalController;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  centeredView: {
    minHeight: '55%',
    maxHeight: '88%',
    marginTop: 'auto',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginHorizontal: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 20,
  },
  profileFooterHeader: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  handleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  dragPill: {
    width: 44,
    height: 5,
    borderRadius: radius.full,
    backgroundColor: '#CBD5E1',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  headerTitleText: {
    textTransform: 'uppercase',
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  scrollView: {
    marginTop: 4,
  },
});
