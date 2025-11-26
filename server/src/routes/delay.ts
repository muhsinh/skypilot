import { Router } from 'express';
import { DelayModelService } from '../services/delayModel.js';

const router = Router();
const delayService = new DelayModelService();

// Get delay prediction for a flight
router.post('/predict', async (req, res) => {
  try {
    const { flightStatus, plannedRoute, weatherSummary, timestamp } = req.body;

    if (!flightStatus) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: 'Missing flight status' },
      });
    }

    const prediction = await delayService.predict({
      flightStatus,
      plannedRoute: plannedRoute || [],
      weatherSummary: weatherSummary || [],
      timestamp: timestamp || new Date().toISOString(),
    });

    res.json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    console.error('Error predicting delay:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PREDICTION_ERROR', message: 'Failed to generate delay prediction' },
    });
  }
});

// Get connection risk analysis
router.post('/connection-risk', async (req, res) => {
  try {
    const { inboundFlight, outboundFlight, minimumConnectionTime } = req.body;

    if (!inboundFlight || !outboundFlight) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: 'Missing inbound or outbound flight' },
      });
    }

    const connectionRisk = await delayService.analyzeConnectionRisk({
      inboundFlight,
      outboundFlight,
      minimumConnectionTime: minimumConnectionTime || 60, // default 60 min
    });

    res.json({
      success: true,
      data: connectionRisk,
    });
  } catch (error) {
    console.error('Error analyzing connection:', error);
    res.status(500).json({
      success: false,
      error: { code: 'ANALYSIS_ERROR', message: 'Failed to analyze connection risk' },
    });
  }
});

// Get historical route reliability
router.get('/route-reliability', async (req, res) => {
  try {
    const { from, to, airline } = req.query;

    if (!from || !to) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: 'Missing from or to airport' },
      });
    }

    const reliability = await delayService.getRouteReliability(
      from as string,
      to as string,
      airline as string | undefined
    );

    res.json({
      success: true,
      data: reliability,
    });
  } catch (error) {
    console.error('Error fetching reliability:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch route reliability' },
    });
  }
});

export { router as delayRoutes };


