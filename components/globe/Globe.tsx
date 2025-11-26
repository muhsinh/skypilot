import { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text } from 'react-native';
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import * as THREE from 'three';
import { useFlightStore } from '../../core/flight/store';
import type { FlightPosition } from '../../core/types';

const { width, height } = Dimensions.get('window');

interface GlobeProps {
  onFlightTap?: (flight: FlightPosition) => void;
  trackedFlights?: FlightPosition[];
}

// Convert lat/lon to 3D position on sphere
function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  
  return new THREE.Vector3(x, y, z);
}

// Earth sphere component
function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Slow rotation
      meshRef.current.rotation.y += 0.0005;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshStandardMaterial
        color="#1a365d"
        roughness={0.8}
        metalness={0.2}
        emissive="#0d1b2a"
        emissiveIntensity={0.2}
      />
      {/* Wireframe overlay for grid effect */}
      <mesh>
        <sphereGeometry args={[2.01, 32, 32]} />
        <meshBasicMaterial
          color="#3b82f6"
          wireframe
          transparent
          opacity={0.1}
        />
      </mesh>
      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[2.15, 32, 32]} />
        <meshBasicMaterial
          color="#60a5fa"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>
    </mesh>
  );
}

// Flight marker component
interface FlightMarkerProps {
  flight: FlightPosition;
  isTracked: boolean;
  onTap: (flight: FlightPosition) => void;
}

function FlightMarker({ flight, isTracked, onTap }: FlightMarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const position = latLonToVector3(flight.lat, flight.lon, 2.1);
  
  // Determine color based on status
  const getColor = () => {
    if (isTracked) return '#60a5fa';
    if (flight.onGround) return '#6b7280';
    return '#ffffff';
  };

  useFrame((state) => {
    if (meshRef.current && isTracked) {
      // Pulsing effect for tracked flights
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
      meshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onTap(flight);
      }}
    >
      <coneGeometry args={[0.03, 0.08, 4]} />
      <meshBasicMaterial color={getColor()} />
      {/* Glow effect for tracked flights */}
      {isTracked && (
        <mesh>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial
            color="#60a5fa"
            transparent
            opacity={0.3}
          />
        </mesh>
      )}
    </mesh>
  );
}

// Flight markers container
interface FlightMarkersProps {
  flights: FlightPosition[];
  trackedIds: Set<string>;
  onFlightTap: (flight: FlightPosition) => void;
}

function FlightMarkers({ flights, trackedIds, onFlightTap }: FlightMarkersProps) {
  return (
    <>
      {flights.map((flight) => (
        <FlightMarker
          key={flight.icao24}
          flight={flight}
          isTracked={trackedIds.has(flight.icao24)}
          onTap={onFlightTap}
        />
      ))}
    </>
  );
}

// Camera controls
function CameraController() {
  const { camera, gl } = useThree();
  const isDragging = useRef(false);
  const previousTouch = useRef({ x: 0, y: 0 });
  const spherical = useRef(new THREE.Spherical(6, Math.PI / 2, 0));

  useEffect(() => {
    camera.position.z = 6;
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useFrame(() => {
    // Apply spherical position to camera
    camera.position.setFromSpherical(spherical.current);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

// Scene component
interface SceneProps {
  flights: FlightPosition[];
  trackedFlights: FlightPosition[];
  onFlightTap: (flight: FlightPosition) => void;
}

function Scene({ flights, trackedFlights, onFlightTap }: SceneProps) {
  const trackedIds = new Set(trackedFlights.map(f => f.icao24));

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 3, 5]} intensity={1} color="#ffffff" />
      <directionalLight position={[-5, -3, -5]} intensity={0.3} color="#60a5fa" />
      
      {/* Camera */}
      <CameraController />
      
      {/* Globe */}
      <Earth />
      
      {/* Flight markers */}
      <FlightMarkers
        flights={flights}
        trackedIds={trackedIds}
        onFlightTap={onFlightTap}
      />
      
      {/* Stars background */}
      <Stars />
    </>
  );
}

// Stars background
function Stars() {
  const starsRef = useRef<THREE.Points>(null);
  
  const starPositions = useCallback(() => {
    const positions = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 50 + Math.random() * 50;
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  }, []);

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={2000}
          array={starPositions()}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.5}
        color="#ffffff"
        transparent
        opacity={0.6}
        sizeAttenuation={true}
      />
    </points>
  );
}

export function Globe({ onFlightTap, trackedFlights = [] }: GlobeProps) {
  const allFlights = useFlightStore((s) => s.allFlights);
  const startFlightUpdates = useFlightStore((s) => s.startFlightUpdates);

  useEffect(() => {
    const cleanup = startFlightUpdates();
    return cleanup;
  }, []);

  const handleFlightTap = useCallback((flight: FlightPosition) => {
    onFlightTap?.(flight);
  }, [onFlightTap]);

  return (
    <View style={styles.container}>
      <Canvas
        style={styles.canvas}
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: true }}
      >
        <Scene
          flights={allFlights}
          trackedFlights={trackedFlights}
          onFlightTap={handleFlightTap}
        />
      </Canvas>
      
      {/* Flight count indicator */}
      <View style={styles.flightCount}>
        <Text style={styles.flightCountText}>
          {allFlights.length} flights
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  canvas: {
    flex: 1,
  },
  flightCount: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  flightCountText: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '500',
  },
});


