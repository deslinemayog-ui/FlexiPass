import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
  Dimensions,
  Platform,
} from "react-native";
import {
  X,
  ShieldAlert,
  Search,
  AlertTriangle,
  PhoneCall,
  UserX,
  Globe2,
  Calendar,
  Lock,
  ChevronRight,
  Shield,
} from "lucide-react-native";
import { colors, FONT_BOLD, FONT_REGULAR, radius, spacing } from "../../theme";
import { WantedPersonItem } from "../../types/user";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface WantedPersonsModalProps {
  visible: boolean;
  onClose: () => void;
}

const MOCK_WANTED_PERSONS: WantedPersonItem[] = [
  {
    id: "wnt-01",
    fullName: "Kudakwashe J. Moyo",
    alias: "Kuda 'The Courier'",
    passNumber: "FP-449182",
    countryOfOrigin: "Zimbabwe",
    warrantNo: "INT-RED-2026-8819",
    reason: "Cross-border illicit mineral transit and fraudulent emergency travel permit ring at Beitbridge border.",
    threatLevel: "RED_NOTICE",
    issuingAuthority: "SAPS National Priority Crimes / Interpol Red Desk",
    dateFlagged: "2026-10-19",
    status: "ACTIVE",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
  },
  {
    id: "wnt-02",
    fullName: "Emmanuel Mwanza",
    alias: "Bra Manu",
    passNumber: "FP-110293",
    countryOfOrigin: "Zambia",
    warrantNo: "INT-RED-2026-4412",
    reason: "Organized cross-border transit syndicate, falsified identity accreditation, and illegal labor smuggling.",
    threatLevel: "RED_NOTICE",
    issuingAuthority: "Zambia Police Service / SADC Regional Bureau",
    dateFlagged: "2026-10-14",
    status: "ACTIVE",
    photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80",
  },
  {
    id: "wnt-03",
    fullName: "Sipho Nhlanhla Dlamini",
    alias: "Commander Sipho",
    passNumber: "FP-883901",
    countryOfOrigin: "Eswatini",
    warrantNo: "SAPS-PRIO-2026-1028",
    reason: "Armed customs evasion, commercial tax fraud, and evading border management authority inspection.",
    threatLevel: "HIGH_ALERT",
    issuingAuthority: "Border Management Authority (BMA)",
    dateFlagged: "2026-09-28",
    status: "ACTIVE",
    photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80",
  },
  {
    id: "wnt-04",
    fullName: "Farai T. Chitepo",
    alias: "Dr. Farai",
    passNumber: "FP-772901",
    countryOfOrigin: "Zimbabwe",
    warrantNo: "INT-RED-2026-7731",
    reason: "Manufacture of counterfeit consular stamps and forged emergency pass certificates.",
    threatLevel: "RED_NOTICE",
    issuingAuthority: "Interpol National Central Bureau",
    dateFlagged: "2026-09-15",
    status: "ACTIVE",
    photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80",
  },
];

