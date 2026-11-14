import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Compass,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react-native";
import React from "react";
import {
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { FONT_BOLD, FONT_REGULAR } from "../../theme";
import { TravelHistoryEvent, UserProfile } from "../../types/user";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface TravelHistoryModalProps {
  visible: boolean;
  onClose: () => void;
  user: UserProfile;
}

const DEFAULT_TRAVEL_EVENTS: TravelHistoryEvent[] = [
  {
    id: "tx-001",
    timestamp: "2026-10-18 09:24 CAT",
    country: "South Africa",
    checkpointName: "Beitbridge Land Port of Entry",
    direction: "INGRESS",
    officerBadge: "BMA-8842",
    status: "APPROVED",
    notes: "Emergency travel document verified. Biometric facial match 99.4%.",
  },
  {
    id: "tx-002",
    timestamp: "2026-08-12 14:10 CAT",
    country: "Zimbabwe",
    checkpointName: "Plumtree / Ramokgwebana Border Post",
    direction: "EGRESS",
    officerBadge: "ZIM-IMM-4019",
    status: "APPROVED",
    notes: "Consular transit pass presented. Clearance granted.",
  },
  {
    id: "tx-003",
    timestamp: "2026-05-04 11:32 CAT",
    country: "South Africa",
    checkpointName: "O.R. Tambo International Airport",
    direction: "INGRESS",
    officerBadge: "DHA-ORT-1102",
    status: "APPROVED",
    notes: "Regional cross-border biometric clearance. Verified via FlexiPass.",
  },
  {
    id: "tx-004",
    timestamp: "2026-02-21 16:45 CAT",
    country: "Mozambique",
    checkpointName: "Lebombo Border Control (Komatipoort)",
    direction: "TRANSIT",
    officerBadge: "SAPS-7704",
    status: "INSPECTED",
    notes: "Routine customs inspection. Zero contraband. Transit cleared.",
  },
];

export const TravelHistoryModal: React.FC<TravelHistoryModalProps> = ({
  visible,
  onClose,
  user,
}) => {
  const events =
    user.travelHistory && user.travelHistory.length > 0
      ? user.travelHistory
      : DEFAULT_TRAVEL_EVENTS;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.badgeIcon}>
                <Compass size={22} color="#0D9488" />
              </View>
              <View>
                <Text style={styles.modalTitle}>Official Travel History</Text>
                <Text style={styles.modalSubtitle}>
                  Border Crossings & Consular Movement Records
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <X size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* User Record Snapshot */}
          <View style={styles.userBanner}>
            <View>
              <Text style={styles.userName}>{user.fullName}</Text>
              <Text style={styles.userSub}>
                Pass No: {user.flexiPassNumber || "FP-928371"} • Nat:{" "}
                {user.country || "Zimbabwe"}
              </Text>
            </View>
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>{events.length} STAMPS</Text>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollList}
          >
            {events.map((event, index) => {
              const isIngress = event.direction === "INGRESS";
              return (
                <View key={event.id || index} style={styles.timelineItem}>
                  {/* Timeline Left Track */}
                  <View style={styles.timelineTrackCol}>
                    <View
                      style={[
                        styles.timelineDot,
                        { backgroundColor: isIngress ? "#0D9488" : "#F59E0B" },
                      ]}
                    >
                      {isIngress ? (
                        <ArrowDownLeft size={13} color="#FFFFFF" />
                      ) : (
                        <ArrowUpRight size={13} color="#FFFFFF" />
                      )}
                    </View>
                    {index < events.length - 1 && (
                      <View style={styles.timelineLine} />
                    )}
                  </View>

                  {/* Stamp Card */}
                  <View style={styles.stampCard}>
                    <View style={styles.stampHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.portName}>
                          {event.checkpointName}
                        </Text>
                        <View style={styles.locationRow}>
                          <MapPin size={12} color="#64748B" />
                          <Text style={styles.countryName}>
                            {event.country}
                          </Text>
                        </View>
                      </View>

                      <View
                        style={[
                          styles.directionBadge,
                          {
                            backgroundColor: isIngress
                              ? "rgba(13, 148, 136, 0.12)"
                              : "rgba(245, 158, 11, 0.12)",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.directionBadgeText,
                            { color: isIngress ? "#0D9488" : "#D97706" },
                          ]}
                        >
                          {event.direction}
                        </Text>
                      </View>
                    </View>

                    {event.notes && (
                      <Text style={styles.stampNotes}>{event.notes}</Text>
                    )}

                    <View style={styles.stampFooter}>
                      <View style={styles.footerCol}>
                        <Calendar size={11} color="#94A3B8" />
                        <Text style={styles.footerMetaText}>
                          {event.timestamp}
                        </Text>
                      </View>
                      <View style={styles.footerCol}>
                        <ShieldCheck size={11} color="#10B981" />
                        <Text style={styles.footerMetaText}>
                          Officer: {event.officerBadge}
                        </Text>
                      </View>
                    </View>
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
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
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
    backgroundColor: "rgba(13, 148, 136, 0.1)",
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
  userBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  userName: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  userSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
    fontFamily: FONT_REGULAR,
  },
  totalBadge: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  totalBadgeText: {
    color: "#F8FAFC",
    fontSize: 10,
    fontFamily: FONT_BOLD,
    letterSpacing: 0.5,
  },
  scrollList: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timelineTrackCol: {
    alignItems: "center",
    width: 28,
    marginRight: 10,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: "#E2E8F0",
    marginVertical: 4,
  },
  stampCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  stampHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  portName: {
    fontSize: 13,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  countryName: {
    fontSize: 11,
    color: "#64748B",
    fontFamily: FONT_REGULAR,
  },
  directionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  directionBadgeText: {
    fontSize: 10,
    fontFamily: FONT_BOLD,
  },
  stampNotes: {
    fontSize: 11,
    color: "#334155",
    lineHeight: 16,
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
    marginBottom: 8,
    fontFamily: FONT_REGULAR,
  },
  stampFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  footerCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  footerMetaText: {
    fontSize: 10,
    color: "#64748B",
    fontFamily: FONT_REGULAR,
  },
});
