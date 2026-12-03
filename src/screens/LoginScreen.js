import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import theme from "../../theme";
import Logo from "../components/Logo";
import { Field, PrimaryButton } from "../components/UI";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const nextErrors = {};
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onLogin(email.trim().toLowerCase());
    } catch (error) {
      setErrors({ form: "Could not save your login. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.logoWrapper}>
          <Logo size={120} />
        </View>
        <Text style={styles.welcome}>Welcome back</Text>
        <Text style={styles.description}>Sign in to find your perfect parking spot.</Text>

        <View style={styles.form}>
          <Field
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setErrors((previous) => ({ ...previous, email: "", form: "" }));
            }}
            placeholder="you@example.com"
            keyboardType="email-address"
            error={errors.email}
          />
          <Field
            label="Password"
            icon="lock-closed-outline"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setErrors((previous) => ({ ...previous, password: "", form: "" }));
            }}
            placeholder="Enter your password"
            secureTextEntry
            error={errors.password}
          />
          {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}
          <PrimaryButton
            title={submitting ? "Signing in..." : "Sign in"}
            onPress={submit}
            disabled={submitting}
          />
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl
  },
  logoWrapper: { alignItems: "center" },
  welcome: { marginTop: theme.spacing.xl, textAlign: "center", color: theme.colors.navy, fontSize: theme.fontSizes.heading, fontWeight: "800" },
  description: { marginTop: theme.spacing.xs, marginBottom: theme.spacing.lg, textAlign: "center", color: theme.colors.muted, fontSize: theme.fontSizes.body },
  form: { padding: theme.spacing.md, backgroundColor: theme.colors.white, borderRadius: theme.radius.medium },
  formError: { color: theme.colors.red, fontSize: theme.fontSizes.small, marginBottom: theme.spacing.sm },
});
