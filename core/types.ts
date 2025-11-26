// ============================================
// FLIGHT DATA TYPES
// ============================================

export interface FlightPosition {
  icao24: string;
  callsign: string | null;
  lat: number;
  lon: number;
  altitude: number | null; // feet
  heading: number | null; // degrees
  speed: number | null; // knots
  lastUpdate: number; // unix timestamp
  airline?: string;
  flightNumber?: string;
  liveryId?: string; // for 3D model texturing
  verticalRate?: number; // feet per minute
  onGround?: boolean;
}

export type FlightStatusType = 
  | 'scheduled' 
  | 'boarding' 
  | 'departed' 
  | 'landed' 
  | 'diverted' 
  | 'delayed' 
  | 'cancelled';

export interface FlightStatus {
  flightId: string;
  airline: string;
  airlineLogo?: string;
  flightNumber: string;
  departureAirport: string;
  departureCity?: string;
  arrivalAirport: string;
  arrivalCity?: string;
  schedDeparture: string; // ISO 8601
  schedArrival: string; // ISO 8601
  estDeparture?: string;
  estArrival?: string;
  actualDeparture?: string;
  actualArrival?: string;
  status: FlightStatusType;
  delayMinutes?: number;
  aircraftType?: string;
  tailNumber?: string;
  gate?: string;
  terminal?: string;
  baggageBelt?: string;
}

// ============================================
// WEATHER DATA TYPES
// ============================================

export type AlertLevel = 'none' | 'info' | 'warning' | 'danger';

export interface RouteWeatherSnapshot {
  segmentId: string;
  lat: number;
  lon: number;
  altitudeFlightLevel?: number;
  time: string; // ISO 8601
  temperatureC: number;
  windSpeedKts: number;
  windDirectionDeg: number;
  precipitationMm: number;
  turbulenceIndex?: number; // 0-1 derived metric
  alertLevel?: AlertLevel;
  visibility?: number; // meters
  cloudCover?: number; // percentage
  weatherIcon?: string;
  description?: string;
}

export interface AirportWeather {
  airportCode: string;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windSpeedKts: number;
  windDirectionDeg: number;
  visibility: number;
  conditions: string;
  icon: string;
  sunrise: string;
  sunset: string;
}

// ============================================
// DELAY PREDICTION TYPES
// ============================================

export interface DelayPredictionRequest {
  flightStatus: FlightStatus;
  plannedRoute: Array<{
    lat: number;
    lon: number;
    etaSegment: string;
  }>;
  weatherSummary: RouteWeatherSnapshot[];
  timestamp: string;
}

export interface ContributingFactor {
  factor: string;
  weight: number; // positive = increases delay, negative = decreases
  description?: string;
}

export interface DelayPredictionResponse {
  onTimeProbability: number; // 0-1
  delayProbability: number; // 0-1
  cancelProbability: number; // 0-1
  expectedDelayMinutes: number;
  confidence: number; // 0-1
  contributingFactors: ContributingFactor[];
  riskLevel: 'low' | 'moderate' | 'high';
  recommendation?: string;
}

export interface ConnectionRisk {
  flightId: string;
  connectionFlightId: string;
  minimumConnectionTime: number; // minutes
  availableConnectionTime: number; // minutes
  riskLevel: 'safe' | 'tight' | 'high' | 'missed';
  recommendation: string;
}

// ============================================
// TRIP & TRAVEL DOCUMENT TYPES
// ============================================

export type TripSegmentType = 'flight' | 'train' | 'hotel' | 'rental' | 'event';

export interface TripSegment {
  id: string;
  type: TripSegmentType;
  startTime: string; // ISO 8601
  endTime: string;
  startLocation: string;
  endLocation: string;
  providerName?: string;
  bookingRef?: string;
  metadata: FlightSegmentMeta | HotelMeta | GenericMeta;
}

export interface FlightSegmentMeta {
  flightNumber: string;
  airline: string;
  aircraftType?: string;
  seatNumber?: string;
  cabinClass?: CabinClass;
  status?: FlightStatusType;
}

export interface HotelMeta {
  hotelName: string;
  roomType?: string;
  checkInTime?: string;
  checkOutTime?: string;
}

export interface GenericMeta {
  [key: string]: unknown;
}