export const WantedPersonsModal: React.FC<WantedPersonsModalProps> = ({
  visible,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<WantedPersonItem | null>(null);

  const filteredPersons = MOCK_WANTED_PERSONS.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.fullName.toLowerCase().includes(q) ||
      (p.alias && p.alias.toLowerCase().includes(q)) ||
      p.warrantNo.toLowerCase().includes(q) ||
      p.countryOfOrigin.toLowerCase().includes(q)
    );
  });

  const handleReportTip = (person: WantedPersonItem) => {
    Alert.alert(
      "Report Sighting / Anonymous Tip",
      `Are you reporting an active sighting of ${person.fullName} (Warrant ${person.warrantNo})?\n\nThis will instantly dispatch telemetric GPS intelligence to the Border Management Authority.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Dispatch Tip Now",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Intelligence Dispatched",
              "Thank you. Your tip has been cryptographically routed to Border Control Task Forces and Interpol NCBs.",
            );
          },
        },
      ],
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.badgeIcon}>
                <ShieldAlert size={22} color="#EF4444" />
              </View>
              <View>
                <Text style={styles.modalTitle}>Wanted Persons & Red Notices</Text>
                <Text style={styles.modalSubtitle}>
                  Interpol & Border Security Interception Desk
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Legal Notice */}
          <View style={styles.alertNotice}>
            <AlertTriangle size={16} color="#DC2626" style={{ flexShrink: 0 }} />
            <Text style={styles.alertNoticeText}>
              Official law enforcement bulletin. Do not attempt direct confrontation. Report sightings directly to Border Police.
            </Text>
          </View>

          {/* Search Box */}
          <View style={styles.searchBox}>
            <Search size={16} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, warrant # or country..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollList}>
            {filteredPersons.map((person) => {
              const isRedNotice = person.threatLevel === "RED_NOTICE";
              return (
                <View key={person.id} style={styles.personCard}>
                  <View style={styles.personTop}>
                    <Image
                      source={{ uri: person.photoUrl }}
                      style={styles.avatarImg}
                    />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <View style={styles.nameRow}>
                        <Text style={styles.personName}>{person.fullName}</Text>
                        <View
                          style={[
                            styles.threatBadge,
                            {
                              backgroundColor: isRedNotice
                                ? "#FEE2E2"
                                : "#FEF3C7",
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.threatBadgeText,
                              {
                                color: isRedNotice
                                  ? "#DC2626"
                                  : "#D97706",
                              },
                            ]}
                          >
                            {isRedNotice ? "RED NOTICE" : "WARRANT"}
                          </Text>
                        </View>
                      </View>

                      {person.alias && (
                        <Text style={styles.aliasText}>"{person.alias}"</Text>
                      )}

                      <Text style={styles.metaText}>
                        Origin: {person.countryOfOrigin} • Pass: {person.passNumber}
                      </Text>
                      <Text style={styles.warrantText}>
                        Warrant: {person.warrantNo}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.reasonText}>{person.reason}</Text>

                  <View style={styles.cardFooter}>
                    <Text style={styles.authorityText}>
                      Issuing: {person.issuingAuthority}
                    </Text>

                    <TouchableOpacity
                      style={styles.reportBtn}
                      onPress={() => handleReportTip(person)}
                      activeOpacity={0.8}
                    >
                      <PhoneCall size={12} color="#DC2626" />
                      <Text style={styles.reportBtnText}>Report Sighting</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "88%",
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  badgeIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: 16,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  modalSubtitle: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#64748B",
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },
  alertNotice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderBottomWidth: 1,
    borderBottomColor: "#FEE2E2",
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 10,
  },
  alertNoticeText: {
    fontSize: 11,
    color: "#991B1B",
    flex: 1,
    fontFamily: FONT_REGULAR,
    lineHeight: 16,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    color: "#0F172A",
    fontFamily: FONT_REGULAR,
    padding: 0,
  },
  scrollList: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  personCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  personTop: {
    flexDirection: "row",
  },
  avatarImg: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
    borderWidth: 1.5,
    borderColor: "#EF4444",
  },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  personName: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  aliasText: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: "#EF4444",
    marginTop: 1,
  },
  metaText: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    fontFamily: FONT_REGULAR,
  },
  warrantText: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: "#0D9488",
    marginTop: 1,
  },
  threatBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  threatBadgeText: {
    fontSize: 9,
    fontFamily: FONT_BOLD,
    letterSpacing: 0.5,
  },
  reasonText: {
    fontSize: 12,
    color: "#334155",
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 10,
    lineHeight: 17,
    fontFamily: FONT_REGULAR,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  authorityText: {
    fontSize: 10,
    color: "#64748B",
    fontFamily: FONT_REGULAR,
    flex: 1,
  },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reportBtnText: {
    fontSize: 11,
    fontFamily: FONT_BOLD,
    color: "#DC2626",
  },
});
