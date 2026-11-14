import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { colors, radius, spacing, typography } from "../../theme";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  leftIcon,
  rightIcon,
  style,
  ...props
}) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          props.multiline ? styles.multilineContainer : null,
          error ? styles.inputError : null,
        ]}
      >
        {leftIcon && (
          <View
            style={[
              styles.iconLeft,
              props.multiline ? styles.iconMultiline : null,
            ]}
          >
            {leftIcon}
          </View>
        )}
        <TextInput
          style={[
            styles.input,
            props.multiline ? styles.multilineInput : null,
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          {...props}
        />
        {rightIcon && (
          <View
            style={[
              styles.iconRight,
              props.multiline ? styles.iconMultiline : null,
            ]}
          >
            {rightIcon}
          </View>
        )}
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
    color: colors.text,
    marginBottom: spacing.xs,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 50,
    borderWidth: 0.7,
    borderColor: "#b4f5d5ff",
  },
  multilineContainer: {
    height: undefined,
    minHeight: 88,
    alignItems: "flex-start",
    paddingVertical: spacing.sm,
  },
  inputError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    ...typography.body1,
    color: colors.text,
  },
  multilineInput: {
    textAlignVertical: "top",
    paddingTop: 0,
  },
  iconLeft: {
    marginRight: spacing.xs,
  },
  iconRight: {
    marginLeft: spacing.xs,
  },
  iconMultiline: {
    marginTop: 2,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: 4,
  },
});
