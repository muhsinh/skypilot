/**
 * OpenSky Network API Service
 * 
 * In production, this would connect to the OpenSky Network API.
 * For now, it provides mock data for live aircraft positions.
 */

interface FlightPosition {
  icao24: string;
  callsign: string | null;
  lat: number;
  lon: number;
  altitude: number | null;
  heading: number | null;
  speed: number | null;
  lastUpdate: number;
  airline?: string;
  flightNumber?: string;
  verticalRate?: number;
  onGround: boolean;
}

// Mock aircraft for demo
const MOCK_AIRCRAFT: FlightPosition[] = [
  {
    icao24: 'a1b2c3',
    callsign: 'UAL123',
    flightNumber: 'UA123',
    airline: 'United',
    lat: 37.6213,
    lon: -100.3790,
    altitude: 35000,
    heading: 90,
    speed: 520,
    verticalRate: 0,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'd4e5f6',
    callsign: 'BAW178',
    flightNumber: 'BA178',
    airline: 'British Airways',
    lat: 52.3555,
    lon: -40.1234,
    altitude: 38000,
    heading: 45,
    speed: 540,
    verticalRate: 0,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'g7h8i9',
    callsign: 'DAL456',
    flightNumber: 'DL456',
    airline: 'Delta',
    lat: 35.5494,
    lon: -95.7798,
    altitude: 32000,
    heading: 135,
    speed: 510,
    verticalRate: -500,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'j1k2l3',
    callsign: 'AFR654',
    flightNumber: 'AF654',
    airline: 'Air France',
    lat: 48.8566,
    lon: 2.3522,
    altitude: 0,
    heading: 220,
    speed: 0,
    verticalRate: 0,
    lastUpdate: Date.now(),
    onGround: true,
  },
  {
    icao24: 'm4n5o6',
    callsign: 'SWR100',
    flightNumber: 'LX100',
    airline: 'Swiss',
    lat: 47.4647,
    lon: 8.5492,
    altitude: 2000,
    heading: 80,
    speed: 180,
    verticalRate: 2000,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'p7q8r9',
    callsign: 'SIA321',
    flightNumber: 'SQ321',
    airline: 'Singapore Airlines',
    lat: 15.3521,
    lon: 85.8198,
    altitude: 41000,
    heading: 270,
    speed: 550,
    verticalRate: 0,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 's1t2u3',
    callsign: 'QFA12',
    flightNumber: 'QF12',
    airline: 'Qantas',
    lat: -25.8688,
    lon: 140.2093,
    altitude: 43000,
    heading: 315,
    speed: 530,
    verticalRate: 0,
    lastUpdate: Date.now(),
    onGround: false,
  },
  {
    icao24: 'v4w5x6',
    callsign: 'UAE201',
    flightNumber: 'EK201',
    airline: 'Emirates',
    lat: 30.2532,
    lon: 45.3657,
    altitude: 40000,
    heading: 200,
    speed: 545,
    verticalRate: 0,
    lastUpdate: Date.now(),
    onGround: false,
  },
];

export class OpenSkyService {
  private username: string | undefined;
  private password: string | undefined;

  constructor() {
    this.username = process.env.OPENSKY_USERNAME;
    this.password = process.env.OPENSKY_PASSWORD;
  }

  async getAllAircraftPositions(): Promise<FlightPosition[]> {
    // In production, make API call here:
    // const response = await fetch('https://opensky-network.org/api/states/all');
    
    // For now, return mock data with simulated movement
    return MOCK_AIRCRAFT.map((aircraft) => ({
      ...aircraft,
      // Simulate movement
      lat: aircraft.lat + (Math.random() - 0.5) * 0.5,
      lon: aircraft.lon + (Math.random() - 0.5) * 0.5,
      heading: ((aircraft.heading || 0) + (Math.random() - 0.5) * 5 + 360) % 360,
      altitude: aircraft.onGround ? 0 : (aircraft.altitude || 35000) + (Math.random() - 0.5) * 500,
      lastUpdate: Date.now(),
    }));
  }

  async getAircraftPosition(icao24: string): Promise<FlightPosition | null> {
    // In production, make API call for specific aircraft
    
    const aircraft = MOCK_AIRCRAFT.find((a) => a.icao24 === icao24);
    if (!aircraft) return null;

    return {
      ...aircraft,
      lastUpdate: Date.now(),
    };
  }

  async getAircraftByCallsign(callsign: string): Promise<FlightPosition | null> {
    const aircraft = MOCK_AIRCRAFT.find(
      (a) => a.callsign?.toLowerCase() === callsign.toLowerCase()
    );
    
    if (!aircraft) return null;

    return {
      ...aircraft,
      lastUpdate: Date.now(),
    };
  }

  async getAircraftInBounds(
    minLat: number,
    maxLat: number,
    minLon: number,
    maxLon: number
  ): Promise<FlightPosition[]> {
    // Filter aircraft within geographic bounds
    return MOCK_AIRCRAFT.filter(
      (aircraft) =>
        aircraft.lat >= minLat &&
        aircraft.lat <= maxLat &&
        aircraft.lon >= minLon &&
        aircraft.lon <= maxLon
    );
  }

  // Stream positions for WebSocket updates
  generatePositionUpdate(): FlightPosition[] {
    return MOCK_AIRCRAFT.map((aircraft) => ({
      ...aircraft,
      lat: aircraft.lat + (Math.random() - 0.5) * 0.2,
      lon: aircraft.lon + (Math.random() - 0.5) * 0.2,
      heading: ((aircraft.heading || 0) + (Math.random() - 0.5) * 3 + 360) % 360,
      altitude: aircraft.onGround ? 0 : (aircraft.altitude || 35000) + (Math.random() - 0.5) * 200,
      speed: aircraft.onGround ? 0 : (aircraft.speed || 500) + (Math.random() - 0.5) * 20,
      lastUpdate: Date.now(),
    }));
  }
}


