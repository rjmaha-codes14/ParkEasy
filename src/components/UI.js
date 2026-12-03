import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import theme from "../../theme";

export function PrimaryButton({ title, onPress, variant = "primary", disabled = false, icon }) {
  const outline = variant === "outline";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        outline && styles.buttonOutline,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.pressed
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={outline ? theme.colors.blue : theme.colors.white} /> : null}
      <Text style={[styles.buttonText, outline && styles.buttonTextOutline]}>{title}</Text>
    </Pressable>
  );
}

export function PageTitle({ title, subtitle, right }) {
  return (
    <View style={styles.pageTitle}>
      <View style={styles.pageTitleText}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Field({ label, icon, value, onChangeText, placeholder, secureTextEntry, keyboardType, autoCapitalize = "none", error }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputRow, error && styles.inputError]}>
        {icon ? <Ionicons name={icon} size={18} color={theme.colors.muted} /> : null}
        <TextInput
          accessibilityLabel={label}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.muted}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function LoadingView({ label = "Loading your parking data..." }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={theme.colors.blue} />
      <Text style={styles.subtitle}>{label}</Text>
    </View>
  );
}

export function StorageNotice({ message }) {
  if (!message) return null;
  return (
    <View accessibilityRole="alert" style={styles.notice}>
      <Text style={styles.noticeText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: theme.radius.medium,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.blue,
    flexDirection: "row",
    gap: theme.spacing.sm,
    alignItems: "center",
    justifyContent: "center"
  },
  buttonOutline: { backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.blue },
  buttonDisabled: { opacity: 0.55 },
  pressed: { opacity: 0.82 },
  buttonText: { color: theme.colors.white, fontSize: theme.fontSizes.medium, fontWeight: "700" },
  buttonTextOutline: { color: theme.colors.blue },
  pageTitle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: theme.spacing.lg },
  pageTitleText: { flex: 1 },
  title: { color: theme.colors.navy, fontSize: theme.fontSizes.heading, fontWeight: "800" },
  subtitle: { color: theme.colors.muted, fontSize: theme.fontSizes.body, marginTop: 4 },
  fieldWrap: { marginBottom: theme.spacing.md },
  fieldLabel: { color: theme.colors.text, fontSize: theme.fontSizes.body, fontWeight: "700", marginBottom: theme.spacing.xs },
  inputRow: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.small,
    backgroundColor: theme.colors.white,
    paddingHorizontal: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  inputError: { borderColor: theme.colors.red },
  input: { flex: 1, color: theme.colors.text, fontSize: theme.fontSizes.medium, paddingVertical: 10 },
  errorText: { color: theme.colors.red, fontSize: theme.fontSizes.small, marginTop: 4 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: theme.spacing.md, backgroundColor: theme.colors.background },
  notice: { backgroundColor: theme.colors.redLight, padding: theme.spacing.sm, borderRadius: theme.radius.small, margin: theme.spacing.md },
  noticeText: { color: theme.colors.red, fontSize: theme.fontSizes.small, textAlign: "center" }
});
