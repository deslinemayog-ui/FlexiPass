import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Search, X, Check, ChevronDown } from "lucide-react-native";
import { colors, typography, spacing, radius, FONT_BOLD, FONT_REGULAR } from "../../theme";

export interface DropdownItem<T = string> {
  id: T;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  badge?: string;
  category?: string;
}

interface DropdownProps<T = string> {
  label?: string;
  placeholder?: string;
  items: DropdownItem<T>[];
  selectedValue?: T | null;
  onSelect: (item: DropdownItem<T>) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  triggerStyle?: object;
  hideLabel?: boolean;
  disabled?: boolean;
  error?: string;
}

export function Dropdown<T = string>({
  label,
  placeholder = "Select an option",
  items,
  selectedValue,
  onSelect,
  searchable = true,
  searchPlaceholder = "Search...",
  triggerStyle,
  hideLabel = false,
  disabled = false,
  error,
}: DropdownProps<T>) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedItem = useMemo(() => {
    return items.find((it) => it.id === selectedValue) || null;
  }, [items, selectedValue]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase().trim();
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        (it.sublabel && it.sublabel.toLowerCase().includes(q)) ||
        (it.category && it.category.toLowerCase().includes(q))
    );
  }, [items, searchQuery]);

  const handleSelect = (item: DropdownItem<T>) => {
    onSelect(item);
    setModalVisible(false);
    setSearchQuery("");
  };

  return (
    <View style={styles.container}>
      {!hideLabel && label && <Text style={styles.label}>{label}</Text>}

      {/* Trigger Button */}
      <TouchableOpacity
        style={[
          styles.triggerButton,
          disabled && styles.triggerDisabled,
          error ? styles.triggerError : null,
          triggerStyle,
        ]}
        onPress={() => !disabled && setModalVisible(true)}
        activeOpacity={disabled ? 1 : 0.75}
      >
        <View style={styles.triggerLeft}>
          {selectedItem?.icon && (
            <View style={styles.triggerIconContainer}>
              {selectedItem.icon}
            </View>
          )}
          <View style={styles.triggerTextContainer}>
            <Text
              style={[
                styles.triggerText,
                !selectedItem && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {selectedItem ? selectedItem.label : placeholder}
            </Text>
            {selectedItem?.sublabel && (
              <Text style={styles.triggerSublabel} numberOfLines={1}>
                {selectedItem.sublabel}
              </Text>
            )}
          </View>
        </View>
        <ChevronDown size={18} color="#64748B" />
      </TouchableOpacity>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {/* Modal Sheet */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        statusBarTranslucent={true}
        onRequestClose={() => {
          setModalVisible(false);
          setSearchQuery("");
        }}
      >
        <SafeAreaView style={styles.modalSafeArea} edges={["top", "bottom"]}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{label || placeholder}</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                setModalVisible(false);
                setSearchQuery("");
              }}
            >
              <X size={18} color="#0F172A" />
            </TouchableOpacity>
          </View>

          {/* Search (if enabled or items > 5) */}
          {(searchable || items.length > 5) && (
            <View style={styles.searchBar}>
              <Search size={18} color="#94A3B8" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder={searchPlaceholder}
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
                clearButtonMode="while-editing"
              />
            </View>
          )}

          {/* List of items */}
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => String(item.id)}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => {
              const isSelected = item.id === selectedValue;
              return (
                <TouchableOpacity
                  style={[
                    styles.listItem,
                    isSelected && styles.selectedListItem,
                  ]}
                  onPress={() => handleSelect(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.listItemLeft}>
                    {item.icon && (
                      <View style={styles.itemIconBox}>
                        {item.icon}
                      </View>
                    )}
                    <View style={styles.itemTextContainer}>
                      <View style={styles.itemNameRow}>
                        <Text
                          style={[
                            styles.itemLabel,
                            isSelected && styles.selectedItemLabel,
                          ]}
                          numberOfLines={1}
                        >
                          {item.label}
                        </Text>
                        {item.badge && (
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>
                              {item.badge}
                            </Text>
                          </View>
                        )}
                      </View>
                      {item.sublabel && (
                        <Text style={styles.itemSublabel} numberOfLines={1}>
                          {item.sublabel}
                        </Text>
                      )}
                    </View>
                  </View>

                  {isSelected && (
                    <View style={styles.checkCircle}>
                      <Check size={14} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No options found</Text>
              </View>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    color: "#64748B",
    fontFamily: FONT_BOLD,
    marginBottom: spacing.xs,
  },
  triggerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  triggerDisabled: {
    backgroundColor: "#F8FAFC",
    opacity: 0.6,
  },
  triggerError: {
    borderColor: "#EF4444",
  },
  triggerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: spacing.sm,
  },
  triggerIconContainer: {
    marginRight: spacing.sm,
  },
  triggerTextContainer: {
    flex: 1,
  },
  triggerText: {
    ...typography.subtitle2,
    color: "#0F172A",
    fontFamily: FONT_BOLD,
  },
  placeholderText: {
    color: "#94A3B8",
    fontFamily: FONT_REGULAR,
  },
  triggerSublabel: {
    ...typography.caption,
    color: "#64748B",
    fontSize: 11,
    marginTop: 1,
  },
  errorText: {
    ...typography.caption,
    color: "#EF4444",
    marginTop: 4,
  },

  // Modal styles
  modalSafeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  modalTitle: {
    ...typography.subtitle1,
    color: "#0F172A",
    fontFamily: FONT_BOLD,
    fontSize: 17,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    height: 42,
    ...typography.body2,
    color: "#0F172A",
  },
  listContainer: {
    paddingTop: spacing.xs,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
  },
  selectedListItem: {
    backgroundColor: "#ECFDF5",
  },
  listItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  itemIconBox: {
    marginRight: spacing.md,
  },
  itemTextContainer: {
    flex: 1,
  },
  itemNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  itemLabel: {
    ...typography.body1,
    color: "#0F172A",
    fontFamily: FONT_BOLD,
  },
  selectedItemLabel: {
    color: "#047857",
  },
  itemSublabel: {
    ...typography.caption,
    color: "#64748B",
    marginTop: 2,
  },
  badge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    ...typography.caption,
    color: "#475569",
    fontFamily: FONT_BOLD,
    fontSize: 10,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginLeft: spacing.lg,
  },
  emptyContainer: {
    padding: spacing.xl,
    alignItems: "center",
  },
  emptyText: {
    ...typography.body2,
    color: "#94A3B8",
  },
});
