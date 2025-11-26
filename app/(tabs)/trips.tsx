import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTripStore } from '../../core/trips/store';
import { PlaneIcon, ChevronRightIcon } from '../../components/ui/Icons';
import { StatusCard } from '../../components/ui/StatusCard';
import type { Trip } from '../../core/types';

function TripCard({ trip }: { trip: Trip }) {
  const router = useRouter();
  
  const mainFlight = trip.segments.find(s => s.type === 'flight');
  const statusColor = trip.segments.some(s => s.metadata?.status === 'delayed') 
    ? '#f59e0b' 
    : '#22c55e';

  return (
    <TouchableOpacity 
      style={styles.tripCard}
      onPress={() => {
        if (mainFlight) {
          router.push(`/flight/${mainFlight.id}`);
        }
      }}
    >
      <View style={styles.tripHeader}>
        <View style={styles.tripIcon}>
          <PlaneIcon color="#60a5fa" size={20} />
        </View>
        <View style={styles.tripInfo}>
          <Text style={styles.tripName}>{trip.name}</Text>
          <Text style={styles.tripRoute}>
            {mainFlight?.startLocation} → {mainFlight?.endLocation}
          </Text>
        </View>
        <ChevronRightIcon color="#6b7280" size={20} />
      </View>
      
      <View style={styles.tripMeta}>
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        <Text style={styles.tripDate}>
          {new Date(trip.segments[0]?.startTime).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
        <Text style={styles.segmentCount}>
          {trip.segments.length} segment{trip.segments.length !== 1 ? 's' : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function TripsScreen() {
  const trips = useTripStore((s) => s.trips);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Trips</Text>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add Trip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {trips.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <PlaneIcon color="#6b7280" size={48} />
            </View>
            <Text style={styles.emptyTitle}>No trips yet</Text>
            <Text style={styles.emptySubtitle}>
              Add a flight to start tracking your journey
            </Text>
            <TouchableOpacity style={styles.emptyButton}>
              <Text style={styles.emptyButtonText}>Add Your First Trip</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Upcoming</Text>
            {trips.filter(t => new Date(t.segments[0]?.startTime) > new Date()).map(trip => (
              <TripCard key={trip.id} trip={trip} />
            ))}

            <Text style={styles.sectionTitle}>Past</Text>
            {trips.filter(t => new Date(t.segments[0]?.startTime) <= new Date()).map(trip => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  addButton: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
  addButtonText: {
    color: '#60a5fa',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 12,
  },
  tripCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tripIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tripInfo: {
    flex: 1,
  },
  tripName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  tripRoute: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 2,
  },
  tripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  tripDate: {
    fontSize: 13,
    color: '#9ca3af',
    flex: 1,
  },
  segmentCount: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    maxWidth: 260,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});

