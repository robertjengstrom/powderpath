export interface TerrainBreakdown {
  green: number;  // percentage
  blue: number;   // percentage
  black: number;  // percentage
  doubleBlack: number; // percentage
  beginnerArea?: string;
  familyAmenities?: string[];
  skiSchoolUrl?: string;
}

export interface Resort {
  name: string;
  slug: string;
  location: {
    lat: number;
    lng: number;
  };
  address: string;
  elevation: {
    base: number;
    summit: number;
  };
  website: string;
  snowReportUrl: string;
  region: 'I-70 Corridor' | 'Front Range' | 'Southwest' | 'Central' | 'North';
  nearbyTown?: string;
  boundingBox?: { north: number; south: number; east: number; west: number };
  trailMapUrl?: string;
  terrain?: TerrainBreakdown;
}

export interface TripPlan {
  startAddress: string;
  startLocation: {
    lat: number;
    lng: number;
  };
  resort: Resort;
  dates: {
    start: string;
    end: string;
  };
  departureTime: string;
  departureType: 'leave' | 'arrive';
}

export interface WeatherForecast {
  date: string;
  base: {
    tempHigh: number;
    tempLow: number;
    feelsLike: number;
    windSpeed: number;
    windDirection: string;
    precipChance: number;
    condition: 'clear' | 'partly-cloudy' | 'cloudy' | 'snow' | 'heavy-snow' | 'rain' | 'mixed';
    description: string;
  };
  summit: {
    tempHigh: number;
    tempLow: number;
    feelsLike: number;
    windSpeed: number;
    windDirection: string;
    precipChance: number;
    condition: 'clear' | 'partly-cloudy' | 'cloudy' | 'snow' | 'heavy-snow' | 'rain' | 'mixed';
    description: string;
  };
  visibility: 'good' | 'limited' | 'poor';
}

export interface SnowConditions {
  snowfall24h: number;
  snowfall48h: number;
  snowfall7d: number;
  baseDepth: number;
  snowInForecast: number;
  lastUpdated: string;
  dataSource?: 'snotel' | 'mock';
  stationName?: string;
}

export interface DriveConditions {
  distance: number;
  duration: number;
  routeStatus: 'clear' | 'caution' | 'hazardous';
  chainLaw: boolean;
  incidents: Incident[];
  trafficCameras: TrafficCamera[];
  alternativeRoutes: AlternativeRoute[];
  waypoints: [number, number][];
}

export interface Incident {
  id: string;
  type: 'closure' | 'accident' | 'construction' | 'weather';
  description: string;
  location: string;
  severity: 'low' | 'medium' | 'high';
}

export interface TrafficCamera {
  id: string;
  name: string;
  location: string;
  imageUrl: string;
  lastUpdated: string;
}

export interface AlternativeRoute {
  name: string;
  distance: number;
  duration: number;
  status: 'clear' | 'caution' | 'hazardous';
}

export interface ResortStatus {
  liftsOpen: number;
  liftsTotal: number;
  runsOpen: number;
  runsTotal: number;
  terrainParks: number;
  lastUpdated: string;
}

export interface DepartureRecommendation {
  isGood: boolean;
  userTime: string;
  suggestedTime?: string;
  reason: string;
}

export interface TripRecommendation {
  overallRating: 'green' | 'yellow' | 'orange' | 'red';
  ratingLabel: string;
  ratingSummary: string;
  departureRecommendation: DepartureRecommendation;
  gearRecommendations: string[];
  warnings: string[];
  tips: string[];
  parkingSuggestion: string;
}

export interface GeocodingResult {
  displayName: string;
  lat: number;
  lng: number;
}

// Trail Map Types
export type TrailDifficulty = 'novice' | 'easy' | 'intermediate' | 'advanced' | 'expert' | 'freeride' | 'unknown';

export interface SkiRun {
  id: string;
  name: string;
  difficulty: TrailDifficulty;
  geometry: [number, number][];
  ref?: string;
}

export interface SkiLift {
  id: string;
  name: string;
  type: 'chair_lift' | 'gondola' | 'drag_lift' | 'cable_car' | 'magic_carpet' | 'other';
  geometry: [number, number][];
}

export interface TrailMapData {
  runs: SkiRun[];
  lifts: SkiLift[];
  bounds: { north: number; south: number; east: number; west: number } | null;
  source: 'osm' | 'fallback';
  trailMapUrl?: string;
}

// Local Events Types
export type EventType = 'music' | 'festival' | 'market' | 'art' | 'food' | 'sports' | 'community' | 'holiday';

export interface LocalEvent {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  time?: string;
  location: string;
  town: string;
  type: EventType;
  description: string;
  url?: string;
  recurring?: 'weekly' | 'monthly' | 'annual';
  recurringDay?: number; // 0-6 for day of week, 1-28 for day of month
}

export interface ResortTown {
  name: string;
  slug: string;
  location: { lat: number; lng: number };
  tourismUrl?: string;
  quickLinks: QuickLink[];
}

export interface QuickLink {
  label: string;
  url: string;
  icon: 'restaurant' | 'coffee' | 'grocery' | 'hotspring' | 'bar' | 'shopping';
}

// Pass and Resort Types for Mountains Feature
export type PassType = 'epic' | 'ikon' | 'independent';
export type PassTier =
  | 'Epic Pass'
  | 'Epic Local'
  | 'Epic Day'
  | 'Ikon Pass'
  | 'Ikon Base'
  | 'Ikon Session'
  | 'Independent';
export type ResortRegion = 'i70' | 'frontRange' | 'southwest' | 'central' | 'north';

export interface ExtendedResort extends Resort {
  passType: PassType;
  passTier: PassTier;
  nickname?: string;
  description: string;
  averageSnowfall: number; // inches per year
  acres: number;
  runs: number;
  lifts: number;
  vertical: number; // feet
  longestRun?: string;
  features: string[];
  bestFor: string[];
  knownFor: string;
  liftTicketUrl?: string;
  webcamUrl?: string;
  heroImage?: string;
}
