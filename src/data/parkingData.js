// Static sample locations; current occupancy is stored separately on-device.
const locationSeeds = [
  { id: "central-plaza", name: "Central Plaza Parking", area: "Downtown", rate: 5.5 },
  { id: "riverside-mall", name: "Riverside Mall Garage", area: "Riverside", rate: 4.25 },
  { id: "airport-terminal", name: "Airport Terminal Lot", area: "Airport", rate: 8 },
  { id: "city-hospital", name: "City Hospital Parking", area: "Midtown", rate: 3.5 },
  { id: "tech-park", name: "Tech Park Garage", area: "North District", rate: 4.75 },
  { id: "old-town", name: "Old Town Square", area: "Old Town", rate: 3 }
];

export const initialLocations = locationSeeds.map((location, locationIndex) => ({
  ...location,
  slots: Array.from({ length: 8 }, (_, slotIndex) => ({
    id: `${String.fromCharCode(65 + Math.floor(slotIndex / 4))}${slotIndex % 4 + 1}`,
    occupied: (locationIndex * 3 + slotIndex * 2) % 7 === 0
  }))
}));

export const initialProfile = {
  name: "ParkEasy User",
  phone: "",
  vehicleNumber: "",
  vehicleType: "car"
};
