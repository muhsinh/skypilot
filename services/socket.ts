/**
 * WebSocket Client for real-time flight position updates
 */

import { io, Socket } from 'socket.io-client';
import type { FlightPosition } from '../core/types';

const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'http://localhost:3001';

interface PositionUpdate {
  positions: FlightPosition[];
  timestamp: number;
  count?: number;
}

type PositionCallback = (update: PositionUpdate) => void;
type ErrorCallback = (error: { message: string }) => void;

class FlightSocketClient {
  private socket: Socket | null = null;
  private positionCallbacks: Set<PositionCallback> = new Set();
  private trackedCallbacks: Set<PositionCallback> = new Set();
  private errorCallbacks: Set<ErrorCallback> = new Set();
  private trackedFlights: Set<string> = new Set();
  private isConnected = false;

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.socket = io(WS_URL, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect', () => {
        console.log('WebSocket connected');
        this.isConnected = true;
        resolve();
      });

      this.socket.on('disconnect', () => {
        console.log('WebSocket disconnected');
        this.isConnected = false;
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        reject(error);
      });

      // Handle position updates
      this.socket.on('positions:update', (update: PositionUpdate) => {
        this.positionCallbacks.forEach((cb) => cb(update));
      });

      this.socket.on('positions:all', (update: PositionUpdate) => {
        this.positionCallbacks.forEach((cb) => cb(update));
      });

      this.socket.on('positions:tracked', (update: PositionUpdate) => {
        this.trackedCallbacks.forEach((cb) => cb(update));
      });

      this.socket.on('error', (error: { message: string }) => {
        this.errorCallbacks.forEach((cb) => cb(error));
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Subscribe to all position updates
  onPositionUpdate(callback: PositionCallback): () => void {
    this.positionCallbacks.add(callback);
    return () => this.positionCallbacks.delete(callback);
  }

  // Subscribe to tracked flight updates
  onTrackedUpdate(callback: PositionCallback): () => void {
    this.trackedCallbacks.add(callback);
    return () => this.trackedCallbacks.delete(callback);
  }

  // Subscribe to errors
  onError(callback: ErrorCallback): () => void {
    this.errorCallbacks.add(callback);
    return () => this.errorCallbacks.delete(callback);
  }

  // Track a specific flight
  trackFlight(icao24: string): void {
    if (!this.trackedFlights.has(icao24)) {
      this.trackedFlights.add(icao24);
      this.socket?.emit('subscribe:flight', icao24);
    }
  }

  // Untrack a flight
  untrackFlight(icao24: string): void {
    if (this.trackedFlights.has(icao24)) {
      this.trackedFlights.delete(icao24);
      this.socket?.emit('unsubscribe:flight', icao24);
    }
  }

  // Set view bounds for optimized updates
  setViewBounds(bounds: {
    minLat: number;
    maxLat: number;
    minLon: number;
    maxLon: number;
  }): void {
    this.socket?.emit('set:bounds', bounds);
  }

  // Request all positions immediately
  requestAllPositions(): void {
    this.socket?.emit('request:all');
  }

  // Check connection status
  get connected(): boolean {
    return this.isConnected;
  }

  // Get list of tracked flights
  getTrackedFlights(): string[] {
    return Array.from(this.trackedFlights);
  }
}

// Singleton instance
export const flightSocket = new FlightSocketClient();

// React hook for using the socket
import { useEffect, useState, useCallback } from 'react';

export function useFlightSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [positions, setPositions] = useState<FlightPosition[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    flightSocket.connect()
      .then(() => setIsConnected(true))
      .catch((err) => setError(err.message));

    const unsubPosition = flightSocket.onPositionUpdate((update) => {
      setPositions(update.positions);
    });

    const unsubError = flightSocket.onError((err) => {
      setError(err.message);
    });

    return () => {
      unsubPosition();
      unsubError();
    };
  }, []);

  const trackFlight = useCallback((icao24: string) => {
    flightSocket.trackFlight(icao24);
  }, []);

  const untrackFlight = useCallback((icao24: string) => {
    flightSocket.untrackFlight(icao24);
  }, []);

  const refresh = useCallback(() => {
    flightSocket.requestAllPositions();
  }, []);

  return {
    isConnected,
    positions,
    error,
    trackFlight,
    untrackFlight,
    refresh,
  };
}

