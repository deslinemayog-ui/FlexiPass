import {
  Briefcase,
  CheckCircle2,
  CreditCard,
  FileText,
  Home,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, FONT_BOLD, FONT_REGULAR } from "../../theme";
import { UserProfile } from "../../types/user";
import { getFlagEmoji } from "../common/CountrySelector";

interface JurisdictionPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  hostCountry: string;
  user: UserProfile;
  onComplete: (data: {
    visitReason: string;
    homeAddress: string;
    isWorking: boolean;
    workAddress?: string;
    workEmail?: string;
    workPhone?: string;
    newExpireDate: number;
  }) => void;
}

const VISIT_REASONS = [
  "Employment / Work",
  "Family Reunion",
  "Emergency Shelter / Transit",
  "Business & Commerce",
  "Medical Care",
  "Educational / Study",
];

export const JurisdictionPaymentModal: React.FC<
  JurisdictionPaymentModalProps
> = ({ visible, onClose, hostCountry, user, onComplete }) => {
  const [selectedReason, setSelectedReason] = useState(VISIT_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [homeAddress, setHomeAddress] = useState(user.flexiHomeAddress || "");
  const [isWorking, setIsWorking] = useState(user.flexiIsWorking ?? true);
  const [workAddress, setWorkAddress] = useState(user.flexiWorkAddress || "");
  const [workEmail, setWorkEmail] = useState(user.flexiWorkEmail || "");
  const [workPhone, setWorkPhone] = useState(user.flexiWorkPhone || "");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const finalReason =
    selectedReason === "Other" ? customReason : selectedReason;

  const handlePayAndExtend = async () => {
    if (!homeAddress.trim()) {
      Alert.alert(
        "Missing Address",
        "Please provide your residential address in the host country.",
      );
      return;
    }

    if (isWorking) {
      if (!workAddress.trim() || !workEmail.trim() || !workPhone.trim()) {
        Alert.alert(
          "Work Details Required",
          "Since you indicated you are working, please provide your work address, work email, and work phone.",
        );
        return;
      }
    }

    setIsProcessing(true);

    // Simulate official payment & immigration clearance registry
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      const newExpire = Date.now() + 90 * 86400000;

      setTimeout(() => {
        setIsSuccess(false);
        onComplete({
          visitReason: finalReason,
          homeAddress,
          isWorking,
          workAddress: isWorking ? workAddress : undefined,
          workEmail: isWorking ? workEmail : undefined,
          workPhone: isWorking ? workPhone : undefined,
          newExpireDate: newExpire,
        });
        onClose();
      }, 1400);
    }, 1800);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalBackdrop}
      >
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.badgeIcon}>
                <ShieldCheck size={20} color="#10B981" />
              </View>
              <View>
                <Text style={styles.modalTitle}>
                  Jurisdiction Authorization
                </Text>
                <Text style={styles.modalSubtitle}>
                  Legal Transit Permit & +90 Days Extension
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

          {isSuccess ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconCircle}>
                <CheckCircle2 size={54} color="#10B981" />
              </View>
              <Text style={styles.successTitle}>
                Jurisdiction Authorized! 🎉
              </Text>
              <Text style={styles.successSubtitle}>
                Your PayFast payment of R450.00 has been cleared. FlexiPass is
                now active in {hostCountry} with +90 days legal transit
                standing.
              </Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {/* Jurisdiction Status Callout */}
              <View style={styles.jurisdictionBanner}>
                <View style={styles.jurisdictionBannerTop}>
                  <Text style={styles.flagText}>
                    {getFlagEmoji(hostCountry === "South Africa" ? "ZA" : "ZW")}
                  </Text>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.jurisdictionName}>
                      Current Territory: {hostCountry}
                    </Text>
                    <Text style={styles.jurisdictionNotice}>
                      Payment & visit registration required for official legal
                      accreditation
                    </Text>
                  </View>
                </View>
                <View style={styles.feeRow}>
                  <Text style={styles.feeLabel}>
                    Statutory Permit Fee (90 Days):
                  </Text>
                  <Text style={styles.feeAmount}>R 450.00 ZAR</Text>
                </View>
              </View>

              {/* 1. Reason for Visit */}
              <View style={styles.formSection}>
                <View style={styles.sectionTitleRow}>
                  <FileText size={16} color={colors.accent} />
                  <Text style={styles.sectionTitle}>1. Reason for Visit</Text>
                </View>
                <View style={styles.reasonsGrid}>
                  {VISIT_REASONS.map((reason) => {
                    const isSelected = selectedReason === reason;
                    return (
                      <TouchableOpacity
                        key={reason}
                        style={[
                          styles.reasonChip,
                          isSelected && styles.reasonChipActive,
                        ]}
                        onPress={() => setSelectedReason(reason)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.reasonChipText,
                            isSelected && styles.reasonChipTextActive,
                          ]}
                        >
                          {reason}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* 2. Home Address in Host Country */}
              <View style={styles.formSection}>
                <View style={styles.sectionTitleRow}>
                  <Home size={16} color={colors.accent} />
                  <Text style={styles.sectionTitle}>
                    2. Residential / Home Address
                  </Text>
                </View>
                <Text style={styles.inputHelp}>
                  Your current stay or living address within {hostCountry}
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. 144 Rivonia Rd, Sandton, Johannesburg"
                  placeholderTextColor="#94A3B8"
                  value={homeAddress}
                  onChangeText={setHomeAddress}
                />
              </View>

              {/* 3. Employment & Work Details */}
              <View style={styles.formSection}>
                <View style={styles.employmentToggleRow}>
                  <View style={styles.sectionTitleRow}>
                    <Briefcase size={16} color={colors.accent} />
                    <Text style={styles.sectionTitle}>
                      3. Are you currently working?
                    </Text>
                  </View>
                  <Switch
                    value={isWorking}
                    onValueChange={setIsWorking}
                    trackColor={{ false: "#CBD5E1", true: "#0D9488" }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {isWorking && (
                  <View style={styles.workingFieldsBox}>
                    <Text style={styles.inputFieldLabel}>
                      Work / Employer Address
                    </Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Sandton City Office Tower, 4th Floor"
                      placeholderTextColor="#94A3B8"
                      value={workAddress}
                      onChangeText={setWorkAddress}
                    />

                    <Text style={[styles.inputFieldLabel, { marginTop: 12 }]}>
                      Work Email
                    </Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. employee@company.co.za"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={workEmail}
                      onChangeText={setWorkEmail}
                    />

                    <Text style={[styles.inputFieldLabel, { marginTop: 12 }]}>
                      Work Phone / Contact Number
                    </Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. +27 11 234 5678"
                      placeholderTextColor="#94A3B8"
                      keyboardType="phone-pad"
                      value={workPhone}
                      onChangeText={setWorkPhone}
                    />
                  </View>
                )}
              </View>

              {/* 4. Payment Method - PayFast Only */}
              <View style={styles.formSection}>
                <View style={styles.sectionTitleRow}>
                  <CreditCard size={16} color={colors.accent} />
                  <Text style={styles.sectionTitle}>
                    4. Payment Method (PayFast)
                  </Text>
                </View>

                <View style={styles.payfastCard}>
                  <View style={styles.payfastTopRow}>
                    <View style={{ flex: 1 }}>
                      <View style={styles.payfastLogoRow}>
                        <Text style={styles.payfastBrand}>
                          Pay<Text style={{ color: "#DC2626" }}>Fast</Text>
                        </Text>
                        <View style={styles.payfastVerifiedBadge}>
                          <ShieldCheck size={11} color="#059669" />
                          <Text style={styles.payfastVerifiedText}>
                            OFFICIAL GATEWAY
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.payfastDesc}>
                        Official South African payment processing for Emergency
                        Travel accreditation. Supports Visa, Mastercard, Instant
                        EFT, Capitec Pay & SnapScan.
                      </Text>
                    </View>
                    <View style={styles.radioCircleActive}>
                      <View style={styles.radioInner} />
                    </View>
                  </View>

                  <View style={styles.payfastFooterRow}>
                    <Lock size={12} color="#059669" />
                    <Text style={styles.payfastSecurityText}>
                      256-Bit SSL Encrypted • Instant Consular Receipt
                    </Text>
                  </View>
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  isProcessing && styles.submitBtnDisabled,
                ]}
                onPress={handlePayAndExtend}
                disabled={isProcessing}
                activeOpacity={0.85}
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <ShieldCheck
                      size={20}
                      color="#FFFFFF"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.submitBtnText}>
                      Pay R 450.00 via PayFast
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: "90%",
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
    backgroundColor: "#ECFDF5",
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  jurisdictionBanner: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    marginBottom: 18,
  },
  jurisdictionBannerTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  flagText: {
    fontSize: 28,
  },
  jurisdictionName: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
  },
  jurisdictionNotice: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    fontFamily: FONT_REGULAR,
  },
  feeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  feeLabel: {
    fontSize: 12,
    fontFamily: FONT_REGULAR,
    color: "#475569",
  },
  feeAmount: {
    fontSize: 16,
    fontFamily: FONT_BOLD,
    color: "#0D9488",
  },
  formSection: {
    marginBottom: 20,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: FONT_BOLD,
    color: "#1E293B",
  },
  inputHelp: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 8,
    fontFamily: FONT_REGULAR,
  },
  reasonsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reasonChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  reasonChipActive: {
    backgroundColor: "rgba(13, 148, 136, 0.12)",
    borderColor: "#0D9488",
  },
  reasonChipText: {
    fontSize: 12,
    color: "#475569",
    fontFamily: FONT_REGULAR,
  },
  reasonChipTextActive: {
    color: "#0D9488",
    fontFamily: FONT_BOLD,
  },
  textInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: "#0F172A",
    fontFamily: FONT_REGULAR,
  },
  employmentToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  workingFieldsBox: {
    marginTop: 12,
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  inputFieldLabel: {
    fontSize: 12,
    fontFamily: FONT_BOLD,
    color: "#475569",
    marginBottom: 6,
  },
  payfastCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#0D9488",
    backgroundColor: "rgba(13, 148, 136, 0.04)",
  },
  payfastTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  payfastLogoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  payfastBrand: {
    fontSize: 16,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  payfastVerifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  payfastVerifiedText: {
    fontSize: 9,
    fontFamily: FONT_BOLD,
    color: "#059669",
    letterSpacing: 0.5,
  },
  payfastDesc: {
    fontSize: 11.5,
    color: "#64748B",
    lineHeight: 16,
    fontFamily: FONT_REGULAR,
  },
  payfastFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(13, 148, 136, 0.15)",
  },
  payfastSecurityText: {
    fontSize: 10.5,
    fontFamily: FONT_BOLD,
    color: "#059669",
  },
  radioCircleActive: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#0D9488",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#0D9488",
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0D9488",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
    shadowColor: "#0D9488",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontSize: 15,
    fontFamily: FONT_BOLD,
    color: "#FFFFFF",
  },
  successContainer: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  successIconCircle: {
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 18,
    fontFamily: FONT_BOLD,
    color: "#0F172A",
    textAlign: "center",
  },
  successSubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
    fontFamily: FONT_REGULAR,
  },
});
