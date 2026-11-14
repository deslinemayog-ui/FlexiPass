import React, { useState, useMemo, useEffect } from "react";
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
import { Search, X, Check, ChevronDown, Globe } from "lucide-react-native";
import { countries } from "../../constants/countries";
import { colors, typography, spacing, radius, FONT_BOLD } from "../../theme";

export interface CountryItem {
  name: string;
  dialCode: string;
  isoCode: string;
  flag?: string;
}

/**
 * Converts ISO 3166-1 alpha-2 country code to emoji flag
 */
export function getFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return "🌐";
  try {
    const codePoints = countryCode
      .toUpperCase()
      .split("")
      .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  } catch {
    return "🌐";
  }
}

/**
 * Auto-detect user's current country using device timezone and locale
 */
export function detectUserCountry(): CountryItem {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.includes("Harare")) {
      const zim = countries.find((c) => c.isoCode === "ZW");
      if (zim) return zim;
    }
    if (tz.includes("Johannesburg") || tz.includes("Pretoria") || tz.includes("Cape_Town")) {
      const sa = countries.find((c) => c.isoCode === "ZA");
      if (sa) return sa;
    }
    if (tz.includes("Gaborone")) {
      const bw = countries.find((c) => c.isoCode === "BW");
      if (bw) return bw;
    }
    if (tz.includes("Lusaka")) {
      const zm = countries.find((c) => c.isoCode === "ZM");
      if (zm) return zm;
    }
    if (tz.includes("Maputo")) {
      const mz = countries.find((c) => c.isoCode === "MZ");
      if (mz) return mz;
    }
    if (tz.includes("Nairobi")) {
      const ke = countries.find((c) => c.isoCode === "KE");
      if (ke) return ke;
    }
    if (tz.includes("London")) {
      const gb = countries.find((c) => c.isoCode === "GB");
      if (gb) return gb;
    }
    if (tz.includes("New_York") || tz.includes("Los_Angeles") || tz.includes("Chicago")) {
      const us = countries.find((c) => c.isoCode === "US");
      if (us) return us;
    }
  } catch (e) {
    console.log("Could not auto-detect timezone country:", e);
  }
  // Default to South Africa
  return (
    countries.find((c) => c.isoCode === "ZA") || {
      name: "South Africa",
      dialCode: "+27",
      isoCode: "ZA",
    }
  );
}

interface CountrySelectorProps {
  selectedCountry?: CountryItem | null;
  selectedIsoCode?: string;
  onSelectCountry: (country: CountryItem) => void;
  label?: string;
  triggerStyle?: object;
  hideLabel?: boolean;
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  selectedCountry: controlledCountry,
  selectedIsoCode,
  onSelectCountry,
  label = "Select Country",
  triggerStyle,
  hideLabel = false,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Determine current active country
  const activeCountry = useMemo(() => {
    if (controlledCountry) return controlledCountry;
    if (selectedIsoCode) {
      const found = countries.find(
        (c) => c.isoCode.toUpperCase() === selectedIsoCode.toUpperCase()
      );
      if (found) return found;
    }
    return detectUserCountry();
  }, [controlledCountry, selectedIsoCode]);

  // Filter countries by query
  const filteredCountries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q) ||
        c.isoCode.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelect = (country: CountryItem) => {
    onSelectCountry(country);
    setModalVisible(false);
    setSearchQuery("");
  };

  return (
    <View style={styles.container}>
      {!hideLabel && <Text style={styles.label}>{label}</Text>}

      {/* Standalone Clickable Trigger */}
      <TouchableOpacity
        style={[styles.triggerButton, triggerStyle]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.75}
      >
        <View style={styles.triggerLeft}>
          <Text style={styles.flagEmoji}>
            {getFlagEmoji(activeCountry.isoCode)}
          </Text>
          <View style={styles.nameBlock}>
            <Text style={styles.triggerCountryName} numberOfLines={1}>
              {activeCountry.name}
            </Text>
            <Text style={styles.triggerDialCode}>
              {activeCountry.dialCode} • {activeCountry.isoCode}
            </Text>
          </View>
        </View>
        <ChevronDown size={18} color="#64748B" />
      </TouchableOpacity>

      {/* Standalone Country Selector Modal */}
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
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderTitleRow}>
              <Globe size={20} color={colors.accent} />
              <Text style={styles.modalTitle}>Choose a Country</Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                setModalVisible(false);
                setSearchQuery("");
              }}
            >
              <X size={20} color="#0F172A" />
            </TouchableOpacity>
          </View>

          {/* Search Input */}
          <View style={styles.searchBar}>
            <Search size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by country, code or dial (+27, +263)..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          {/* Countries List */}
          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.isoCode}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            initialNumToRender={20}
            maxToRenderPerBatch={25}
            windowSize={10}
            renderItem={({ item }) => {
              const isSelected = item.isoCode === activeCountry.isoCode;
              return (
                <TouchableOpacity
                  style={[
                    styles.countryItem,
                    isSelected ? styles.selectedCountryItem : null,
                  ]}
                  onPress={() => handleSelect(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.countryItemLeft}>
                    <Text style={styles.itemFlag}>
                      {getFlagEmoji(item.isoCode)}
                    </Text>
                    <View style={styles.itemTextContainer}>
                      <Text
                        style={[
                          styles.countryItemName,
                          isSelected ? styles.selectedCountryName : null,
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <Text style={styles.countryItemSub}>
                        {item.dialCode}
                      </Text>
                    </View>
                  </View>
                  {isSelected ? (
                    <View style={styles.checkCircle}>
                      <Check size={14} color="#FFFFFF" />
                    </View>
                  ) : (
                    <Text style={styles.isoCodeBadge}>{item.isoCode}</Text>
                  )}
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
};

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
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  triggerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  flagEmoji: {
    fontSize: 26,
    marginRight: spacing.sm,
  },
  nameBlock: {
    flex: 1,
  },
  triggerCountryName: {
    ...typography.subtitle2,
    color: "#0F172A",
    fontFamily: FONT_BOLD,
  },
  triggerDialCode: {
    ...typography.caption,
    color: "#64748B",
    fontSize: 11,
    marginTop: 1,
  },

  // Modal Styles
  modalSafeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  modalContent: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  modalHeaderTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  modalTitle: {
    ...typography.subtitle1,
    color: "#0F172A",
    fontFamily: FONT_BOLD,
    fontSize: 18,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  // Search Bar
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    height: 46,
    ...typography.body2,
    color: "#0F172A",
  },

  // List Item
  countryItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
  },
  selectedCountryItem: {
    backgroundColor: "#ECFDF5",
  },
  countryItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  itemFlag: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  itemTextContainer: {
    flex: 1,
  },
  countryItemName: {
    ...typography.body1,
    color: "#0F172A",
    fontFamily: FONT_BOLD,
  },
  selectedCountryName: {
    color: "#047857",
  },
  countryItemSub: {
    ...typography.caption,
    color: "#64748B",
    fontSize: 12,
    marginTop: 1,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  isoCodeBadge: {
    ...typography.caption,
    color: "#94A3B8",
    fontFamily: FONT_BOLD,
    fontSize: 12,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginLeft: 60,
  },
});
