import React, { useEffect, useState } from "react";
import { Alert, SafeAreaView, StatusBar, StyleSheet, Text, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaProvider } from "react-native-safe-area-context";
import theme from "./theme";
import LoginScreen from "./src/screens/LoginScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import FindParkingScreen from "./src/screens/FindParkingScreen";
import MyBookingsScreen from "./src/screens/MyBookingsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import { LoadingView, PrimaryButton, StorageNotice } from "./src/components/UI";
import { loadAppData, saveAppData, saveSession } from "./src/storage/storage";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

export default function App() {
  const [booting, setBooting] = useState(true);
  const [startupError, setStartupError] = useState("");
  const [storageError, setStorageError] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [profile, setProfile] = useState(null);
  const [locations, setLocations] = useState([]);
  const [bookings, setBookings] = useState([]);

  const hydrate = async () => {
    setStartupError("");
    setBooting(true);
    try {
      const saved = await loadAppData();
      setAuthenticated(Boolean(saved.session));
      setProfile(saved.profile);
      setLocations(saved.locations);
      setBookings(saved.bookings);
      setBooting(false);
    } catch (error) {
      setStartupError("Could not load saved app data. Check device storage and try again.");
      setBooting(false);
    }
  };

  useEffect(() => {
    hydrate();
  }, []);

  useEffect(() => {
    if (!booting && profile && locations.length > 0) {
      saveAppData({ profile, locations, bookings }).then(() => setStorageError("")).catch(() => {
        setStorageError("Your latest changes could not be saved. Check device storage.");
      });
    }
  }, [booting, profile, locations, bookings]);

  const login = async (email) => {
    const savedName = email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
    const updatedProfile = profile.name === "ParkEasy User" ? { ...profile, name: savedName } : profile;
    await saveSession({ email });
    setProfile(updatedProfile);
    setAuthenticated(true);
  };

  const logout = async () => {
    try {
      await saveSession(null);
      setAuthenticated(false);
    } catch (error) {
      Alert.alert("Unable to log out", "Your login state could not be cleared. Please try again.");
    }
  };

  if (booting) return <LoadingView />;

  if (startupError) {
    return (
      <SafeAreaView style={styles.errorScreen}>
        <Text style={styles.errorTitle}>PARKEASY</Text>
        <Text style={styles.errorBody}>{startupError}</Text>
        <PrimaryButton title="Try again" onPress={hydrate} />
      </SafeAreaView>
    );
  }

  if (!profile || !locations.length) {
    return <LoadingView label="Parking data is unavailable." />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      <View style={styles.navigationRoot}>
        <StorageNotice message={storageError} />
        <NavigationContainer>
          <Stack.Navigator
            key={authenticated ? "signed-in" : "signed-out"}
            screenOptions={{ headerShown: false }}
          >
            {!authenticated ? (
              <Stack.Screen name="Login">
                {() => (
                  <SafeAreaView style={styles.loginRoot}>
                    <LoginScreen onLogin={login} />
                  </SafeAreaView>
                )}
              </Stack.Screen>
            ) : (
              <Stack.Screen name="Main">
                {() => (
                  <Tab.Navigator
                    screenOptions={({ route }) => ({
                      headerShown: false,
                      tabBarActiveTintColor: theme.colors.blue,
                      tabBarInactiveTintColor: theme.colors.muted,
                      tabBarStyle: styles.tabBar,
                      tabBarLabelStyle: styles.tabLabel,
                      tabBarIcon: ({ color, size }) => {
                        const icons = {
                          Dashboard: "grid",
                          "Find Parking": "search",
                          "My Bookings": "ticket",
                          Profile: "person"
                        };
                        return <Ionicons name={icons[route.name]} size={size} color={color} />;
                      }
                    })}
                  >
                    <Tab.Screen name="Dashboard">
                      {(props) => <DashboardScreen {...props} profile={profile} bookings={bookings} locations={locations} />}
                    </Tab.Screen>
                    <Tab.Screen name="Find Parking">
                      {(props) => (
                        <FindParkingScreen
                          {...props}
                          locations={locations}
                          setLocations={setLocations}
                          bookings={bookings}
                          setBookings={setBookings}
                          profile={profile}
                        />
                      )}
                    </Tab.Screen>
                    <Tab.Screen name="My Bookings">
                      {(props) => (
                        <MyBookingsScreen
                          {...props}
                          bookings={bookings}
                          setBookings={setBookings}
                          locations={locations}
                          setLocations={setLocations}
                        />
                      )}
                    </Tab.Screen>
                    <Tab.Screen name="Profile">
                      {(props) => <ProfileScreen {...props} profile={profile} setProfile={setProfile} onLogout={logout} />}
                    </Tab.Screen>
                  </Tab.Navigator>
                )}
              </Stack.Screen>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loginRoot: { flex: 1, backgroundColor: theme.colors.background },
  navigationRoot: { flex: 1, backgroundColor: theme.colors.background },
  tabBar: {
    height: 66,
    paddingTop: 6,
    paddingBottom: 8,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.white
  },
  tabLabel: { fontSize: theme.fontSizes.small, fontWeight: "700" },
  errorScreen: { flex: 1, padding: theme.spacing.lg, justifyContent: "center", gap: theme.spacing.md, backgroundColor: theme.colors.background },
  errorTitle: { textAlign: "center", color: theme.colors.navy, fontSize: theme.fontSizes.heading, fontWeight: "800" },
  errorBody: { color: theme.colors.text, textAlign: "center", fontSize: theme.fontSizes.body, marginBottom: theme.spacing.md }
});
