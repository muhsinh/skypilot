import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFlightStore } from '../../core/flight/store';
import { useChatSheet } from '../../components/chat/ChatProvider';
import { DelayCard } from '../../components/delay/DelayCard';
import { StatusPill } from '../../components/ui/StatusCard';
import {
  PlaneIcon,
  XIcon,
  MessageCircleIcon,
  CheckCircleIcon,
  CloudIcon,
  ChevronRightIcon,
} from '../../components/ui/Icons';
import type { FlightStatus, DelayPredictionResponse } from '../../core/types';

// Mock delay prediction
function getMockDelayPrediction(status: FlightStatus): DelayPredictionResponse {
  const hasDelay = status.delayMinutes && status.delayMinutes > 0;

  return {
    onTimeProbability: hasDelay ? 0.35 : 0.78,
    delayProbability: hasDelay ? 0.55 : 0.19,
    cancelProbability: hasDelay ? 0.1 : 0.03,
    expectedDelayMinutes: status.delayMinutes || 0,
    confidence: 0.82,
    riskLevel: hasDelay ? 'moderate' : 'low',
    contributingFactors: [
      {
        factor: 'Weather at destination',
        weight: hasDelay ? 0.25 : -0.1,
        description: 'Light rain expected',
      },
      {
        factor: 'Historical route performance',
        weight: 0.15,
        description: '85% on-time rate',
      },
      {
        factor: 'Airport congestion',
        weight: hasDelay ? 0.12 : -0.05,
        description: 'Moderate traffic',
      },
    ],
    recommendation: hasDelay
      ? 'Consider monitoring for updates. Your connection may be affected.'
      : 'Flight is expected to arrive on time.',
  };
}

interface TimelineEvent {
  id: string;
  label: string;
  time: string;
  status: 'completed' | 'current' | 'upcoming';
  icon: 'plane' | 'gate' | 'clock' | 'landing';
}

