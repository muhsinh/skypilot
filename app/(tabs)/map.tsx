import { View, StyleSheet, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Globe } from '../../components/globe/Globe';
import { FlightInfoSheet } from '../../components/globe/FlightInfoSheet';
import { useFlightStore } from '../../core/flight/store';
import { MessageCircleIcon } from '../../components/ui/Icons';
import { useChatSheet } from '../../components/chat/ChatProvider';
import type { FlightPosition } from '../../core/types';

const { width, height } = Dimensions.get('window');

export default function MapScreen() {
  const [selectedFlight, setSelectedFlight] = useState<FlightPosition | null>(null);
  const trackedFlights = useFlightStore((s) => s.trackedFlights);
  const { openChat } = useChatSheet();

  const handleFlightTap = (flight: FlightPosition) => {
    setSelectedFlight(flight);
  };

  const handleCloseSheet = () => {
    setSelectedFlight(null);
  };

  return (
    <View style={styles.container}>
      <Globe 
        onFlightTap={handleFlightTap} 
        trackedFlights={trackedFlights}
      />
      
      {/* Header Overlay */}
      <SafeAreaView style={styles.header} edges={['top']}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>SkyPilot</Text>
          <Text style={styles.subtitle}>Live Global Flight Map</Text>
        </View>
      </SafeAreaView>

      {/* Tracked Flights Pills */}
      {trackedFlights.length > 0 && (
        <View style={styles.trackedContainer}>
          {trackedFlights.slice(0, 3).map((flight) => (
            <TouchableOpacity
              key={flight.icao24}
              style={styles.trackedPill}
              onPress={() => handleFlightTap(flight)}
            >
              <View style={styles.trackedDot} />
              <Text style={styles.trackedText}>
                {flight.flightNumber || flight.callsign}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Chat FAB */}
      <TouchableOpacity 
        style={styles.chatFab}
        onPress={() => openChat()}
      >
        <MessageCircleIcon color="#fff" size={24} />
      </TouchableOpacity>

      {/* Flight Info Sheet */}
      <FlightInfoSheet 
        flight={selectedFlight} 
        onClose={handleCloseSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: 2,
  },
  trackedContainer: {
    position: 'absolute',
    top: 120,
    left: 20,
    right: 20,
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  trackedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(96, 165, 250, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.4)',
  },
  trackedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#60a5fa',
    marginRight: 8,
  },
  trackedText: {
    color: '#60a5fa',
    fontSize: 13,
    fontWeight: '600',
  },
  chatFab: {
    position: 'absolute',
    bottom: 110,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});

