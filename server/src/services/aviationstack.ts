/**
 * Aviationstack API Service
 * 
 * In production, this would connect to the actual Aviationstack API.
 * For now, it provides mock data that matches the expected structure.
 */

interface FlightStatus {
  flightId: string;
  airline: string;
  airlineLogo?: string;
  flightNumber: string;
  departureAirport: string;
  departureCity?: string;
  arrivalAirport: string;
  arrivalCity?: string;
  schedDeparture: string;
  schedArrival: string;
  estDeparture?: string;
  estArrival?: string;
  actualDeparture?: string;
  actualArrival?: string;
  status: 'scheduled' | 'boarding' | 'departed' | 'landed' | 'diverted' | 'delayed' | 'cancelled';
  delayMinutes?: number;
  aircraftType?: string;
  tailNumber?: string;
  gate?: string;
  terminal?: string;
  baggageBelt?: string;
}

// Mock flight database
const MOCK_FLIGHTS: Record<string, FlightStatus> = {
  'UA123': {
    flightId: 'ua123-20231115',
    airline: 'United Airlines',
    flightNumber: 'UA123',
    departureAirport: 'SFO',
    departureCity: 'San Francisco',
    arrivalAirport: 'JFK',
    arrivalCity: 'New York',
    schedDeparture: new Date(Date.now() + 3600000).toISOString(),
    schedArrival: new Date(Date.now() + 21600000).toISOString(),
    status: 'scheduled',
    aircraftType: 'Boeing 777-300ER',
    tailNumber: 'N77022',
    gate: 'A15',
    terminal: '3',
  },
  'BA178': {
    flightId: 'ba178-20231115',
    airline: 'British Airways',
    flightNumber: 'BA178',
    departureAirport: 'JFK',
    departureCity: 'New York',
    arrivalAirport: 'LHR',
    arrivalCity: 'London',
    schedDeparture: new Date(Date.now() - 7200000).toISOString(),
    schedArrival: new Date(Date.now() + 18000000).toISOString(),
    estArrival: new Date(Date.now() + 18600000).toISOString(),
    status: 'departed',
    delayMinutes: 10,
    aircraftType: 'Airbus A380-800',
    tailNumber: 'G-XLEF',
    gate: 'B42',
    terminal: '7',
  },
  'DL456': {
    flightId: 'dl456-20231115',
    airline: 'Delta Air Lines',
    flightNumber: 'DL456',
    departureAirport: 'LAX',
    departureCity: 'Los Angeles',
    arrivalAirport: 'ATL',
    arrivalCity: 'Atlanta',
    schedDeparture: new Date(Date.now() + 7200000).toISOString(),
    schedArrival: new Date(Date.now() + 21600000).toISOString(),
    status: 'scheduled',
    aircraftType: 'Boeing 757-200',
    tailNumber: 'N6701',
    gate: 'D8',
    terminal: '2',
  },
};

// Airport coordinates for route generation
const AIRPORT_COORDS: Record<string, { lat: number; lon: number }> = {
  'SFO': { lat: 37.6213, lon: -122.3790 },
  'JFK': { lat: 40.6413, lon: -73.7781 },
  'LAX': { lat: 33.9425, lon: -118.4081 },
  'LHR': { lat: 51.4700, lon: -0.4543 },
  'ATL': { lat: 33.6407, lon: -84.4277 },
  'ORD': { lat: 41.9742, lon: -87.9073 },
  'DFW': { lat: 32.8998, lon: -97.0403 },
  'DEN': { lat: 39.8561, lon: -104.6737 },
  'SEA': { lat: 47.4502, lon: -122.3088 },
  'MIA': { lat: 25.7959, lon: -80.2870 },
};

export class AviationstackService {
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = process.env.AVIATIONSTACK_API_KEY;
  }

  async getFlightStatus(flightNumber: string): Promise<FlightStatus | null> {
    // In production, make API call here:
    // const response = await fetch(`http://api.aviationstack.com/v1/flights?access_key=${this.apiKey}&flight_iata=${flightNumber}`);
    
    // For now, return mock data
    const normalizedFlightNumber = flightNumber.toUpperCase().replace(/\s+/g, '');
    return MOCK_FLIGHTS[normalizedFlightNumber] || null;
  }

  async searchFlights(
    departureAirport: string,
    arrivalAirport: string,
    date?: string
  ): Promise<FlightStatus[]> {
    // In production, make API call here
    
    // For now, filter mock data by route
    const matchingFlights = Object.values(MOCK_FLIGHTS).filter(
      (flight) =>
        flight.departureAirport === departureAirport.toUpperCase() &&
        flight.arrivalAirport === arrivalAirport.toUpperCase()
    );

    return matchingFlights;
  }

  async getFlightRoute(
    departureAirport: string,
    arrivalAirport: string
  ): Promise<Array<{ lat: number; lon: number; etaSegment: string }>> {
    const departure = AIRPORT_COORDS[departureAirport.toUpperCase()];
    const arrival = AIRPORT_COORDS[arrivalAirport.toUpperCase()];

    if (!departure || !arrival) {
      return [];
    }

    // Generate waypoints along great circle route
    const segments = 10;
    const route: Array<{ lat: number; lon: number; etaSegment: string }> = [];

    for (let i = 0; i <= segments; i++) {
      const fraction = i / segments;
      
      // Simple linear interpolation (great circle would be more accurate)
      const lat = departure.lat + (arrival.lat - departure.lat) * fraction;
      const lon = departure.lon + (arrival.lon - departure.lon) * fraction;

      route.push({
        lat,
        lon,
        etaSegment: new Date(Date.now() + (i * 3600000)).toISOString(),
      });
    }

    return route;
  }

  async getAirlines(): Promise<Array<{ iata: string; name: string }>> {
    // Mock airline data
    return [
      { iata: 'UA', name: 'United Airlines' },
      { iata: 'AA', name: 'American Airlines' },
      { iata: 'DL', name: 'Delta Air Lines' },
      { iata: 'BA', name: 'British Airways' },
      { iata: 'LH', name: 'Lufthansa' },
      { iata: 'AF', name: 'Air France' },
      { iata: 'EK', name: 'Emirates' },
      { iata: 'SQ', name: 'Singapore Airlines' },
    ];
  }
}


