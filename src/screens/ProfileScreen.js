import React, { useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import theme from "../../theme";
import Logo from "../components/Logo";
import { Field, PageTitle, PrimaryButton } from "../components/UI";

export default function ProfileScreen({ profile, setProfile, onLogout }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);

  const openEditor = () => {
    setDraft({ ...profile });
    setEditing(true);
  };

  const save = () => {
    setProfile({
      ...draft,
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      vehicleNumber: draft.vehicleNumber.trim().toUpperCase()
    });
    setEditing(false);
  };

  const confirmLogout = () => {
    Alert.alert("Log out?", "Your bookings and profile will remain saved on this device.", [
      { text: "Stay signed in", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: onLogout }
    ]);
  };

  const updateDraft = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title="Profile" subtitle="Manage your personal details" />
        <View style={styles.profileHero}>
          <Logo compact />
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileSubtext}>PARKEASY member</Text>
        </View>

        <View style={styles.infoCard}>
          <ProfileRow icon="person-outline" label="Name" value={profile.name || "Not set"} />
          <ProfileRow icon="call-outline" label="Phone" value={profile.phone || "Not set"} />
          <ProfileRow
            icon="car-outline"
            label="Vehicle"
            value={profile.vehicleNumber ? `${profile.vehicleNumber} · ${capitalize(profile.vehicleType)}` : "Not set"}
          />
        </View>

        <PrimaryButton title="Edit profile" icon="create-outline" onPress={openEditor} />
        <Pressable accessibilityRole="button" onPress={confirmLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={20} color={theme.colors.red} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
        <Text style={styles.localNote}>Profile and booking information is stored locally on this device.</Text>
      </ScrollView>

      <Modal visible={editing} transparent animationType="slide" onRequestClose={() => setEditing(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={styles.backdropPress} onPress={() => setEditing(false)} accessibilityLabel="Close profile editor" />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Edit profile</Text>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Field
                label="Full name"
                icon="person-outline"
                value={draft.name}
                onChangeText={(value) => updateDraft("name", value)}
                placeholder="Your name"
                autoCapitalize="words"
              />
              <Field
                label="Phone number"
                icon="call-outline"
                value={draft.phone}
                onChangeText={(value) => updateDraft("phone", value)}
                placeholder="Your phone number"
                keyboardType="phone-pad"
                autoCapitalize="none"
              />
              <Field
                label="Vehicle number"
                icon="car-outline"
                value={draft.vehicleNumber}
                onChangeText={(value) => updateDraft("vehicleNumber", value)}
                placeholder="e.g. ABC 123"
                autoCapitalize="characters"
              />
              <Text style={styles.vehicleLabel}>Vehicle type</Text>
              <View style={styles.typeRow}>
                {["car", "bike"].map((type) => (
                  <Pressable
                    key={type}
                    accessibilityRole="button"
                    accessibilityState={{ selected: draft.vehicleType === type }}
                    onPress={() => updateDraft("vehicleType", type)}
                    style={[styles.typeButton, draft.vehicleType === type && styles.typeButtonSelected]}
                  >
                    <MaterialCommunityIcons
                      name={type === "car" ? "car" : "motorbike"}
                      size={20}
                      color={draft.vehicleType === type ? theme.colors.white : theme.colors.blue}
                    />
                    <Text style={[styles.typeText, draft.vehicleType === type && styles.typeTextSelected]}>
                      {capitalize(type)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.modalActions}>
                <PrimaryButton title="Save changes" onPress={save} disabled={!draft.name.trim()} />
                <PrimaryButton title="Cancel" variant="outline" onPress={() => setEditing(false)} />
              </View>
              <View style={styles.sheetBottomSpace} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function ProfileRow({ icon, label, value }) {
  return (
    <View style={styles.profileRow}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={19} color={theme.colors.blue} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : "";
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xl },
  profileHero: { alignItems: "center", padding: theme.spacing.lg, borderRadius: theme.radius.large, backgroundColor: theme.colors.white, marginBottom: theme.spacing.md },
  profileName: { marginTop: theme.spacing.sm, color: theme.colors.navy, fontSize: theme.fontSizes.title, fontWeight: "800" },
  profileSubtext: { marginTop: 3, color: theme.colors.muted, fontSize: theme.fontSizes.small },
  infoCard: { paddingHorizontal: theme.spacing.md, marginBottom: theme.spacing.md, borderRadius: theme.radius.medium, backgroundColor: theme.colors.white },
  profileRow: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: theme.spacing.md, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  rowIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: theme.colors.blueLight },
  rowText: { flex: 1 },
  rowLabel: { color: theme.colors.muted, fontSize: theme.fontSizes.small },
  rowValue: { marginTop: 3, color: theme.colors.text, fontSize: theme.fontSizes.body, fontWeight: "700" },
  logoutButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: theme.spacing.sm, minHeight: 50, marginTop: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.red, borderRadius: theme.radius.medium, backgroundColor: theme.colors.white },
  logoutText: { color: theme.colors.red, fontSize: theme.fontSizes.medium, fontWeight: "700" },
  localNote: { marginTop: theme.spacing.md, textAlign: "center", color: theme.colors.muted, fontSize: theme.fontSizes.small },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: theme.colors.blueBackdrop },
  backdropPress: { ...StyleSheet.absoluteFillObject },
  sheet: { maxHeight: "86%", paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.sm, borderTopLeftRadius: theme.radius.large, borderTopRightRadius: theme.radius.large, backgroundColor: theme.colors.background },
  sheetHandle: { width: 42, height: 5, borderRadius: 3, alignSelf: "center", backgroundColor: theme.colors.border, marginBottom: theme.spacing.md },
  sheetTitle: { marginBottom: theme.spacing.md, color: theme.colors.navy, fontSize: theme.fontSizes.title, fontWeight: "800" },
  vehicleLabel: { color: theme.colors.text, fontSize: theme.fontSizes.body, fontWeight: "700", marginBottom: theme.spacing.xs },
  typeRow: { flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.md },
  typeButton: { flex: 1, minHeight: 46, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.small, backgroundColor: theme.colors.white, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  typeButtonSelected: { borderColor: theme.colors.blue, backgroundColor: theme.colors.blue },
  typeText: { color: theme.colors.blue, fontSize: theme.fontSizes.body, fontWeight: "700" },
  typeTextSelected: { color: theme.colors.white },
  modalActions: { gap: theme.spacing.sm },
  sheetBottomSpace: { height: theme.spacing.md }
});
