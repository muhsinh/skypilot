import { Router } from 'express';
import { z } from 'zod';

const router = Router();

// In-memory storage for demo (replace with database in production)
const trips: Map<string, any> = new Map();

const TripSegmentSchema = z.object({
  id: z.string(),
  type: z.enum(['flight', 'train', 'hotel', 'rental', 'event']),
  startTime: z.string(),
  endTime: z.string(),
  startLocation: z.string(),
  endLocation: z.string(),
  providerName: z.string().optional(),
  bookingRef: z.string().optional(),
  metadata: z.record(z.unknown()),
});

const TripSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  segments: z.array(TripSegmentSchema).default([]),
  documents: z.array(z.any()).default([]),
  travelers: z.array(z.any()).default([]),
  notes: z.string().optional(),
});

// Get all trips for user
router.get('/', (req, res) => {
  const userId = req.headers['x-user-id'] || 'demo-user';
  const userTrips = Array.from(trips.values()).filter((t) => t.userId === userId);

  res.json({
    success: true,
    data: userTrips,
  });
});

// Get single trip
router.get('/:tripId', (req, res) => {
  const { tripId } = req.params;
  const trip = trips.get(tripId);

  if (!trip) {
    return res.status(404).json({
      success: false,
      error: { code: 'TRIP_NOT_FOUND', message: `Trip ${tripId} not found` },
    });
  }

  res.json({
    success: true,
    data: trip,
  });
});

// Create new trip
router.post('/', (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || 'demo-user';
    const parsed = TripSchema.parse(req.body);
    
    const trip = {
      ...parsed,
      id: parsed.id || `trip-${Date.now()}`,
      userId,
      status: 'upcoming',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    trips.set(trip.id, trip);

    res.status(201).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: error.errors[0].message },
      });
    }
    throw error;
  }
});

// Update trip
router.put('/:tripId', (req, res) => {
  try {
    const { tripId } = req.params;
    const existing = trips.get(tripId);

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { code: 'TRIP_NOT_FOUND', message: `Trip ${tripId} not found` },
      });
    }

    const parsed = TripSchema.partial().parse(req.body);
    const updated = {
      ...existing,
      ...parsed,
      updatedAt: new Date().toISOString(),
    };

    trips.set(tripId, updated);

    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: error.errors[0].message },
      });
    }
    throw error;
  }
});

// Delete trip
router.delete('/:tripId', (req, res) => {
  const { tripId } = req.params;
  
  if (!trips.has(tripId)) {
    return res.status(404).json({
      success: false,
      error: { code: 'TRIP_NOT_FOUND', message: `Trip ${tripId} not found` },
    });
  }

  trips.delete(tripId);

  res.json({
    success: true,
    data: { deleted: tripId },
  });
});

// Add segment to trip
router.post('/:tripId/segments', (req, res) => {
  try {
    const { tripId } = req.params;
    const trip = trips.get(tripId);

    if (!trip) {
      return res.status(404).json({
        success: false,
        error: { code: 'TRIP_NOT_FOUND', message: `Trip ${tripId} not found` },
      });
    }

    const segment = TripSegmentSchema.parse(req.body);
    trip.segments.push(segment);
    trip.updatedAt = new Date().toISOString();

    trips.set(tripId, trip);

    res.status(201).json({
      success: true,
      data: segment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: error.errors[0].message },
      });
    }
    throw error;
  }
});

export { router as tripRoutes };


