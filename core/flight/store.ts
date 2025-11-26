import { create } from 'zustand';
import type { FlightPosition, FlightStatus } from '../types';

// Mock flight data for demo
const MOCK_FLIGHTS: FlightPosition[] = [
  {
    icao24: 'a1b2c3',
    callsign: 'UAL123',
    flightNumber: 'UA123',
    airline: 'United',
    lat: 40.6413,
    lon: -73.7781,
    altitude: 35000,
    heading: 45,
    speed: 520,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'd4e5f6',
    callsign: 'DAL456',
    flightNumber: 'DL456',
    airline: 'Delta',
    lat: 51.4700,
    lon: -0.4543,
    altitude: 38000,
    heading: 270,
    speed: 540,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'g7h8i9',
    callsign: 'BAW789',
    flightNumber: 'BA789',
    airline: 'British Airways',
    lat: 35.5494,
    lon: 139.7798,
    altitude: 41000,
    heading: 180,
    speed: 510,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'j1k2l3',
    callsign: 'SWA321',
    flightNumber: 'SW321',
    airline: 'Southwest',
    lat: 33.9425,
    lon: -118.4081,
    altitude: 28000,
    heading: 90,
    speed: 480,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'm4n5o6',
    callsign: 'AFR654',
    flightNumber: 'AF654',
    airline: 'Air France',
    lat: 48.8566,
    lon: 2.3522,
    altitude: 32000,
    heading: 135,
    speed: 495,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'p7q8r9',
    callsign: 'SIA888',
    flightNumber: 'SQ888',
    airline: 'Singapore Airlines',
    lat: 1.3521,
    lon: 103.8198,
    altitude: 39000,
    heading: 315,
    speed: 550,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 's1t2u3',
    callsign: 'QFA12',
    flightNumber: 'QF12',
    airline: 'Qantas',
    lat: -33.8688,
    lon: 151.2093,
    altitude: 43000,
    heading: 0,
    speed: 530,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'v4w5x6',
    callsign: 'EK201',
    flightNumber: 'EK201',
    airline: 'Emirates',
    lat: 25.2532,
    lon: 55.3657,
    altitude: 40000,
    heading: 225,
    speed: 545,
    lastUpdate: Date.now(),
    onGround: false,
  },
];

const MOCK_FLIGHT_DETAILS: Record<string, FlightStatus> = {
  'a1b2c3': {
    flightId: 'a1b2c3',
    airline: 'United',
    airlineLogo: 'https://example.com/united-logo.png',
    flightNumber: 'UA123',
    departureAirport: 'JFK',
    departureCity: 'New York',
    arrivalAirport: 'LHR',
    arrivalCity: 'London',
    schedDeparture: new Date(Date.now() - 3600000).toISOString(),
    schedArrival: new Date(Date.now() + 21600000).toISOString(),
    estArrival: new Date(Date.now() + 22200000).toISOString(),
    status: 'departed',
    delayMinutes: 10,
    aircraftType: 'Boeing 787-9',
    tailNumber: 'N29961',
    gate: 'A12',
    terminal: '7',
  },
  'd4e5f6': {
    flightId: 'd4e5f6',
    airline: 'Delta',
    flightNumber: 'DL456',
    departureAirport: 'LHR',
    departureCity: 'London',
    arrivalAirport: 'ATL',
    arrivalCity: 'Atlanta',
    schedDeparture: new Date(Date.now() - 7200000).toISOString(),
    schedArrival: new Date(Date.now() + 25200000).toISOString(),
    status: 'departed',
    aircraftType: 'Airbus A350-900',
    tailNumber: 'N501DN',
    gate: 'B23',
    terminal: '5',
  },
};

interface FlightStore {
  // All flights currently in the air (for globe)
  allFlights: FlightPosition[];
  
  // Flights user is tracking
  trackedFlights: FlightPosition[];
  
  // Detailed flight status (when viewing a specific flight)
  flightDetails: Record<string, FlightStatus>;
  
  // Loading states
  isLoadingFlights: boolean;
  
  // Actions
  setAllFlights: (flights: FlightPosition[]) => void;
  trackFlight: (flight: FlightPosition) => void;
  untrackFlight: (icao24: string) => void;
  fetchFlightDetails: (icao24: string) => Promise<FlightStatus | null>;
  startFlightUpdates: () => () => void;
}

export const useFlightStore = create<FlightStore>((set, get) => ({
  allFlights: [],
  trackedFlights: [],
  flightDetails: {},
  isLoadingFlights: false,

  setAllFlights: (flights) => set({ allFlights: flights }),

  trackFlight: (flight) => {
    const { trackedFlights } = get();
    if (!trackedFlights.find(f => f.icao24 === flight.icao24)) {
      set({ trackedFlights: [...trackedFlights, flight] });
    }
  },

  untrackFlight: (icao24) => {
    const { trackedFlights } = get();
    set({ trackedFlights: trackedFlights.filter(f => f.icao24 !== icao24) });
  },

  fetchFlightDetails: async (icao24: string) => {
    // Mock API call - in production, this would call the backend
    const details = MOCK_FLIGHT_DETAILS[icao24];
    if (details) {
      set((state) => ({
        flightDetails: { ...state.flightDetails, [icao24]: details },
      }));
      return details;
    }
    
    // Generate mock details for unknown flights
    const flight = get().allFlights.find(f => f.icao24 === icao24);
    if (flight) {
      const mockDetails: FlightStatus = {
        flightId: icao24,
        airline: flight.airline || 'Unknown Airline',
        flightNumber: flight.flightNumber || flight.callsign || 'N/A',
        departureAirport: 'UNK',
        arrivalAirport: 'UNK',
        schedDeparture: new Date(Date.now() - 3600000).toISOString(),
        schedArrival: new Date(Date.now() + 7200000).toISOString(),
        status: 'departed',
        aircraftType: 'Unknown',
      };
      set((state) => ({
        flightDetails: { ...state.flightDetails, [icao24]: mockDetails },
      }));
      return mockDetails;
    }
    
    return null;
  },

  startFlightUpdates: () => {
    // Initialize with mock data
    set({ allFlights: MOCK_FLIGHTS, isLoadingFlights: false });

    // Simulate position updates
    const interval = setInterval(() => {
      set((state) => ({
        allFlights: state.allFlights.map(flight => ({
          ...flight,
          // Simulate movement
          lat: flight.lat + (Math.random() - 0.5) * 0.5,
          lon: flight.lon + (Math.random() - 0.5) * 0.5,
          heading: (flight.heading || 0) + (Math.random() - 0.5) * 5,
          altitude: (flight.altitude || 35000) + (Math.random() - 0.5) * 500,
          lastUpdate: Date.now(),
        })),
      }));
    }, 5000);

    // Return cleanup function
    return () => clearInterval(interval);
  },
}));


