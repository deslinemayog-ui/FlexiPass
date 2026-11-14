import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Check, Globe2, Search, ShieldCheck, X } from "lucide-react-native";
import {
  DEFAULT_FLEXI_COUNTRIES,
  flexiPassService,
  HostCountryFlexiPass,
} from "../../services/flexipass/flexiPassService";
import { colors, FONT_BOLD, FONT_REGULAR, radius, spacing, typography } from "../../theme";
import { UserProfile } from "../../types/user";

interface ChangeHostCountryModalProps {
  visible: boolean;
  user: UserProfile;
  currentHostCountry?: string;
  onClose: () => void;
  onCountryChanged: (updatedFields: Partial<UserProfile>) => void;
}

export const ChangeHostCountryModal: React.FC<ChangeHostCountryModalProps> = ({
  visible,
  user,
  currentHostCountry = "South Africa",
  onClose,
  onCountryChanged,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<HostCountryFlexiPass | null>(null);
  const [loading, setLoading] = useState(false);

  const filtered = DEFAULT_FLEXI_COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.isoCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConfirmChange = async (country: HostCountryFlexiPass) => {
    if (loading) return;
    setLoading(true);

    try {
      const updated = await flexiPassService.changeHostCountry(user.id, country);
      setLoading(false);
      onCountryChanged(updated);
      onClose();
      Alert.alert(
        "Host Country Updated",
        `Your FlexiPass emergency document is now registered in ${country.name}. Your active pass has been granted 90 days validity for this jurisdiction.`
      );
    } catch (err: any) {
      setLoading(false);
      Alert.alert(
        "Update Failed",
        err?.message || "Could not switch host country. Please retry."
      );
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheetContainer}>
          {/* Header Handle */}
          <View style={styles.dragHandle} />

          {/* Title Row */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Change Host Country</Text>
              <Text style={styles.sheetSubtitle}>
                Select the nation where you currently reside or need travel clearance
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <X size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Search Box */}
          <View style={styles.searchBox}>
            <Search size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search host country or code..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <X size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* List of Countries */}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const isCurrent =
                item.name.toLowerCase() === currentHostCountry.toLowerCase();

              return (
                <TouchableOpacity
                  style={[
                    styles.countryItem,
                    isCurrent && styles.countryItemActive,
                  ]}
                  onPress={() => handleConfirmChange(item)}
                  activeOpacity={0.75}
                  disabled={loading}
                >
                  <Text style={styles.flagEmoji}>{item.flagEmoji}</Text>

                  <View style={styles.countryInfo}>
                    <View style={styles.countryNameRow}>
                      <Text style={styles.countryName}>{item.name}</Text>
                      {isCurrent && (
                        <View style={styles.currentBadge}>
                          <Text style={styles.currentBadgeText}>CURRENT HOST</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.countryDescription}>
                      {item.description}
                    </Text>
                    <Text style={styles.countryMeta}>
                      Fee: {item.currencySymbol}
                      {item.amount} • {item.cycle * 30} Days Validity
                    </Text>
                  </View>

                  {isCurrent ? (
                    <View style={styles.checkIconBox}>
                      <Check size={18} color="#FFFFFF" />
                    </View>
                  ) : (
                    <View style={styles.selectArrow}>
                      <Globe2 size={16} color={colors.accent} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />

          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={styles.loadingText}>
                Updating host jurisdiction & credentials...
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "flex-end",
  },
  sheetContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    paddingBottom: 36,
    maxHeight: "85%",
  },
  dragHandle: {
    width: 44,
    height: 5,
    backgroundColor: "#CBD5E1",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  sheetTitle: {
    fontSize: 20,
    fontFamily: FONT_BOLD,
    color: colors.primary,
  },
  sheetSubtitle: {
    fontSize: 12.5,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    marginTop: 3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONT_REGULAR,
    color: colors.text,
  },
  listContent: {
    paddingBottom: 16,
  },
  countryItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: "#F1F5F9",
    marginBottom: 10,
  },
  countryItemActive: {
    borderColor: colors.accent,
    backgroundColor: "rgba(13, 148, 136, 0.04)",
  },
  flagEmoji: {
    fontSize: 28,
    marginRight: 14,
  },
  countryInfo: {
    flex: 1,
  },
  countryNameRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  countryName: {
    fontSize: 15,
    fontFamily: FONT_BOLD,
    color: colors.text,
  },
  currentBadge: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  currentBadgeText: {
    fontSize: 8,
    fontFamily: FONT_BOLD,
    color: "#059669",
  },
  countryDescription: {
    fontSize: 11.5,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    marginTop: 2,
  },
  countryMeta: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: colors.accent,
    marginTop: 3,
  },
  checkIconBox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  selectArrow: {
    padding: 6,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: colors.accent,
  },
});