function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <View style={styles.timeline}>
      {events.map((event, index) => (
        <View key={event.id} style={styles.timelineItem}>
          <View style={styles.timelineLeft}>
            <View
              style={[
                styles.timelineDot,
                event.status === 'completed' && styles.timelineDotCompleted,
                event.status === 'current' && styles.timelineDotCurrent,
              ]}
            />
            {index < events.length - 1 && (
              <View
                style={[
                  styles.timelineLine,
                  event.status === 'completed' && styles.timelineLineCompleted,
                ]}
              />
            )}
          </View>
          <View style={styles.timelineContent}>
            <Text style={styles.timelineLabel}>{event.label}</Text>
            <Text style={styles.timelineTime}>{event.time}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function WeatherCard() {
  return (
    <View style={styles.weatherCard}>
      <View style={styles.weatherHeader}>
        <CloudIcon color="#60a5fa" size={20} />
        <Text style={styles.weatherTitle}>Destination Weather</Text>
      </View>
      <View style={styles.weatherContent}>
        <Text style={styles.weatherTemp}>18°C</Text>
        <Text style={styles.weatherConditions}>Partly Cloudy</Text>
        <Text style={styles.weatherDetails}>Wind: 12 kts NW • Visibility: 10km+</Text>
      </View>
    </View>
  );
}

export default function FlightDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [flightStatus, setFlightStatus] = useState<FlightStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const fetchFlightDetails = useFlightStore((s) => s.fetchFlightDetails);
  const trackFlight = useFlightStore((s) => s.trackFlight);
  const trackedFlights = useFlightStore((s) => s.trackedFlights);
  const allFlights = useFlightStore((s) => s.allFlights);
  const { openChat } = useChatSheet();

  const isTracked = trackedFlights.some((f) => f.icao24 === id);

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      fetchFlightDetails(id).then((details) => {
        setFlightStatus(details);
        setIsLoading(false);
      });
    }
  }, [id]);

  const handleTrack = () => {
    const flight = allFlights.find((f) => f.icao24 === id);
    if (flight) {
      trackFlight(flight);
    }
  };

  const handleChat = () => {
    if (flightStatus) {
      openChat({ flight: flightStatus, screen: 'flight-detail' });
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#60a5fa" />
        <Text style={styles.loadingText}>Loading flight details...</Text>
      </View>
    );
  }

  if (!flightStatus) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Flight not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const delayPrediction = getMockDelayPrediction(flightStatus);

  const statusVariant =
    flightStatus.status === 'departed' || flightStatus.status === 'landed'
      ? 'success'
      : flightStatus.status === 'delayed'
      ? 'warning'
      : flightStatus.status === 'cancelled' || flightStatus.status === 'diverted'
      ? 'danger'
      : 'info';

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  // Generate timeline events
  const timelineEvents: TimelineEvent[] = [
    {
      id: '1',
      label: 'Check-in Opens',
      time: formatTime(
        new Date(new Date(flightStatus.schedDeparture).getTime() - 86400000).toISOString()
      ),
      status: 'completed',
      icon: 'clock',
    },
    {
      id: '2',
      label: 'Boarding Starts',
      time: formatTime(
        new Date(new Date(flightStatus.schedDeparture).getTime() - 2700000).toISOString()
      ),
      status: flightStatus.status === 'boarding' ? 'current' : flightStatus.status === 'departed' ? 'completed' : 'upcoming',
      icon: 'gate',
    },
    {
      id: '3',
      label: 'Departure',
      time: formatTime(flightStatus.schedDeparture),
      status: flightStatus.status === 'departed' ? 'completed' : 'upcoming',
      icon: 'plane',
    },
    {
      id: '4',
      label: 'Arrival',
      time: formatTime(flightStatus.estArrival || flightStatus.schedArrival),
      status: flightStatus.status === 'landed' ? 'completed' : 'upcoming',
      icon: 'landing',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <XIcon color="#fff" size={24} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.flightNumber}>{flightStatus.flightNumber}</Text>
          <Text style={styles.airline}>{flightStatus.airline}</Text>
        </View>
        <TouchableOpacity style={styles.chatButton} onPress={handleChat}>
          <MessageCircleIcon color="#60a5fa" size={22} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Route Card */}
        <View style={styles.routeCard}>
          <View style={styles.routeRow}>
            <View style={styles.airport}>
              <Text style={styles.airportCode}>{flightStatus.departureAirport}</Text>
              <Text style={styles.airportCity}>{flightStatus.departureCity}</Text>
            </View>

            <View style={styles.routeMiddle}>
              <View style={styles.routeLine}>
                <View style={styles.routeDot} />
                <View style={styles.routePath} />
                <PlaneIcon color="#60a5fa" size={20} />
                <View style={styles.routePath} />
                <View style={styles.routeDot} />
              </View>
              <StatusPill
                label={
                  flightStatus.status.charAt(0).toUpperCase() +
                  flightStatus.status.slice(1)
                }
                variant={statusVariant}
              />
            </View>

            <View style={styles.airport}>
              <Text style={styles.airportCode}>{flightStatus.arrivalAirport}</Text>
              <Text style={styles.airportCity}>{flightStatus.arrivalCity}</Text>
            </View>
          </View>

          <View style={styles.timesRow}>
            <View style={styles.timeBlock}>
              <Text style={styles.timeLabel}>Depart</Text>
              <Text style={styles.timeValue}>
                {formatTime(flightStatus.schedDeparture)}
              </Text>
            </View>
            <View style={styles.timeBlock}>
              <Text style={styles.timeLabel}>Arrive</Text>
              <Text style={styles.timeValue}>
                {formatTime(flightStatus.estArrival || flightStatus.schedArrival)}
                {flightStatus.delayMinutes && flightStatus.delayMinutes > 0 && (
                  <Text style={styles.delayText}>
                    {' '}(+{flightStatus.delayMinutes}m)
                  </Text>
                )}
              </Text>
            </View>
          </View>
        </View>

        {/* Flight Details */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Aircraft</Text>
            <Text style={styles.detailValue}>
              {flightStatus.aircraftType || 'Unknown'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Registration</Text>
            <Text style={styles.detailValue}>
              {flightStatus.tailNumber || 'N/A'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Gate</Text>
            <Text style={styles.detailValue}>{flightStatus.gate || 'TBD'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Terminal</Text>
            <Text style={styles.detailValue}>
              {flightStatus.terminal || 'TBD'}
            </Text>
          </View>
        </View>

        {/* Delay Prediction */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delay Intelligence</Text>
          <DelayCard prediction={delayPrediction} />
        </View>

        {/* Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Flight Timeline</Text>
          <Timeline events={timelineEvents} />
        </View>

        {/* Weather */}
        <View style={styles.section}>
          <WeatherCard />
        </View>
      </ScrollView>

      {/* Track Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.trackButton, isTracked && styles.trackButtonTracked]}
          onPress={handleTrack}
          disabled={isTracked}
        >
          {isTracked ? (
            <>
              <CheckCircleIcon color="#22c55e" size={20} />
              <Text style={[styles.trackButtonText, styles.trackButtonTextTracked]}>
                Tracking
              </Text>
            </>
          ) : (
            <>
              <PlaneIcon color="#fff" size={20} />
              <Text style={styles.trackButtonText}>Track This Flight</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0a0a0f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#9ca3af',
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#0a0a0f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  flightNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  airline: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  chatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  routeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  airport: {
    width: 70,
    alignItems: 'center',
  },
  airportCode: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  airportCity: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  routeMiddle: {
    flex: 1,
    alignItems: 'center',
  },
  routeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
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
    marginHorizontal: 4,
  },
  timesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeBlock: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 11,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timeValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 4,
  },
  delayText: {
    color: '#f59e0b',
    fontSize: 14,
  },
  detailsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  timeline: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  timelineItem: {
    flexDirection: 'row',
  },
  timelineLeft: {
    alignItems: 'center',
    width: 24,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  timelineDotCompleted: {
    backgroundColor: '#22c55e',
    borderColor: '#22c55e',
  },
  timelineDotCurrent: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 4,
  },
  timelineLineCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.5)',
  },
  timelineContent: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 20,
  },
  timelineLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  timelineTime: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  weatherCard: {
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.2)',
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  weatherTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#60a5fa',
  },
  weatherContent: {},
  weatherTemp: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
  },
  weatherConditions: {
    fontSize: 15,
    color: '#93c5fd',
    marginTop: 4,
  },
  weatherDetails: {
    fontSize: 12,
    color: 'rgba(147, 197, 253, 0.7)',
    marginTop: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: 'rgba(10, 10, 15, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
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
  trackButtonTracked: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  trackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  trackButtonTextTracked: {
    color: '#22c55e',
  },
});


