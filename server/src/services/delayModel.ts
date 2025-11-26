/**
 * Delay Prediction Model Service
 * 
 * In production, this would call an ML model endpoint.
 * For now, it uses heuristics to generate predictions.
 */

interface FlightStatus {
  flightId: string;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  schedDeparture: string;
  schedArrival: string;
  estDeparture?: string;
  estArrival?: string;
  status: string;
  delayMinutes?: number;
  aircraftType?: string;
}

interface RouteWeatherSnapshot {
  turbulenceIndex?: number;
  alertLevel?: string;
  precipitationMm?: number;
}

interface DelayPredictionRequest {
  flightStatus: FlightStatus;
  plannedRoute: Array<{ lat: number; lon: number; etaSegment: string }>;
  weatherSummary: RouteWeatherSnapshot[];
  timestamp: string;
}

interface ContributingFactor {
  factor: string;
  weight: number;
  description?: string;
}

interface DelayPredictionResponse {
  onTimeProbability: number;
  delayProbability: number;
  cancelProbability: number;
  expectedDelayMinutes: number;
  confidence: number;
  riskLevel: 'low' | 'moderate' | 'high';
  contributingFactors: ContributingFactor[];
  recommendation?: string;
}

interface ConnectionRiskRequest {
  inboundFlight: FlightStatus;
  outboundFlight: FlightStatus;
  minimumConnectionTime: number;
}

interface ConnectionRisk {
  flightId: string;
  connectionFlightId: string;
  minimumConnectionTime: number;
  availableConnectionTime: number;
  riskLevel: 'safe' | 'tight' | 'high' | 'missed';
  recommendation: string;
}

// Route reliability data (historical mock)
const ROUTE_RELIABILITY: Record<string, number> = {
  'SFO-JFK': 0.82,
  'JFK-LHR': 0.78,
  'LAX-ATL': 0.85,
  'ORD-DFW': 0.75,
  'DEN-SEA': 0.88,
  'MIA-JFK': 0.72,
};

// Airline reliability ratings
const AIRLINE_RELIABILITY: Record<string, number> = {
  'Delta': 0.85,
  'United': 0.80,
  'American': 0.78,
  'Southwest': 0.82,
  'JetBlue': 0.79,
  'Alaska': 0.86,
  'British Airways': 0.81,
  'Lufthansa': 0.83,
};

