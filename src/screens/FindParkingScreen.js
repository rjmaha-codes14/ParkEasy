import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import theme from "../../theme";
import { PageTitle, PrimaryButton } from "../components/UI";

export default function FindParkingScreen({ locations, setLocations, bookings, setBookings, profile }) {
  const [query, setQuery] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState(profile.vehicleNumber || "");
  const [vehicleType, setVehicleType] = useState(profile.vehicleType || "car");
  const [duration, setDuration] = useState("1");
  const [formError, setFormError] = useState("");

  const filteredLocations = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    return locations.filter(
      (location) =>
        location.name.toLowerCase().includes(searchTerm) ||
        location.area.toLowerCase().includes(searchTerm)
    );
  }, [locations, query]);
  const selectedLocation = locations.find((location) => location.id === selectedLocationId);
  const hours = Number(duration);
  const estimate = selectedLocation && Number.isInteger(hours) && hours > 0
    ? (selectedLocation.rate * hours).toFixed(2)
    : "0.00";

  const openLocation = (location) => {
    setSelectedLocationId(location.id);
    setSelectedSlotId(null);
    setVehicleNumber(profile.vehicleNumber || "");
    setVehicleType(profile.vehicleType || "car");
    setDuration("1");
    setFormError("");
  };

  const closeModal = () => {
    setSelectedLocationId(null);
    setSelectedSlotId(null);
  };

  const reserve = () => {
    const validHours = Number(duration);
    if (!selectedSlotId) {
      setFormError("Select an available slot to continue.");
      return;
    }
    if (!vehicleNumber.trim()) {
      setFormError("Enter your vehicle number.");
      return;
    }
    if (!Number.isInteger(validHours) || validHours < 1 || validHours > 24) {
      setFormError("Duration must be between 1 and 24 hours.");
      return;
    }

    const slot = selectedLocation.slots.find((item) => item.id === selectedSlotId);
    if (!slot || slot.occupied) {
      setFormError("That slot is no longer available. Choose another slot.");
      return;
    }
    const createdAt = new Date().toISOString();
    const booking = {
      id: `${Date.now()}`,
      locationId: selectedLocation.id,
      locationName: selectedLocation.name,
      area: selectedLocation.area,
      slotId: selectedSlotId,
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      vehicleType,
      duration: validHours,
      rate: selectedLocation.rate,
      charge: Number((selectedLocation.rate * validHours).toFixed(2)),
      createdAt,
      status: "active"
    };
    setLocations((current) =>
      current.map((location) =>
        location.id === selectedLocation.id
          ? {
              ...location,
              slots: location.slots.map((item) =>
                item.id === selectedSlotId ? { ...item, occupied: true } : item
              )
            }
          : location
      )
    );
    setBookings((current) => [booking, ...current]);
    Alert.alert("Spot reserved", `${selectedLocation.name}, slot ${selectedSlotId} is booked.`);
    closeModal();
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <PageTitle title="Find parking" subtitle="Choose a location near you" />
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={theme.colors.muted} />
          <TextInput
            accessibilityLabel="Search parking locations"
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search by location or area"
            placeholderTextColor={theme.colors.muted}
            autoCorrect={false}
          />
          {query.length > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery("")}>
              <Ionicons name="close-circle" size={19} color={theme.colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {filteredLocations.map((location) => {
          const freeCount = location.slots.filter((slot) => !slot.occupied).length;
          const full = freeCount === 0;
          return (
            <Pressable key={location.id} style={styles.locationCard} onPress={() => openLocation(location)}>
              <View style={styles.locationTop}>
                <View style={styles.locationIcon}>
                  <MaterialCommunityIcons name="parking" size={24} color={theme.colors.blue} />
                </View>
                <View style={styles.locationHeading}>
                  <Text style={styles.locationName}>{location.name}</Text>
                  <Text style={styles.locationArea}>
                    <Ionicons name="location-outline" size={13} color={theme.colors.muted} /> {location.area}
                  </Text>
                </View>
                <View style={[styles.availability, full && styles.availabilityFull]}>
                  <View style={[styles.dot, full && styles.dotFull]} />
                  <Text style={[styles.availabilityText, full && styles.availabilityTextFull]}>
                    {full ? "Full" : `${freeCount} free`}
                  </Text>
                </View>
              </View>
              <View style={styles.locationBottom}>
                <View style={styles.rateRow}>
                  <MaterialCommunityIcons name="car" size={19} color={theme.colors.muted} />
                  <Text style={styles.rateText}>${location.rate.toFixed(2)} / hour</Text>
                  <Text style={styles.slotText}>{location.slots.length - freeCount}/{location.slots.length} occupied</Text>
                </View>
                <View style={styles.chooseRow}>
                  <Text style={styles.chooseText}>Choose a slot</Text>
                  <Ionicons name="chevron-forward" size={18} color={theme.colors.blue} />
                </View>
              </View>
            </Pressable>
          );
        })}
        {filteredLocations.length === 0 ? (
          <View style={styles.emptySearch}>
            <Ionicons name="search-outline" size={28} color={theme.colors.muted} />
            <Text style={styles.emptyText}>No parking locations match your search.</Text>
          </View>
        ) : null}
      </ScrollView>

      <Modal visible={Boolean(selectedLocation)} transparent animationType="slide" onRequestClose={closeModal}>
        <View style={styles.modalBackdrop}>
          <Pressable style={styles.backdropPress} onPress={closeModal} accessibilityLabel="Close parking details" />
          {selectedLocation ? (
            <View style={styles.sheet}>
              <View style={styles.sheetHandle} />
              <View style={styles.sheetHeader}>
                <View style={styles.sheetHeading}>
                  <Text style={styles.sheetTitle}>{selectedLocation.name}</Text>
                  <Text style={styles.locationArea}>{selectedLocation.area}</Text>
                </View>
                <Pressable onPress={closeModal} accessibilityRole="button" accessibilityLabel="Close">
                  <Ionicons name="close" size={24} color={theme.colors.muted} />
                </Pressable>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionLabel}>Select an available slot</Text>
                <View style={styles.legend}>
                  <Legend color={theme.colors.green} label="Available" />
                  <Legend color={theme.colors.red} label="Occupied" />
                  <Legend color={theme.colors.blue} label="Selected" />
                </View>
                <View style={styles.slotGrid}>
                  {selectedLocation.slots.map((slot) => {
                    const selected = slot.id === selectedSlotId;
                    return (
                      <Pressable
                        key={slot.id}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: slot.occupied, selected }}
                        disabled={slot.occupied}
                        onPress={() => {
                          setSelectedSlotId(slot.id);
                          setFormError("");
                        }}
                        style={[
                          styles.slot,
                          slot.occupied && styles.slotOccupied,
                          selected && styles.slotSelected
                        ]}
                      >
                        <MaterialCommunityIcons name="car" size={19} color={theme.colors.white} />
                        <Text style={styles.slotTextInside}>{slot.id}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.sectionLabel}>Reservation details</Text>
                <Text style={styles.inputLabel}>Vehicle number</Text>
                <TextInput
                  accessibilityLabel="Vehicle number"
                  style={styles.formInput}
                  value={vehicleNumber}
                  onChangeText={(value) => {
                    setVehicleNumber(value);
                    setFormError("");
                  }}
                  placeholder="e.g. ABC 123"
                  placeholderTextColor={theme.colors.muted}
                  autoCapitalize="characters"
                />
                <Text style={styles.inputLabel}>Vehicle type</Text>
                <View style={styles.typeRow}>
                  {["car", "bike"].map((type) => (
                    <Pressable
                      key={type}
                      accessibilityRole="button"
                      accessibilityState={{ selected: vehicleType === type }}
                      onPress={() => setVehicleType(type)}
                      style={[styles.typeButton, vehicleType === type && styles.typeButtonSelected]}
                    >
                      <MaterialCommunityIcons
                        name={type === "car" ? "car" : "motorbike"}
                        size={20}
                        color={vehicleType === type ? theme.colors.white : theme.colors.blue}
                      />
                      <Text style={[styles.typeText, vehicleType === type && styles.typeTextSelected]}>
                        {type === "car" ? "Car" : "Bike"}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.inputLabel}>Duration (hours, 1-24)</Text>
                <TextInput
                  accessibilityLabel="Duration in hours"
                  style={styles.formInput}
                  value={duration}
                  onChangeText={(value) => {
                    setDuration(value.replace(/[^0-9]/g, ""));
                    setFormError("");
                  }}
                  keyboardType="number-pad"
                  maxLength={2}
                />
                <View style={styles.estimateRow}>
                  <Text style={styles.estimateLabel}>Estimated charge</Text>
                  <Text style={styles.estimateValue}>${estimate}</Text>
                </View>
                {formError ? <Text style={styles.formError}>{formError}</Text> : null}
                <PrimaryButton title="Confirm reservation" onPress={reserve} />
                <View style={styles.sheetBottomSpace} />
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

function Legend({ color, label }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xl },
  searchBox: {
    minHeight: 50,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.small,
    backgroundColor: theme.colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  searchInput: { flex: 1, color: theme.colors.text, fontSize: theme.fontSizes.body, paddingVertical: 10 },
  locationCard: { padding: theme.spacing.md, marginBottom: theme.spacing.md, borderRadius: theme.radius.medium, backgroundColor: theme.colors.white },
  locationTop: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  locationIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: theme.colors.blueLight },
  locationHeading: { flex: 1 },
  locationName: { color: theme.colors.navy, fontSize: theme.fontSizes.medium, fontWeight: "800" },
  locationArea: { color: theme.colors.muted, fontSize: theme.fontSizes.small, marginTop: 4 },
  availability: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 6, borderRadius: theme.radius.pill, backgroundColor: theme.colors.greenLight },
  availabilityFull: { backgroundColor: theme.colors.redLight },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: theme.colors.green },
  dotFull: { backgroundColor: theme.colors.red },
  availabilityText: { color: theme.colors.green, fontSize: theme.fontSizes.small, fontWeight: "700" },
  availabilityTextFull: { color: theme.colors.red },
  locationBottom: { marginTop: theme.spacing.md, paddingTop: theme.spacing.md, borderTopWidth: 1, borderTopColor: theme.colors.border },
  rateRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  rateText: { color: theme.colors.text, fontSize: theme.fontSizes.body, fontWeight: "700" },
  slotText: { marginLeft: "auto", color: theme.colors.muted, fontSize: theme.fontSizes.small },
  chooseRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: theme.spacing.sm },
  chooseText: { color: theme.colors.blue, fontSize: theme.fontSizes.body, fontWeight: "700" },
  emptySearch: { alignItems: "center", padding: theme.spacing.xl, gap: theme.spacing.sm },
  emptyText: { color: theme.colors.muted, fontSize: theme.fontSizes.body, textAlign: "center" },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: theme.colors.blueBackdrop },
  backdropPress: { ...StyleSheet.absoluteFillObject },
  sheet: { maxHeight: "92%", paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.sm, borderTopLeftRadius: theme.radius.large, borderTopRightRadius: theme.radius.large, backgroundColor: theme.colors.background },
  sheetHandle: { width: 42, height: 5, borderRadius: 3, alignSelf: "center", backgroundColor: theme.colors.border, marginBottom: theme.spacing.md },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: theme.spacing.md },
  sheetHeading: { flex: 1 },
  sheetTitle: { color: theme.colors.navy, fontSize: theme.fontSizes.title, fontWeight: "800" },
  sectionLabel: { marginTop: theme.spacing.sm, marginBottom: theme.spacing.sm, color: theme.colors.navy, fontSize: theme.fontSizes.medium, fontWeight: "800" },
  legend: { flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.md },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendText: { color: theme.colors.muted, fontSize: theme.fontSizes.small },
  slotGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: theme.spacing.sm },
  slot: { width: "23%", minHeight: 58, marginBottom: 8, borderRadius: theme.radius.small, alignItems: "center", justifyContent: "center", backgroundColor: theme.colors.green },
  slotOccupied: { backgroundColor: theme.colors.red },
  slotSelected: { backgroundColor: theme.colors.blue, borderWidth: 2, borderColor: theme.colors.navy },
  slotTextInside: { color: theme.colors.white, fontSize: theme.fontSizes.small, fontWeight: "700", marginTop: 2 },
  inputLabel: { color: theme.colors.text, fontSize: theme.fontSizes.small, fontWeight: "700", marginBottom: 5 },
  formInput: { minHeight: 46, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.small, backgroundColor: theme.colors.white, color: theme.colors.text, fontSize: theme.fontSizes.body, paddingHorizontal: theme.spacing.md, marginBottom: theme.spacing.sm },
  typeRow: { flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.sm },
  typeButton: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.small, backgroundColor: theme.colors.white, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  typeButtonSelected: { borderColor: theme.colors.blue, backgroundColor: theme.colors.blue },
  typeText: { color: theme.colors.blue, fontSize: theme.fontSizes.body, fontWeight: "700" },
  typeTextSelected: { color: theme.colors.white },
  estimateRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: theme.spacing.md, marginBottom: theme.spacing.sm, borderRadius: theme.radius.small, backgroundColor: theme.colors.blueLight },
  estimateLabel: { color: theme.colors.navy, fontSize: theme.fontSizes.body, fontWeight: "700" },
  estimateValue: { color: theme.colors.blue, fontSize: theme.fontSizes.title, fontWeight: "800" },
  formError: { color: theme.colors.red, fontSize: theme.fontSizes.small, marginBottom: theme.spacing.sm },
  sheetBottomSpace: { height: theme.spacing.md }
});
