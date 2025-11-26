/**
 * WebSocket handler for real-time flight position updates
 */

import { Server, Socket } from 'socket.io';
import { OpenSkyService } from '../services/opensky.js';

const opensky = new OpenSkyService();

// Update interval in milliseconds
const UPDATE_INTERVAL = 5000;

// Track connected clients and their subscriptions
interface ClientState {
  trackedFlights: Set<string>;
  viewBounds?: {
    minLat: number;
    maxLat: number;
    minLon: number;
    maxLon: number;
  };
}

const clients = new Map<string, ClientState>();

export function setupWebSocket(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);
    
    // Initialize client state
    clients.set(socket.id, {
      trackedFlights: new Set(),
    });

    // Handle client subscribing to flight updates
    socket.on('subscribe:flight', (icao24: string) => {
      const client = clients.get(socket.id);
      if (client) {
        client.trackedFlights.add(icao24);
        console.log(`Client ${socket.id} subscribed to flight ${icao24}`);
      }
    });

    // Handle client unsubscribing from flight
    socket.on('unsubscribe:flight', (icao24: string) => {
      const client = clients.get(socket.id);
      if (client) {
        client.trackedFlights.delete(icao24);
        console.log(`Client ${socket.id} unsubscribed from flight ${icao24}`);
      }
    });

    // Handle client setting view bounds (for globe view)
    socket.on('set:bounds', (bounds: {
      minLat: number;
      maxLat: number;
      minLon: number;
      maxLon: number;
    }) => {
      const client = clients.get(socket.id);
      if (client) {
        client.viewBounds = bounds;
      }
    });

    // Handle client requesting all positions
    socket.on('request:all', async () => {
      try {
        const positions = opensky.generatePositionUpdate();
        socket.emit('positions:all', {
          positions,
          timestamp: Date.now(),
        });
      } catch (error) {
        console.error('Error fetching positions:', error);
        socket.emit('error', { message: 'Failed to fetch positions' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
      clients.delete(socket.id);
    });
  });

  // Start position broadcast interval
  setInterval(() => {
    if (clients.size === 0) return;

    const positions = opensky.generatePositionUpdate();
    const timestamp = Date.now();

    // Broadcast to all connected clients
    io.emit('positions:update', {
      positions,
      timestamp,
      count: positions.length,
    });

    // Send individual updates for tracked flights
    for (const [socketId, client] of clients.entries()) {
      if (client.trackedFlights.size > 0) {
        const trackedPositions = positions.filter((p) =>
          client.trackedFlights.has(p.icao24)
        );
        
        if (trackedPositions.length > 0) {
          io.to(socketId).emit('positions:tracked', {
            positions: trackedPositions,
            timestamp,
          });
        }
      }
    }
  }, UPDATE_INTERVAL);

  console.log('WebSocket server initialized');
}

// Types for client-side
export interface PositionUpdate {
  positions: Array<{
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
    onGround: boolean;
  }>;
  timestamp: number;
  count?: number;
}


