import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import {
  colors,
  FONT_BOLD,
  FONT_REGULAR,
  radius,
  spacing,
  typography,
} from "../../theme";
import { useAppSelector, selectSelectedCurrency } from "../../store/hooks";

interface MoneyInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  currencySymbol?: string;
  error?: string;
  placeholder?: string;
  editable?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  containerStyle?: ViewStyle;
  inputBoxStyle?: ViewStyle;
  inputStyle?: TextStyle;
}

export const MoneyInput: React.FC<MoneyInputProps> = ({
  label = "Amount",
  value,
  onChangeText,
  currencySymbol,
  error,
  placeholder = "0.00",
  editable = true,
  onFocus,
  onBlur,
  containerStyle,
  inputBoxStyle,
  inputStyle,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const globalCurrency = useAppSelector(selectSelectedCurrency);

  // When in USD, user requested prefix to be "USD". In ZAR, prefix is "R".
  const resolvedSymbol =
    currencySymbol !== undefined
      ? currencySymbol === "$"
        ? "USD"
        : currencySymbol
      : globalCurrency === "USD"
      ? "USD"
      : "R";

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputBox,
          isFocused ? styles.focusedBox : null,
          error ? styles.errorBox : null,
          inputBoxStyle,
        ]}
      >
        <Text style={styles.currencySymbol}>{resolvedSymbol}</Text>
        <TextInput
          style={[styles.input, inputStyle, !editable && { color: '#94A3B8' }]}
          value={value}
          editable={editable}
          onChangeText={(val) => {
            // Allow numbers and single decimal point
            const cleaned = val.replace(/[^0-9.]/g, "");
            onChangeText(cleaned);
          }}
          keyboardType="decimal-pad"
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          onFocus={() => {
            setIsFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.subtitle2,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    marginBottom: spacing.xs,
    fontSize: 13,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    height: 54,
  },
  focusedBox: {
    borderColor: colors.accent,
    backgroundColor: "#FFFFFF",
  },
  errorBox: {
    borderColor: colors.danger,
  },
  currencySymbol: {
    fontFamily: FONT_BOLD,
    fontSize: 18,
    color: colors.primary,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: FONT_BOLD,
    fontSize: 18,
    color: colors.primary,
    paddingVertical: 0,
  },
  errorText: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.danger,
    marginTop: 4,
  },
});