export class DelayModelService {
  async predict(request: DelayPredictionRequest): Promise<DelayPredictionResponse> {
    const { flightStatus, weatherSummary } = request;

    // Calculate base probabilities from heuristics
    const factors: ContributingFactor[] = [];
    let delayScore = 0;

    // Factor 1: Current delay status
    if (flightStatus.delayMinutes && flightStatus.delayMinutes > 0) {
      const delayImpact = Math.min(0.4, flightStatus.delayMinutes / 100);
      delayScore += delayImpact;
      factors.push({
        factor: 'Current delay',
        weight: delayImpact,
        description: `Flight already delayed ${flightStatus.delayMinutes} minutes`,
      });
    }

    // Factor 2: Route historical performance
    const routeKey = `${flightStatus.departureAirport}-${flightStatus.arrivalAirport}`;
    const routeReliability = ROUTE_RELIABILITY[routeKey] || 0.80;
    const routeImpact = (1 - routeReliability) * 0.3;
    delayScore += routeImpact;
    factors.push({
      factor: 'Historical route performance',
      weight: routeImpact > 0.1 ? routeImpact : -0.1,
      description: `${Math.round(routeReliability * 100)}% on-time rate for this route`,
    });

    // Factor 3: Weather along route
    const weatherIssues = weatherSummary.filter(
      (w) => w.alertLevel === 'warning' || w.alertLevel === 'danger'
    );
    if (weatherIssues.length > 0) {
      const weatherImpact = Math.min(0.35, weatherIssues.length * 0.1);
      delayScore += weatherImpact;
      factors.push({
        factor: 'Weather conditions',
        weight: weatherImpact,
        description: `${weatherIssues.length} weather advisories along route`,
      });
    } else {
      factors.push({
        factor: 'Weather conditions',
        weight: -0.1,
        description: 'Good weather expected along route',
      });
    }

    // Factor 4: Airline reliability
    const airlineReliability = AIRLINE_RELIABILITY[flightStatus.airline] || 0.80;
    if (airlineReliability > 0.82) {
      factors.push({
        factor: 'Airline performance',
        weight: -0.05,
        description: `${flightStatus.airline} has above-average reliability`,
      });
    } else if (airlineReliability < 0.78) {
      const impact = (0.78 - airlineReliability) * 2;
      delayScore += impact;
      factors.push({
        factor: 'Airline performance',
        weight: impact,
        description: `${flightStatus.airline} has below-average reliability`,
      });
    }

    // Factor 5: Time of day (evening flights more prone to delays)
    const departureHour = new Date(flightStatus.schedDeparture).getHours();
    if (departureHour >= 18 || departureHour <= 6) {
      const timeImpact = 0.05;
      delayScore += timeImpact;
      factors.push({
        factor: 'Departure time',
        weight: timeImpact,
        description: 'Evening/night flights have slightly higher delay rates',
      });
    }

    // Calculate final probabilities
    const clampedDelayScore = Math.min(0.85, Math.max(0, delayScore));
    const onTimeProbability = 1 - clampedDelayScore;
    const cancelProbability = clampedDelayScore > 0.5 ? clampedDelayScore * 0.15 : 0.02;
    const delayProbability = clampedDelayScore - cancelProbability;

    // Determine risk level
    let riskLevel: 'low' | 'moderate' | 'high' = 'low';
    if (delayProbability > 0.5) riskLevel = 'high';
    else if (delayProbability > 0.25) riskLevel = 'moderate';

    // Calculate expected delay
    const expectedDelayMinutes = Math.round(
      (flightStatus.delayMinutes || 0) + delayProbability * 45
    );

    // Generate recommendation
    let recommendation: string;
    if (riskLevel === 'low') {
      recommendation = 'Flight is expected to depart on time. No action needed.';
    } else if (riskLevel === 'moderate') {
      recommendation = 'Some delay risk detected. Consider monitoring for updates and arriving early.';
    } else {
      recommendation = 'High delay risk. Consider backup plans and check for rebooking options.';
    }

    return {
      onTimeProbability: Math.round(onTimeProbability * 100) / 100,
      delayProbability: Math.round(delayProbability * 100) / 100,
      cancelProbability: Math.round(cancelProbability * 100) / 100,
      expectedDelayMinutes,
      confidence: 0.78 + Math.random() * 0.12, // 78-90% confidence
      riskLevel,
      contributingFactors: factors.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight)).slice(0, 4),
      recommendation,
    };
  }

  async analyzeConnectionRisk(request: ConnectionRiskRequest): Promise<ConnectionRisk> {
    const { inboundFlight, outboundFlight, minimumConnectionTime } = request;

    // Get delay prediction for inbound flight
    const inboundPrediction = await this.predict({
      flightStatus: inboundFlight,
      plannedRoute: [],
      weatherSummary: [],
      timestamp: new Date().toISOString(),
    });

    // Calculate connection time
    const inboundArrival = new Date(inboundFlight.estArrival || inboundFlight.schedArrival);
    const outboundDeparture = new Date(outboundFlight.schedDeparture);
    const availableConnectionTime = (outboundDeparture.getTime() - inboundArrival.getTime()) / 60000;

    // Calculate risk
    const adjustedConnectionTime = availableConnectionTime - inboundPrediction.expectedDelayMinutes;
    
    let riskLevel: 'safe' | 'tight' | 'high' | 'missed';
    let recommendation: string;

    if (adjustedConnectionTime < 0) {
      riskLevel = 'missed';
      recommendation = 'High probability of missing connection. Contact airline for rebooking options immediately.';
    } else if (adjustedConnectionTime < minimumConnectionTime) {
      riskLevel = 'high';
      recommendation = 'Connection at risk. Consider requesting rebooking to a later flight.';
    } else if (adjustedConnectionTime < minimumConnectionTime * 1.5) {
      riskLevel = 'tight';
      recommendation = 'Connection is tight. Request gate assistance and be prepared to hurry.';
    } else {
      riskLevel = 'safe';
      recommendation = 'Connection looks safe. Proceed as planned.';
    }

    return {
      flightId: inboundFlight.flightId,
      connectionFlightId: outboundFlight.flightId,
      minimumConnectionTime,
      availableConnectionTime: Math.round(availableConnectionTime),
      riskLevel,
      recommendation,
    };
  }

  async getRouteReliability(
    from: string,
    to: string,
    airline?: string
  ): Promise<{
    route: string;
    onTimePercentage: number;
    averageDelay: number;
    cancelRate: number;
    bestTimeToFly: string;
    worstTimeToFly: string;
  }> {
    const routeKey = `${from.toUpperCase()}-${to.toUpperCase()}`;
    const baseReliability = ROUTE_RELIABILITY[routeKey] || 0.80;
    
    // Adjust for airline if provided
    let adjustedReliability = baseReliability;
    if (airline && AIRLINE_RELIABILITY[airline]) {
      adjustedReliability = (baseReliability + AIRLINE_RELIABILITY[airline]) / 2;
    }

    return {
      route: routeKey,
      onTimePercentage: Math.round(adjustedReliability * 100),
      averageDelay: Math.round((1 - adjustedReliability) * 45),
      cancelRate: Math.round((1 - adjustedReliability) * 5),
      bestTimeToFly: '6:00 AM - 10:00 AM',
      worstTimeToFly: '5:00 PM - 9:00 PM',
    };
  }
}


