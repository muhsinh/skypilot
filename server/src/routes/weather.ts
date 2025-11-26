import { Router } from 'express';
import { OpenWeatherService } from '../services/openweather.js';

const router = Router();
const weatherService = new OpenWeatherService();

// Get weather at coordinates
router.get('/current', async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: 'Missing lat or lon coordinates' },
      });
    }

    const weather = await weatherService.getCurrentWeather(
      parseFloat(lat as string),
      parseFloat(lon as string)
    );

    res.json({
      success: true,
      data: weather,
    });
  } catch (error) {
    console.error('Error fetching weather:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch weather data' },
    });
  }
});

// Get weather for airport
router.get('/airport/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const weather = await weatherService.getAirportWeather(code);

    if (!weather) {
      return res.status(404).json({
        success: false,
        error: { code: 'AIRPORT_NOT_FOUND', message: `Airport ${code} not found` },
      });
    }

    res.json({
      success: true,
      data: weather,
    });
  } catch (error) {
    console.error('Error fetching airport weather:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch airport weather' },
    });
  }
});

// Get weather along route
router.post('/route', async (req, res) => {
  try {
    const { waypoints } = req.body;

    if (!waypoints || !Array.isArray(waypoints) || waypoints.length < 2) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: 'Must provide at least 2 waypoints' },
      });
    }

    const routeWeather = await weatherService.getRouteWeather(waypoints);

    res.json({
      success: true,
      data: routeWeather,
    });
  } catch (error) {
    console.error('Error fetching route weather:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch route weather' },
    });
  }
});

export { router as weatherRoutes };


