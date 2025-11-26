# 3D Map Architecture Strategy

## Overview
Flightyk will eventually transition from 2D MapKit views to immersive 3D experiences. This document outlines the strategy for integrating SceneKit (or RealityKit) into the existing SwiftUI architecture.

## Technology Choice
- **SceneKit**: Mature, easy to integrate with UIKit/SwiftUI, good for "globe" style visualizations.
- **RealityKit**: Newer, more performant, better for AR, but slightly steeper learning curve for pure non-AR 3D scenes initially.
- **Decision**: Start with **SceneKit** for the "Globe" view as it has built-in sphere primitives and easy camera controls suitable for a flight tracker.

## Integration Plan

### 1. `SceneKitView` Wrapper
Create a `UIViewRepresentable` wrapper for `SCNView`.

```swift
struct SceneKitView: UIViewRepresentable {
    let scene: SCNScene
    
    func makeUIView(context: Context) -> SCNView {
        let view = SCNView()
        view.scene = scene
        view.allowsCameraControl = true
        view.autoenablesDefaultLighting = true
        view.backgroundColor = .black
        return view
    }
    
    func updateUIView(_ uiView: SCNView, context: Context) {}
}
```

### 2. Single Flight View (Flight Detail)
- **Scene**: A flat plane or small sphere segment representing the terrain.
- **Model**: Load a USDZ model of the aircraft.
- **Camera**: Follow camera attached to the aircraft node.
- **Data Binding**: `FlightDetailViewModel` will publish `pitch`, `roll`, `yaw`, and `altitude` updates which the `SceneKitView` will observe and animate.

### 3. Global Sky Map
- **Scene**: A large sphere (Earth) with a texture map.
- **Traffic**: Instanced nodes (low poly tetrahedrons or simple planes) positioned via lat/long to 3D cartesian conversion.
- **Performance**: Use `SCNTransaction` for smooth movement updates. For high traffic (>1000 planes), switch to custom geometry rendering or Metal shaders.

## Feature Flagging
The `SubscriptionManager` already controls access.
- `canUseGlobal3DMap`: If true, swap `SkyMapView` (MapKit) with `Global3DView` (SceneKit).

## Future AR Mode
Using RealityKit would allow us to project the flight path onto the user's living room table. This is a "Pilot Pro" tier feature for later.
