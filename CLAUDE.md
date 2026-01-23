# PowderPath

## Project Overview
A Colorado ski trip planning app that helps skiers check drive conditions, mountain weather, snow reports, and resort status before heading to the slopes.

## Tech Stack
- Next.js 14 with App Router
- TypeScript
- Tailwind CSS
- Lucide React for icons
- Vercel for deployment

## APIs & Data Sources
- National Weather Service API (free, no key required) - mountain weather forecasts
- CDOT COtrip API - road conditions, incidents, traffic cameras
- OpenRouteService or Nominatim - geocoding/routing
- Resort websites - for linking to official conditions

## Key Features
1. Starting address input with autocomplete
2. Ski resort selector (17 Colorado resorts)
3. Ski date picker (single day or range)
4. Departure time planner
5. Real-time road conditions to resort (CDOT data)
6. Traffic camera images for mountain passes
7. Mountain weather forecast (base and summit)
8. Snow conditions (recent snowfall, base depth, forecast)
9. Resort status (lifts/runs open - where available)
10. Trip recommendations and safety insights

## Colorado Ski Resorts Included
- Arapahoe Basin
- Aspen Snowmass (Snowmass, Aspen Mountain, Aspen Highlands, Buttermilk)
- Beaver Creek
- Breckenridge
- Copper Mountain
- Crested Butte
- Eldora
- Keystone
- Loveland
- Monarch Mountain
- Purgatory
- Ski Cooper
- Steamboat
- Telluride
- Vail
- Winter Park
- Wolf Creek

## Project Structure
- /app - Next.js app router pages
- /app/api - API route handlers
- /components - Reusable UI components
- /lib - API integrations, utilities, resort data
- /types - TypeScript type definitions

## Key Routes
- / - Home page with trip planner inputs
- /results - Trip conditions and recommendations
- /api/weather - NWS weather data
- /api/conditions - CDOT road conditions
- /api/route - Geocoding and routing

## Development Commands
- npm run dev - Start development server
- npm run build - Build for production
- npm run lint - Run linting

## Colorado-Specific Considerations
- I-70 corridor traffic (Eisenhower Tunnel, Vail Pass)
- US-285 to Monarch/Crested Butte
- Chain law zones and traction requirements
- Elevation changes (weather varies dramatically base to summit)
- Weekend ski traffic patterns (leave early!)
- Seasonal considerations (spring corn snow vs winter powder)

## Design Guidelines
- Ski/mountain aesthetic: snow whites, powder blues, slate grays
- Weather icons for visual scanning
- Mobile-first (skiers check on phones)
- Quick-glance trip recommendations
- Visual indicators for good/caution/bad conditions