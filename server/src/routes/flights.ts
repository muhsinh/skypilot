import { Router } from 'express';
import { AviationstackService } from '../services/aviationstack.js';
import { OpenSkyService } from '../services/opensky.js';

const router = Router();
const aviationstack = new AviationstackService();
const opensky = new OpenSkyService();

// Get flight by flight number
router.get('/:flightNumber', async (req, res) => {
  try {
    const { flightNumber } = req.params;
    const flightStatus = await aviationstack.getFlightStatus(flightNumber);

    if (!flightStatus) {
      return res.status(404).json({
        success: false,
        error: { code: 'FLIGHT_NOT_FOUND', message: `Flight ${flightNumber} not found` },
      });
    }

    res.json({
      success: true,
      data: flightStatus,
    });
  } catch (error) {
    console.error('Error fetching flight:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch flight data' },
    });
  }
});

// Get flight by ICAO24 (for live tracking)
router.get('/icao/:icao24', async (req, res) => {
  try {
    const { icao24 } = req.params;
    const position = await opensky.getAircraftPosition(icao24);

    if (!position) {
      return res.status(404).json({
        success: false,
        error: { code: 'AIRCRAFT_NOT_FOUND', message: `Aircraft ${icao24} not found` },
      });
    }

    res.json({
      success: true,
      data: position,
    });
  } catch (error) {
    console.error('Error fetching aircraft:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch aircraft data' },
    });
  }
});

// Search flights by route
router.get('/search', async (req, res) => {
  try {
    const { from, to, date } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: 'Missing from or to airport' },
      });
    }

    const flights = await aviationstack.searchFlights(
      from as string,
      to as string,
      date as string | undefined
    );

    res.json({
      success: true,
      data: flights,
    });
  } catch (error) {
    console.error('Error searching flights:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SEARCH_ERROR', message: 'Failed to search flights' },
    });
  }
});

// Get all live positions (for globe view)
router.get('/live/positions', async (req, res) => {
  try {
    const positions = await opensky.getAllAircraftPositions();

    res.json({
      success: true,
      data: positions,
      count: positions.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching positions:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch live positions' },
    });
  }
});

export { router as flightRoutes };


