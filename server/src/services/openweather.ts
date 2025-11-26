/**
 * OpenWeather API Service
 * 
 * In production, this would connect to the OpenWeather One Call 3.0 API.
 * For now, it provides mock weather data.
 */

interface CurrentWeather {
  lat: number;
  lon: number;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  pressure: number;
  windSpeedKts: number;
  windDirectionDeg: number;
  visibility: number;
  cloudCover: number;
  conditions: string;
  icon: string;
  sunrise: string;
  sunset: string;
}

interface AirportWeather extends CurrentWeather {
  airportCode: string;
  airportName: string;
}

interface RouteWeatherSnapshot {
  segmentId: string;
  lat: number;
  lon: number;
  altitudeFlightLevel?: number;
  time: string;
  temperatureC: number;
  windSpeedKts: number;
  windDirectionDeg: number;
  precipitationMm: number;
  turbulenceIndex?: number;
  alertLevel?: 'none' | 'info' | 'warning' | 'danger';
  visibility?: number;
  cloudCover?: number;
  weatherIcon?: string;
  description?: string;
}

// Mock airport locations
const AIRPORTS: Record<string, { lat: number; lon: number; name: string }> = {
  'SFO': { lat: 37.6213, lon: -122.3790, name: 'San Francisco International' },
  'JFK': { lat: 40.6413, lon: -73.7781, name: 'John F. Kennedy International' },
  'LHR': { lat: 51.4700, lon: -0.4543, name: 'London Heathrow' },
  'LAX': { lat: 33.9425, lon: -118.4081, name: 'Los Angeles International' },
  'ATL': { lat: 33.6407, lon: -84.4277, name: 'Hartsfield-Jackson Atlanta' },
  'ORD': { lat: 41.9742, lon: -87.9073, name: "Chicago O'Hare International" },
  'DFW': { lat: 32.8998, lon: -97.0403, name: 'Dallas/Fort Worth International' },
  'DEN': { lat: 39.8561, lon: -104.6737, name: 'Denver International' },
};

function generateMockWeather(lat: number, lon: number): CurrentWeather {
  // Generate pseudo-random weather based on coordinates
  const seed = Math.abs(lat * 100 + lon * 10) % 100;
  
  return {
    lat,
    lon,
    temperatureC: 15 + (seed % 20) - 5, // 10-30°C range
    feelsLikeC: 14 + (seed % 20) - 5,
    humidity: 40 + (seed % 50),
    pressure: 1010 + (seed % 20) - 10,
    windSpeedKts: 5 + (seed % 25),
    windDirectionDeg: (seed * 3.6) % 360,
    visibility: 10000 - (seed % 5000),
    cloudCover: seed % 100,
    conditions: seed < 30 ? 'Clear' : seed < 60 ? 'Partly Cloudy' : seed < 80 ? 'Cloudy' : 'Light Rain',
    icon: seed < 30 ? '01d' : seed < 60 ? '02d' : seed < 80 ? '03d' : '10d',
    sunrise: new Date(Date.now() - 21600000).toISOString(), // 6 hours ago
    sunset: new Date(Date.now() + 21600000).toISOString(), // 6 hours from now
  };
}

export class OpenWeatherService {
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY;
  }

  async getCurrentWeather(lat: number, lon: number): Promise<CurrentWeather> {
    // In production, make API call here:
    // const response = await fetch(`https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&appid=${this.apiKey}`);
    
    return generateMockWeather(lat, lon);
  }

  async getAirportWeather(airportCode: string): Promise<AirportWeather | null> {
    const airport = AIRPORTS[airportCode.toUpperCase()];
    if (!airport) return null;

    const weather = await this.getCurrentWeather(airport.lat, airport.lon);

    return {
      ...weather,
      airportCode: airportCode.toUpperCase(),
      airportName: airport.name,
    };
  }

  async getRouteWeather(
    waypoints: Array<{ lat: number; lon: number; time?: string }>
  ): Promise<RouteWeatherSnapshot[]> {
    const routeWeather: RouteWeatherSnapshot[] = [];

    for (let i = 0; i < waypoints.length; i++) {
      const wp = waypoints[i];
      const weather = await this.getCurrentWeather(wp.lat, wp.lon);
      
      // Calculate turbulence index based on wind and temperature
      const turbulenceIndex = Math.min(
        1,
        (weather.windSpeedKts / 50) + (Math.abs(weather.temperatureC - 15) / 40)
      );

      let alertLevel: 'none' | 'info' | 'warning' | 'danger' = 'none';
      if (turbulenceIndex > 0.7) alertLevel = 'danger';
      else if (turbulenceIndex > 0.5) alertLevel = 'warning';
      else if (turbulenceIndex > 0.3) alertLevel = 'info';

      routeWeather.push({
        segmentId: `segment-${i}`,
        lat: wp.lat,
        lon: wp.lon,
        altitudeFlightLevel: 350, // FL350 = 35,000 feet
        time: wp.time || new Date(Date.now() + i * 3600000).toISOString(),
        temperatureC: weather.temperatureC - 60, // Much colder at altitude
        windSpeedKts: weather.windSpeedKts * 2, // Stronger winds aloft
        windDirectionDeg: weather.windDirectionDeg,
        precipitationMm: weather.conditions.includes('Rain') ? Math.random() * 5 : 0,
        turbulenceIndex,
        alertLevel,
        visibility: weather.visibility,
        cloudCover: weather.cloudCover,
        weatherIcon: weather.icon,
        description: weather.conditions,
      });
    }

    return routeWeather;
  }

  async getWeatherAlerts(lat: number, lon: number): Promise<Array<{
    event: string;
    severity: string;
    start: string;
    end: string;
    description: string;
  }>> {
    // Mock weather alerts
    const seed = Math.abs(lat * 100 + lon * 10) % 100;
    
    if (seed > 80) {
      return [
        {
          event: 'Wind Advisory',
          severity: 'moderate',
          start: new Date().toISOString(),
          end: new Date(Date.now() + 86400000).toISOString(),
          description: 'Strong winds expected with gusts up to 45 mph.',
        },
      ];
    }

    return [];
  }
}


