import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { BottomSheet } from '../ui/BottomSheet';
import { StatusPill, ProgressBar } from '../ui/StatusCard';
import { PlaneIcon, XIcon, CheckCircleIcon, AlertTriangleIcon } from '../ui/Icons';
import { useFlightStore } from '../../core/flight/store';
import { DelayCard } from '../delay/DelayCard';
import type { FlightPosition, FlightStatus, DelayPredictionResponse } from '../../core/types';

interface FlightInfoSheetProps {
  flight: FlightPosition | null;
  onClose: () => void;
}

// Mock delay prediction
function getMockDelayPrediction(status: FlightStatus): DelayPredictionResponse {
  const hasDelay = status.delayMinutes && status.delayMinutes > 0;
  
  return {
    onTimeProbability: hasDelay ? 0.35 : 0.78,
    delayProbability: hasDelay ? 0.55 : 0.19,
    cancelProbability: hasDelay ? 0.10 : 0.03,
    expectedDelayMinutes: status.delayMinutes || 0,
    confidence: 0.82,
    riskLevel: hasDelay ? 'moderate' : 'low',
    contributingFactors: [
      { factor: 'Weather at destination', weight: hasDelay ? 0.25 : -0.1, description: 'Light rain expected' },
      { factor: 'Historical route performance', weight: 0.15, description: '85% on-time rate' },
      { factor: 'Airport congestion', weight: hasDelay ? 0.12 : -0.05, description: 'Moderate traffic' },
    ],
    recommendation: hasDelay 
      ? 'Consider monitoring for updates. Your connection may be affected.'
      : 'Flight is expected to arrive on time.',
  };
}

function FlightHeader({ status }: { status: FlightStatus }) {
  const statusVariant = 
    status.status === 'departed' || status.status === 'landed' ? 'success' :
    status.status === 'delayed' ? 'warning' :
    status.status === 'cancelled' || status.status === 'diverted' ? 'danger' : 'info';

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  return (
    <View style={styles.header}>
      <View style={styles.airlineRow}>
        <View style={styles.airlineIcon}>
          <PlaneIcon color="#60a5fa" size={20} />
        </View>
        <View style={styles.airlineInfo}>
          <Text style={styles.flightNumber}>{status.flightNumber}</Text>
          <Text style={styles.airline}>{status.airline}</Text>
        </View>
        <StatusPill 
          label={status.status.charAt(0).toUpperCase() + status.status.slice(1)} 
          variant={statusVariant}
        />
      </View>

      <View style={styles.routeContainer}>
        <View style={styles.airport}>
          <Text style={styles.airportCode}>{status.departureAirport}</Text>
          <Text style={styles.airportCity}>{status.departureCity}</Text>
          <Text style={styles.time}>{formatTime(status.schedDeparture)}</Text>
        </View>

        <View style={styles.routeLine}>
          <View style={styles.routeDot} />
          <View style={styles.routePath} />
          <View style={styles.planeOnRoute}>
            <PlaneIcon color="#60a5fa" size={16} />
          </View>
          <View style={styles.routePath} />
          <View style={styles.routeDot} />
        </View>

        <View style={styles.airport}>
          <Text style={styles.airportCode}>{status.arrivalAirport}</Text>
          <Text style={styles.airportCity}>{status.arrivalCity}</Text>
          <Text style={styles.time}>
            {formatTime(status.estArrival || status.schedArrival)}
            {status.delayMinutes && status.delayMinutes > 0 && (
              <Text style={styles.delay}> (+{status.delayMinutes}m)</Text>
            )}
          </Text>
        </View>
      </View>
    </View>
  );
}

