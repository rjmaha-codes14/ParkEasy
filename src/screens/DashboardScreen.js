import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import theme from "../../theme";
import Logo from "../components/Logo";
import { PageTitle, PrimaryButton } from "../components/UI";

export default function DashboardScreen({ navigation, profile, bookings, locations }) {
  const activeCount = bookings.filter((booking) => booking.status === "active").length;
  const totalCount = bookings.length;
  const availableCount = locations.reduce(
    (total, location) => total + location.slots.filter((slot) => !slot.occupied).length,
    0
  );
  const summaries = [
    { label: "Available spots", value: availableCount, icon: "parking", color: theme.colors.green },
    { label: "Active bookings", value: activeCount, icon: "ticket-confirmation-outline", color: theme.colors.blue },
    { label: "Total bookings", value: totalCount, icon: "history", color: theme.colors.amber }
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.brandRow}>
        <View style={styles.brandText}>
          <Text style={styles.eyebrow}>PARKING MADE EASY</Text>
          <Text style={styles.greeting} numberOfLines={1}>Welcome, {profile.name}</Text>
        </View>
        <View style={styles.headerLogo}>
          <Logo size={44} />
        </View>
      </View>

      <View style={styles.hero}>
        <Logo size={72} />
        <Text style={styles.heroTitle}>Your space is waiting</Text>
        <Text style={styles.heroDescription}>Find convenient parking and book a spot in seconds.</Text>
      </View>

      <PageTitle title="Your overview" subtitle="A quick look at your parking activity" />
      <View style={styles.summaryRow}>
        {summaries.map((item) => (
          <View key={item.label} style={styles.summaryCard}>
            <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
            <Text style={styles.summaryValue}>{item.value}</Text>
            <Text style={styles.summaryLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Find parking" icon="search" onPress={() => navigation.navigate("Find Parking")} />
        <PrimaryButton
          title="My bookings"
          icon="ticket-outline"
          variant="outline"
          onPress={() => navigation.navigate("My Bookings")}
        />
      </View>
      <View style={styles.tip}>
        <Ionicons name="information-circle-outline" size={20} color={theme.colors.blue} />
        <Text style={styles.tipText}>Your bookings and profile are saved on this device.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xl },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: theme.spacing.md },
  brandText: { flex: 1 },
  headerLogo: { marginLeft: 12 },
  eyebrow: { color: theme.colors.muted, fontSize: theme.fontSizes.small, fontWeight: "700", letterSpacing: 1 },
  greeting: { marginTop: 4, color: theme.colors.navy, fontSize: 22, fontWeight: "800" },
  hero: { alignItems: "center", backgroundColor: theme.colors.white, borderRadius: theme.radius.large, padding: theme.spacing.md, marginBottom: theme.spacing.lg },
  heroTitle: { marginTop: theme.spacing.sm, color: theme.colors.navy, fontSize: theme.fontSizes.title, fontWeight: "800" },
  heroDescription: { marginTop: theme.spacing.xs, color: theme.colors.muted, fontSize: theme.fontSizes.body, textAlign: "center", lineHeight: 21 },
  summaryRow: { flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.lg },
  summaryCard: {
    flex: 1,
    minHeight: 112,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing.sm,
    borderRadius: theme.radius.medium,
    backgroundColor: theme.colors.white
  },
  summaryValue: { marginTop: 5, color: theme.colors.navy, fontSize: theme.fontSizes.title, fontWeight: "800" },
  summaryLabel: { marginTop: 3, textAlign: "center", color: theme.colors.muted, fontSize: theme.fontSizes.small },
  actions: { gap: theme.spacing.sm },
  tip: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, marginTop: theme.spacing.lg, padding: theme.spacing.md, borderRadius: theme.radius.small, backgroundColor: theme.colors.blueLight },
  tipText: { flex: 1, color: theme.colors.blue, fontSize: theme.fontSizes.small }
});
