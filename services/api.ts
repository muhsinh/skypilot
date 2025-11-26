/**
 * REST API Client for SkyPilot Backend
 */

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const json: ApiResponse<T> = await response.json();

  if (!json.success) {
    throw new Error(json.error?.message || 'API request failed');
  }

  return json.data as T;
}

// Flight APIs
export const flightApi = {
  getByFlightNumber: (flightNumber: string) =>
    request(`/flights/${flightNumber}`),

  getByIcao24: (icao24: string) =>
    request(`/flights/icao/${icao24}`),

  search: (from: string, to: string, date?: string) =>
    request(`/flights/search?from=${from}&to=${to}${date ? `&date=${date}` : ''}`),

  getLivePositions: () =>
    request('/flights/live/positions'),
};

// Weather APIs
export const weatherApi = {
  getCurrent: (lat: number, lon: number) =>
    request(`/weather/current?lat=${lat}&lon=${lon}`),

  getAirport: (code: string) =>
    request(`/weather/airport/${code}`),

  getRoute: (waypoints: Array<{ lat: number; lon: number }>) =>
    request('/weather/route', {
      method: 'POST',
      body: JSON.stringify({ waypoints }),
    }),
};

// Delay Prediction APIs
export const delayApi = {
  predict: (flightStatus: any, plannedRoute?: any[], weatherSummary?: any[]) =>
    request('/delay/predict', {
      method: 'POST',
      body: JSON.stringify({
        flightStatus,
        plannedRoute,
        weatherSummary,
        timestamp: new Date().toISOString(),
      }),
    }),

  analyzeConnection: (
    inboundFlight: any,
    outboundFlight: any,
    minimumConnectionTime?: number
  ) =>
    request('/delay/connection-risk', {
      method: 'POST',
      body: JSON.stringify({
        inboundFlight,
        outboundFlight,
        minimumConnectionTime,
      }),
    }),

  getRouteReliability: (from: string, to: string, airline?: string) =>
    request(
      `/delay/route-reliability?from=${from}&to=${to}${airline ? `&airline=${airline}` : ''}`
    ),
};

// Trip APIs
export const tripApi = {
  getAll: () => request('/trips'),

  getById: (tripId: string) => request(`/trips/${tripId}`),

  create: (trip: any) =>
    request('/trips', {
      method: 'POST',
      body: JSON.stringify(trip),
    }),

  update: (tripId: string, updates: any) =>
    request(`/trips/${tripId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  delete: (tripId: string) =>
    request(`/trips/${tripId}`, {
      method: 'DELETE',
    }),

  addSegment: (tripId: string, segment: any) =>
    request(`/trips/${tripId}/segments`, {
      method: 'POST',
      body: JSON.stringify(segment),
    }),
};