function FlightDetails({ status }: { status: FlightStatus }) {
  return (
    <View style={styles.detailsGrid}>
      <View style={styles.detailItem}>
        <Text style={styles.detailLabel}>Aircraft</Text>
        <Text style={styles.detailValue}>{status.aircraftType || 'Unknown'}</Text>
      </View>
      <View style={styles.detailItem}>
        <Text style={styles.detailLabel}>Registration</Text>
        <Text style={styles.detailValue}>{status.tailNumber || 'N/A'}</Text>
      </View>
      <View style={styles.detailItem}>
        <Text style={styles.detailLabel}>Gate</Text>
        <Text style={styles.detailValue}>{status.gate || 'TBD'}</Text>
      </View>
      <View style={styles.detailItem}>
        <Text style={styles.detailLabel}>Terminal</Text>
        <Text style={styles.detailValue}>{status.terminal || 'TBD'}</Text>
      </View>
    </View>
  );
}

export function FlightInfoSheet({ flight, onClose }: FlightInfoSheetProps) {
  const [flightStatus, setFlightStatus] = useState<FlightStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fetchFlightDetails = useFlightStore((s) => s.fetchFlightDetails);
  const trackFlight = useFlightStore((s) => s.trackFlight);
  const trackedFlights = useFlightStore((s) => s.trackedFlights);

  const isTracked = flight ? trackedFlights.some(f => f.icao24 === flight.icao24) : false;

  useEffect(() => {
    if (flight) {
      setIsLoading(true);
      fetchFlightDetails(flight.icao24).then((details) => {
        setFlightStatus(details);
        setIsLoading(false);
      });
    }
  }, [flight?.icao24]);

  const handleTrack = () => {
    if (flight) {
      trackFlight(flight);
    }
  };

  const delayPrediction = flightStatus ? getMockDelayPrediction(flightStatus) : null;

  return (
    <BottomSheet 
      isOpen={!!flight} 
      onClose={onClose}
      snapPoints={[0.5, 0.85]}
    >
      <View style={styles.container}>
        {/* Close button */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <XIcon color="#9ca3af" size={20} />
        </TouchableOpacity>

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#60a5fa" />
            <Text style={styles.loadingText}>Loading flight details...</Text>
          </View>
        ) : flightStatus ? (
          <>
            <FlightHeader status={flightStatus} />
            <FlightDetails status={flightStatus} />
            
            {/* Delay Prediction */}
            {delayPrediction && (
              <View style={styles.delaySection}>
                <DelayCard prediction={delayPrediction} />
              </View>
            )}

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity 
                style={[styles.trackButton, isTracked && styles.trackButtonActive]}
                onPress={handleTrack}
                disabled={isTracked}
              >
                {isTracked ? (
                  <>
                    <CheckCircleIcon color="#22c55e" size={18} />
                    <Text style={[styles.trackButtonText, styles.trackButtonTextActive]}>
                      Tracking
                    </Text>
                  </>
                ) : (
                  <>
                    <PlaneIcon color="#fff" size={18} />
                    <Text style={styles.trackButtonText}>Track Flight</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.error}>
            <AlertTriangleIcon color="#f59e0b" size={32} />
            <Text style={styles.errorText}>Could not load flight details</Text>
          </View>
        )}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#9ca3af',
    marginTop: 12,
    fontSize: 14,
  },
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#f59e0b',
    marginTop: 12,
    fontSize: 14,
  },
  header: {
    marginBottom: 20,
  },
  airlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  airlineIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  airlineInfo: {
    flex: 1,
  },
  flightNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  airline: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 2,
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  airport: {
    alignItems: 'center',
    width: 80,
  },
  airportCode: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  airportCity: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  time: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  delay: {
    color: '#f59e0b',
  },
  routeLine: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  routeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#60a5fa',
  },
  routePath: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(96, 165, 250, 0.3)',
  },
  planeOnRoute: {
    marginHorizontal: 4,
    transform: [{ rotate: '90deg' }],
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 12,
  },
  detailItem: {
    width: '50%',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  detailLabel: {
    fontSize: 11,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '500',
    marginTop: 2,
  },
  delaySection: {
    marginBottom: 20,
  },
  actions: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  trackButtonActive: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  trackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  trackButtonTextActive: {
    color: '#22c55e',
  },
});


