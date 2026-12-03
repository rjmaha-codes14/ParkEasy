import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import theme from "../../theme";
import { PageTitle } from "../components/UI";

export default function MyBookingsScreen({ bookings, setBookings, locations, setLocations }) {
  const [activeTab, setActiveTab] = useState("active");
  const visibleBookings = bookings.filter((booking) =>
    activeTab === "active" ? booking.status === "active" : booking.status !== "active"
  );

  const confirmCancel = (booking) => {
    Alert.alert(
      "Cancel booking?",
      `Cancel your reservation at ${booking.locationName}, slot ${booking.slotId}?`,
      [
        { text: "Keep booking", style: "cancel" },
        {
          text: "Cancel booking",
          style: "destructive",
          onPress: () => {
            setBookings((current) =>
              current.map((item) =>
                item.id === booking.id ? { ...item, status: "cancelled", cancelledAt: new Date().toISOString() } : item
              )
            );
            setLocations((current) =>
              current.map((location) =>
                location.id === booking.locationId
                  ? {
                      ...location,
                      slots: location.slots.map((slot) =>
                        slot.id === booking.slotId ? { ...slot, occupied: false } : slot
                      )
                    }
                  : location
              )
            );
          }
        }
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title="My bookings" subtitle="Keep track of your parking reservations" />
        <View style={styles.tabs}>
          {[
            { id: "active", label: `Active (${bookings.filter((item) => item.status === "active").length})` },
            { id: "history", label: `History (${bookings.filter((item) => item.status !== "active").length})` }
          ].map((tab) => (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === tab.id }}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.tab, activeTab === tab.id && styles.tabSelected]}
            >
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextSelected]}>{tab.label}</Text>
            </Pressable>
          ))}
        </View>

        {visibleBookings.map((booking) => (
          <View key={booking.id} style={styles.bookingCard}>
            <View style={styles.bookingTop}>
              <View style={styles.bookingIcon}>
                <MaterialCommunityIcons name="parking" size={23} color={theme.colors.blue} />
              </View>
              <View style={styles.bookingHeading}>
                <Text style={styles.locationName}>{booking.locationName}</Text>
                <Text style={styles.areaText}>{booking.area}</Text>
              </View>
              <View style={[styles.statusBadge, booking.status !== "active" && styles.statusHistory]}>
                <Text style={[styles.statusText, booking.status !== "active" && styles.statusHistoryText]}>
                  {booking.status === "active" ? "Active" : "Cancelled"}
                </Text>
              </View>
            </View>

            <View style={styles.detailsGrid}>
              <Detail icon="car-outline" label="Vehicle" value={`${booking.vehicleNumber} · ${capitalize(booking.vehicleType)}`} />
              <Detail icon="grid-outline" label="Slot" value={booking.slotId} />
              <Detail icon="time-outline" label="Booked" value={formatDate(booking.createdAt)} />
              <Detail icon="hourglass-outline" label="Duration" value={`${booking.duration} hour${booking.duration === 1 ? "" : "s"}`} />
            </View>
            <View style={styles.chargeRow}>
              <Text style={styles.chargeLabel}>Total charge</Text>
              <Text style={styles.chargeValue}>${Number(booking.charge).toFixed(2)}</Text>
            </View>
            {booking.status === "active" ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => confirmCancel(booking)}
                style={styles.cancelButton}
              >
                <Ionicons name="close-circle-outline" size={18} color={theme.colors.red} />
                <Text style={styles.cancelText}>Cancel booking</Text>
              </Pressable>
            ) : null}
          </View>
        ))}

        {visibleBookings.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons name="ticket-outline" size={32} color={theme.colors.blue} />
            </View>
            <Text style={styles.emptyTitle}>{activeTab === "active" ? "No active bookings" : "No booking history"}</Text>
            <Text style={styles.emptyText}>
              {activeTab === "active"
                ? "Your confirmed parking reservations will appear here."
                : "Cancelled reservations will be kept here for reference."}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Detail({ icon, label, value }) {
  return (
    <View style={styles.detail}>
      <Ionicons name={icon} size={16} color={theme.colors.muted} />
      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Recently" : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : "";
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xl },
  tabs: { flexDirection: "row", padding: 4, marginBottom: theme.spacing.md, borderRadius: theme.radius.small, backgroundColor: theme.colors.backgroundMuted },
  tab: { flex: 1, minHeight: 42, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  tabSelected: { backgroundColor: theme.colors.white },
  tabText: { color: theme.colors.muted, fontSize: theme.fontSizes.body, fontWeight: "700" },
  tabTextSelected: { color: theme.colors.blue },
  bookingCard: { marginBottom: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radius.medium, backgroundColor: theme.colors.white },
  bookingTop: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  bookingIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: theme.colors.blueLight },
  bookingHeading: { flex: 1 },
  locationName: { color: theme.colors.navy, fontSize: theme.fontSizes.medium, fontWeight: "800" },
  areaText: { marginTop: 3, color: theme.colors.muted, fontSize: theme.fontSizes.small },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: theme.radius.pill, backgroundColor: theme.colors.greenLight },
  statusHistory: { backgroundColor: theme.colors.redLight },
  statusText: { color: theme.colors.green, fontSize: theme.fontSizes.small, fontWeight: "700" },
  statusHistoryText: { color: theme.colors.red },
  detailsGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: theme.spacing.md },
  detail: { width: "50%", flexDirection: "row", alignItems: "center", gap: 7, marginBottom: theme.spacing.sm },
  detailText: { flex: 1 },
  detailLabel: { color: theme.colors.muted, fontSize: theme.fontSizes.small },
  detailValue: { color: theme.colors.text, fontSize: theme.fontSizes.small, fontWeight: "700", marginTop: 2 },
  chargeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: theme.spacing.sm, borderTopWidth: 1, borderTopColor: theme.colors.border },
  chargeLabel: { color: theme.colors.text, fontSize: theme.fontSizes.body, fontWeight: "700" },
  chargeValue: { color: theme.colors.blue, fontSize: theme.fontSizes.title, fontWeight: "800" },
  cancelButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: theme.spacing.md, minHeight: 42, borderWidth: 1, borderColor: theme.colors.red, borderRadius: theme.radius.small },
  cancelText: { color: theme.colors.red, fontSize: theme.fontSizes.body, fontWeight: "700" },
  empty: { alignItems: "center", paddingVertical: theme.spacing.xl, paddingHorizontal: theme.spacing.lg },
  emptyIcon: { width: 66, height: 66, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: theme.colors.blueLight },
  emptyTitle: { marginTop: theme.spacing.md, color: theme.colors.navy, fontSize: theme.fontSizes.title, fontWeight: "800" },
  emptyText: { marginTop: theme.spacing.xs, color: theme.colors.muted, fontSize: theme.fontSizes.body, textAlign: "center", lineHeight: 21 }
});