export type DocumentType = 
  | 'passport' 
  | 'visa' 
  | 'boarding_pass' 
  | 'hotel_confirmation' 
  | 'insurance' 
  | 'other';

export interface TravelDocument {
  id: string;
  type: DocumentType;
  travelerId: string;
  name: string;
  issuingCountry?: string;
  documentNumber?: string;
  expiryDate?: string;
  storageUrl: string; // encrypted
  thumbnailUrl?: string;
}

export interface TravelerProfile {
  id: string;
  name: string;
  email?: string;
  nationality: string;
  dateOfBirth: string;
  knownTravelerNumber?: string;
  passportNumber?: string;
  passportExpiry?: string;
  preferredAirlines?: string[];
  preferredSeats?: SeatPreference;
}

export interface Trip {
  id: string;
  name: string;
  status: 'upcoming' | 'in_progress' | 'completed';
  startDate: string;
  endDate: string;
  segments: TripSegment[];
  documents: TravelDocument[];
  travelers: TravelerProfile[];
  notes?: string;
}

// ============================================
// SEAT MAP TYPES
// ============================================

export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';
export type SeatType = 'window' | 'middle' | 'aisle';
export type SeatPreference = 'window' | 'aisle' | 'any';

export interface Seat {
  id: string; // e.g., '12A'
  row: number;
  column: string; // A, B, C, etc.
  seatType: SeatType;
  isAvailable: boolean;
  isSelected: boolean;
  comfortScore: number; // 0-1
  noiseScore: number; // 0-1 (lower is quieter)
  legroom: 'standard' | 'extra' | 'limited';
  recline: 'full' | 'limited' | 'none';
  nearExit: boolean;
  nearLav: boolean;
  nearGalley: boolean;
  windowAlignment?: 'perfect' | 'partial' | 'none';
  price?: number; // additional cost
}

export interface SeatMap {
  aircraftType: string;
  airline: string;
  cabinClass: CabinClass;
  layout: string; // e.g., '3-3' or '2-4-2'
  rows: SeatRow[];
  exitRows: number[];
  lavatoryRows: number[];
  galleyRows: number[];
}

export interface SeatRow {
  rowNumber: number;
  seats: Seat[];
  isExitRow: boolean;
  hasBulkhead: boolean;
}

// ============================================
// FOCUS MODE TYPES
// ============================================

export type FocusSessionType = 'focus' | 'break' | 'rest' | 'stretch' | 'landing_prep';

export interface FocusSession {
  id: string;
  type: FocusSessionType;
  duration: number; // seconds
  startedAt?: string;
  completedAt?: string;
  isActive: boolean;
}

export interface FocusBlock {
  id: string;
  label: string;
  type: FocusSessionType;
  duration: number; // seconds
  scheduledFor?: string;
  completed: boolean;
}

export interface FocusTask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface FocusStats {
  todayMinutes: number;
  weekMinutes: number;
  currentStreak: number;
  longestStreak: number;
  sessionsCompleted: number;
}

export type AmbientSound = 
  | 'airplane_hum' 
  | 'rain' 
  | 'ocean' 
  | 'forest' 
  | 'cafe' 
  | 'white_noise' 
  | 'lofi';

// ============================================
// CHAT / COPILOT TYPES
// ============================================

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export interface ChatContext {
  currentFlight?: FlightStatus;
  currentTrip?: Trip;
  delayPrediction?: DelayPredictionResponse;
  weather?: RouteWeatherSnapshot[];
  userTimezone: string;
  currentScreen: string;
}

export interface QuickAction {
  id: string;
  label: string;
  prompt: string;
  icon?: string;
}

// ============================================
// API & SERVICE TYPES
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ============================================
// USER & AUTH TYPES
// ============================================

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  isPro: boolean;
  createdAt: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  timeFormat: '12h' | '24h';
  distanceUnit: 'km' | 'mi';
  temperatureUnit: 'C' | 'F';
  homeAirport?: string;
  notificationsEnabled: boolean;
  delayAlertsEnabled: boolean;
  gateChangeAlertsEnabled: boolean;
  focusTimerMinutes: number;
  breakDurationMinutes: number;
  preferredAmbientSound: AmbientSound;
}

