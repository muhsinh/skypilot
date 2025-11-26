import { create } from 'zustand';
import type { Trip, TripSegment, TravelDocument, TravelerProfile } from '../types';

// Mock trip data
const MOCK_TRIPS: Trip[] = [
  {
    id: 'trip-1',
    name: 'London Business Trip',
    status: 'upcoming',
    startDate: new Date(Date.now() + 86400000 * 3).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 7).toISOString(),
    segments: [
      {
        id: 'seg-1',
        type: 'flight',
        startTime: new Date(Date.now() + 86400000 * 3).toISOString(),
        endTime: new Date(Date.now() + 86400000 * 3 + 28800000).toISOString(),
        startLocation: 'JFK',
        endLocation: 'LHR',
        providerName: 'British Airways',
        bookingRef: 'BA789XYZ',
        metadata: {
          flightNumber: 'BA178',
          airline: 'British Airways',
          aircraftType: 'Airbus A380',
          seatNumber: '14A',
          cabinClass: 'business',
        },
      },
      {
        id: 'seg-2',
        type: 'hotel',
        startTime: new Date(Date.now() + 86400000 * 3 + 32400000).toISOString(),
        endTime: new Date(Date.now() + 86400000 * 7).toISOString(),
        startLocation: 'London',
        endLocation: 'London',
        providerName: 'The Savoy',
        bookingRef: 'SAV12345',
        metadata: {
          hotelName: 'The Savoy',
          roomType: 'Deluxe Suite',
          checkInTime: '15:00',
          checkOutTime: '11:00',
        },
      },
      {
        id: 'seg-3',
        type: 'flight',
        startTime: new Date(Date.now() + 86400000 * 7).toISOString(),
        endTime: new Date(Date.now() + 86400000 * 7 + 32400000).toISOString(),
        startLocation: 'LHR',
        endLocation: 'JFK',
        providerName: 'British Airways',
        bookingRef: 'BA789ABC',
        metadata: {
          flightNumber: 'BA177',
          airline: 'British Airways',
          aircraftType: 'Airbus A380',
          seatNumber: '12A',
          cabinClass: 'business',
        },
      },
    ],
    documents: [],
    travelers: [
      {
        id: 'traveler-1',
        name: 'John Doe',
        nationality: 'US',
        dateOfBirth: '1990-01-15',
      },
    ],
    notes: 'Annual strategy meeting with London office',
  },
];

interface TripStore {
  trips: Trip[];
  currentTrip: Trip | null;
  
  // Actions
  setTrips: (trips: Trip[]) => void;
  addTrip: (trip: Trip) => void;
  updateTrip: (id: string, updates: Partial<Trip>) => void;
  deleteTrip: (id: string) => void;
  setCurrentTrip: (trip: Trip | null) => void;
  
  // Segment actions
  addSegment: (tripId: string, segment: TripSegment) => void;
  updateSegment: (tripId: string, segmentId: string, updates: Partial<TripSegment>) => void;
  removeSegment: (tripId: string, segmentId: string) => void;
  
  // Document actions
  addDocument: (tripId: string, document: TravelDocument) => void;
  removeDocument: (tripId: string, documentId: string) => void;
  
  // Initialize with mock data
  initializeTrips: () => void;
}

export const useTripStore = create<TripStore>((set, get) => ({
  trips: [],
  currentTrip: null,

  setTrips: (trips) => set({ trips }),

  addTrip: (trip) => {
    set((state) => ({ trips: [...state.trips, trip] }));
  },

  updateTrip: (id, updates) => {
    set((state) => ({
      trips: state.trips.map(trip =>
        trip.id === id ? { ...trip, ...updates } : trip
      ),
    }));
  },

  deleteTrip: (id) => {
    set((state) => ({
      trips: state.trips.filter(trip => trip.id !== id),
    }));
  },

  setCurrentTrip: (trip) => set({ currentTrip: trip }),

  addSegment: (tripId, segment) => {
    set((state) => ({
      trips: state.trips.map(trip =>
        trip.id === tripId
          ? { ...trip, segments: [...trip.segments, segment] }
          : trip
      ),
    }));
  },

  updateSegment: (tripId, segmentId, updates) => {
    set((state) => ({
      trips: state.trips.map(trip =>
        trip.id === tripId
          ? {
              ...trip,
              segments: trip.segments.map(seg =>
                seg.id === segmentId ? { ...seg, ...updates } : seg
              ),
            }
          : trip
      ),
    }));
  },

  removeSegment: (tripId, segmentId) => {
    set((state) => ({
      trips: state.trips.map(trip =>
        trip.id === tripId
          ? {
              ...trip,
              segments: trip.segments.filter(seg => seg.id !== segmentId),
            }
          : trip
      ),
    }));
  },

  addDocument: (tripId, document) => {
    set((state) => ({
      trips: state.trips.map(trip =>
        trip.id === tripId
          ? { ...trip, documents: [...trip.documents, document] }
          : trip
      ),
    }));
  },

  removeDocument: (tripId, documentId) => {
    set((state) => ({
      trips: state.trips.map(trip =>
        trip.id === tripId
          ? {
              ...trip,
              documents: trip.documents.filter(doc => doc.id !== documentId),
            }
          : trip
      ),
    }));
  },

  initializeTrips: () => {
    set({ trips: MOCK_TRIPS });
  },
}));


