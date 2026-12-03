import AsyncStorage from "@react-native-async-storage/async-storage";
import { initialLocations, initialProfile } from "../data/parkingData";

const STORAGE_KEYS = {
  session: "@parkeasy/session",
  profile: "@parkeasy/profile",
  locations: "@parkeasy/locations",
  bookings: "@parkeasy/bookings"
};

const parseStored = (value, fallback) => (value ? JSON.parse(value) : fallback);

export async function loadAppData() {
  const [sessionValue, profileValue, locationsValue, bookingsValue] =
    await AsyncStorage.multiGet(Object.values(STORAGE_KEYS));
  const values = Object.fromEntries(
    [sessionValue, profileValue, locationsValue, bookingsValue].map(([key, value]) => [key, value])
  );

  return {
    session: parseStored(values[STORAGE_KEYS.session], null),
    profile: parseStored(values[STORAGE_KEYS.profile], initialProfile),
    locations: parseStored(values[STORAGE_KEYS.locations], initialLocations),
    bookings: parseStored(values[STORAGE_KEYS.bookings], [])
  };
}

export async function saveAppData({ profile, locations, bookings }) {
  await AsyncStorage.multiSet([
    [STORAGE_KEYS.profile, JSON.stringify(profile)],
    [STORAGE_KEYS.locations, JSON.stringify(locations)],
    [STORAGE_KEYS.bookings, JSON.stringify(bookings)]
  ]);
}

export async function saveSession(session) {
  if (session) {
    await AsyncStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    return;
  }
  await AsyncStorage.removeItem(STORAGE_KEYS.session);
}
