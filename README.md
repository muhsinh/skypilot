# SkyPilot ✈️

A next-generation travel & flight companion app that combines real-time 3D global flight mapping, ML-powered delay predictions, focus/study modes, and an AI travel copilot.

## Features

### 🌍 3D Global Flight Map
- Real-time aircraft positions on an interactive 3D globe
- Touch controls for pan, zoom, and rotate
- Color-coded flight markers by status
- Tap any flight for detailed information

### ⏱️ Delay Intelligence
- ML-powered delay prediction model
- Probability bars for on-time, delayed, and cancelled
- Contributing factors analysis
- Connection risk assessment

### 🎯 Focus Mode
- Pomodoro-style timer with customizable durations
- Session blocks (focus/break/rest)
- Ambient sound player (airplane hum, rain, lofi, etc.)
- Task list integration
- Flight-aware scheduling (adjusts for landing)

### 💬 AI Copilot
- Context-aware travel assistant
- Quick actions for common questions
- Flight-specific insights
- Delay and weather updates

### 📋 Trip Management
- Unified trip timeline
- Multi-segment support (flights, hotels, events)
- Document storage
- Traveler profiles

## Tech Stack

### Mobile App (React Native / Expo)
- **Framework**: Expo SDK 54 with Expo Router
- **3D Graphics**: Three.js with @react-three/fiber
- **State Management**: Zustand
- **Animations**: React Native Reanimated
- **Real-time**: Socket.io-client

### Backend (TypeScript / Node.js)
- **Server**: Express.js
- **WebSocket**: Socket.io
- **Validation**: Zod
- **APIs**: Aviationstack, OpenSky, OpenWeather (mock implementations)

## Project Structure

```
skypilot/
├── app/                      # Expo Router screens
│   ├── (tabs)/               # Tab navigation
│   │   ├── map.tsx           # 3D Globe screen
│   │   ├── focus.tsx         # Focus mode
│   │   ├── trips.tsx         # Trip hub
│   │   └── profile.tsx       # Settings
│   └── flight/[id].tsx       # Flight detail modal
├── components/
│   ├── globe/                # 3D globe components
│   ├── delay/                # Delay prediction UI
│   ├── focus/                # Timer & ambient sounds
│   ├── chat/                 # AI copilot
│   └── ui/                   # Shared components
├── core/                     # Business logic & stores
│   ├── flight/               # Flight state
│   ├── trips/                # Trip management
│   ├── focus/                # Focus mode state
│   └── types.ts              # TypeScript interfaces
├── services/                 # API & socket clients
└── server/                   # Backend API
    └── src/
        ├── routes/           # REST endpoints
        ├── services/         # External API wrappers
        └── ws/               # WebSocket handlers
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

### Installation

1. **Clone and install dependencies**
```bash
cd skypilot
npm install
```

2. **Start the Expo development server**
```bash
npm start
```

3. **Run on iOS Simulator**
```bash
npm run ios
```

4. **Run on Android Emulator**
```bash
npm run android
```

### Backend (Optional)

The app works with mock data by default. To run the backend:

1. **Install server dependencies**
```bash
cd server
npm install
```

2. **Start the development server**
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

## Configuration

Create a `.env` file in the root directory:

```env
# API URLs (optional - uses localhost by default)
EXPO_PUBLIC_API_URL=http://localhost:3001/api
EXPO_PUBLIC_WS_URL=http://localhost:3001

# Backend API Keys (optional - uses mock data without these)
AVIATIONSTACK_API_KEY=your_key_here
OPENSKY_USERNAME=your_username
OPENSKY_PASSWORD=your_password
OPENWEATHER_API_KEY=your_key_here
```

## API Endpoints

### Flights
- `GET /api/flights/:flightNumber` - Get flight status
- `GET /api/flights/icao/:icao24` - Get aircraft position
- `GET /api/flights/live/positions` - Get all live positions

### Weather
- `GET /api/weather/current?lat=&lon=` - Current weather
- `GET /api/weather/airport/:code` - Airport weather
- `POST /api/weather/route` - Route weather

### Delay Prediction
- `POST /api/delay/predict` - Get delay prediction
- `POST /api/delay/connection-risk` - Analyze connection risk
- `GET /api/delay/route-reliability` - Historical route data

### Trips
- `GET /api/trips` - List all trips
- `POST /api/trips` - Create trip
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip

### WebSocket Events

**Client → Server:**
- `subscribe:flight` - Track specific flight
- `unsubscribe:flight` - Stop tracking flight
- `set:bounds` - Set view bounds for optimized updates
- `request:all` - Request all positions

**Server → Client:**
- `positions:update` - Periodic position updates
- `positions:tracked` - Updates for tracked flights
- `error` - Error messages

## Design System

### Colors
- **Primary**: `#3b82f6` (Blue)
- **Success**: `#22c55e` (Green)
- **Warning**: `#f59e0b` (Amber)
- **Danger**: `#ef4444` (Red)
- **Background**: `#0a0a0f` (Near black)

### Components
- `StatusCard` - Glassmorphism card with blur effect
- `StatusPill` - Compact status indicator
- `ProgressBar` - Multi-segment progress visualization
- `BottomSheet` - Draggable bottom sheet modal

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

---

Built with ❤️ for travelers everywhere


