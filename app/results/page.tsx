'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, MapPin, Mountain, Snowflake, Car } from 'lucide-react';
import Header from '@/components/Header';
import LoadingSpinner from '@/components/LoadingSpinner';
import ResultsBackground from '@/components/ResultsBackground';
import TripSummaryHero from '@/components/TripSummaryHero';
import GettingThere from '@/components/sections/GettingThere';
import OnTheMountain from '@/components/sections/OnTheMountain';
import WhileYoureThere from '@/components/sections/WhileYoureThere';
import GettingHome from '@/components/sections/GettingHome';
import { getResortBySlug } from '@/lib/resorts';
import { getTownsForResort } from '@/lib/resortTowns';
import { generateTripRecommendation, isMultiDayTrip, calculateSkiDays } from '@/lib/utils';
import {
  Resort,
  WeatherForecast,
  SnowConditions,
  DriveConditions as DriveConditionsType,
  ResortStatus,
  TripRecommendation,
  LocalEvent,
  ResortTown,
  RouteComparison,
  RoadCondition,
} from '@/types';

// Helper to fetch with timeout on client side
async function fetchWithTimeout(url: string, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

interface TripData {
  resort: Resort;
  startAddress: string;
  destAddress: string;
  departureDate: string;
  departureTime: string;
  departureType: 'leave' | 'arrive';
  skiStartDate: string;
  skiEndDate: string;
  allWeather: WeatherForecast[];
  travelWeather: WeatherForecast | null;
  returnWeather: WeatherForecast | null;
  skiWeather: WeatherForecast[];
  snow: SnowConditions;
  drive: DriveConditionsType;
  resortStatus: ResortStatus;
  recommendation: TripRecommendation;
  localEvents: LocalEvent[];
  nearbyTowns: ResortTown[];
  routeComparison?: RouteComparison;
  roadConditions?: RoadCondition[];
}

function TripSummaryBar({ tripData, isSticky }: { tripData: TripData; isSticky: boolean }) {
  const isMultiDay = isMultiDayTrip(tripData.skiStartDate, tripData.skiEndDate);
  const skiDays = calculateSkiDays(tripData.skiStartDate, tripData.skiEndDate);

  // Get status badge config based on overallRating
  const statusConfig = {
    'green': { label: 'Send It!', bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' },
    'yellow': { label: 'Caution', bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' },
    'orange': { label: 'Sketchy', bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
    'red': { label: 'Nope', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  };
  const status = statusConfig[tripData.recommendation.overallRating] || statusConfig['yellow'];

  return (
    <div
      className={`transition-all duration-300 ${
        isSticky
          ? 'fixed top-0 left-0 right-0 z-40 frosted-glass shadow-lg border-b border-white/30'
          : 'frosted-glass rounded-xl shadow-lg border border-white/30'
      }`}
    >
      <div className={`${isSticky ? 'max-w-6xl mx-auto' : ''} p-4 flex flex-wrap items-center justify-between gap-4 text-sm`}>
        <div className="flex flex-wrap items-center gap-4">
          {/* Resort name when sticky */}
          {isSticky && (
            <>
              <div className="flex items-center gap-2 text-slate-800 font-semibold">
                <Mountain className="w-4 h-4 text-powder-500" />
                <span>{tripData.resort.name}</span>
              </div>
              <div className="w-px h-4 bg-slate-300 hidden sm:block" />
            </>
          )}
          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="w-4 h-4" />
            <span>
              {isMultiDay ? `${skiDays}-day trip` : 'Day trip'}
            </span>
          </div>
          <div className="w-px h-4 bg-slate-300 hidden sm:block" />
          <div className="flex items-center gap-2 text-slate-600">
            <Snowflake className="w-4 h-4 text-powder-500" />
            <span>{tripData.snow.snowfall24h}&quot; fresh</span>
          </div>
          <div className="w-px h-4 bg-slate-300 hidden sm:block" />
          <div className="flex items-center gap-2 text-slate-600">
            <Car className="w-4 h-4" />
            <span className={tripData.drive.routeStatus === 'clear' ? 'text-green-600' : tripData.drive.routeStatus === 'caution' ? 'text-amber-600' : 'text-red-600'}>
              {tripData.drive.routeStatus === 'clear' ? 'Roads Clear' : tripData.drive.routeStatus === 'caution' ? 'Use Caution' : 'Hazardous'}
            </span>
          </div>
        </div>
        {/* Status badge */}
        <div className={`px-3 py-1.5 rounded-full ${status.bg} ${status.text} ${status.border} border font-bold text-xs`}>
          {status.label}
        </div>
      </div>
    </div>
  );
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSticky, setIsSticky] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [routeWaypoints, setRouteWaypoints] = useState<Record<string, [number, number][]>>({});

  // Handle route selection - fetch new waypoints if needed
  const handleRouteSelect = async (routeId: string) => {
    setSelectedRouteId(routeId);

    // If we already have waypoints for this route, don't refetch
    if (routeWaypoints[routeId]) return;

    // Get the selected route to find intermediate waypoints
    const route = tripData?.routeComparison?.routes.find(r => r.id === routeId);
    if (!route || !tripData) return;

    // For the primary route, we already have waypoints from initial fetch
    if (routeId === tripData.routeComparison?.routes[0]?.id) {
      setRouteWaypoints(prev => ({ ...prev, [routeId]: tripData.drive.waypoints }));
      return;
    }

    // For alternative routes, we need to fetch new waypoints
    // Use a via point based on the route type to get different routing
    const searchParams = new URLSearchParams(window.location.search);
    const startLat = searchParams.get('startLat');
    const startLng = searchParams.get('startLng');
    const destLat = searchParams.get('destLat');
    const destLng = searchParams.get('destLng');

    if (!startLat || !startLng || !destLat || !destLng) return;

    try {
      // Determine via point based on route
      let viaPoint: { lat: number; lng: number } | null = null;

      if (routeId === 'i70-via-denver') {
        // Route via Denver - I-25 North to Denver, then I-70 West
        viaPoint = { lat: 39.7392, lng: -104.9903 }; // Denver
      } else if (routeId === 'loveland-pass') {
        // Route via Loveland Pass
        viaPoint = { lat: 39.6636, lng: -105.8786 }; // Loveland Pass
      } else if (routeId === 'frisco') {
        // Route via Hoosier Pass - US-24 West to Fairplay, then CO-9 North
        viaPoint = { lat: 39.2247, lng: -106.0017 }; // Fairplay
      } else if (routeId === 'monarch') {
        // Route via Monarch Pass - US-24 to US-285 to US-50
        viaPoint = { lat: 38.4997, lng: -106.3256 }; // Poncha Springs
      } else if (routeId === 'winter-park') {
        // Route via Berthoud Pass
        viaPoint = { lat: 39.7983, lng: -105.7775 }; // Berthoud Pass area
      } else if (routeId === 'wolf-creek') {
        // Route via Wolf Creek Pass
        viaPoint = { lat: 37.4853, lng: -106.7967 }; // Pagosa Springs
      } else if (routeId === 'i70-corridor') {
        // Direct I-70 route from Denver area
        viaPoint = { lat: 39.6011, lng: -105.8044 }; // Georgetown (on I-70)
      }

      let routeUrl = `/api/route?startLat=${startLat}&startLng=${startLng}&endLat=${destLat}&endLng=${destLng}`;

      // If we have a via point, make two route calls and combine
      if (viaPoint) {
        const [leg1Res, leg2Res] = await Promise.all([
          fetch(`/api/route?startLat=${startLat}&startLng=${startLng}&endLat=${viaPoint.lat}&endLng=${viaPoint.lng}`),
          fetch(`/api/route?startLat=${viaPoint.lat}&startLng=${viaPoint.lng}&endLat=${destLat}&endLng=${destLng}`),
        ]);

        if (leg1Res.ok && leg2Res.ok) {
          const leg1 = await leg1Res.json();
          const leg2 = await leg2Res.json();

          // Combine waypoints (remove duplicate at junction)
          const combinedWaypoints = [
            ...leg1.waypoints,
            ...leg2.waypoints.slice(1),
          ];

          setRouteWaypoints(prev => ({ ...prev, [routeId]: combinedWaypoints }));
          return;
        }
      }

      // Fallback: direct route (won't be accurate but better than nothing)
      const res = await fetch(routeUrl);
      if (res.ok) {
        const data = await res.json();
        setRouteWaypoints(prev => ({ ...prev, [routeId]: data.waypoints }));
      }
    } catch (error) {
      console.error('Error fetching alternative route:', error);
    }
  };

  // Track scroll for sticky summary bar
  useEffect(() => {
    const handleScroll = () => {
      // Make sticky after scrolling past ~350px (past hero)
      setIsSticky(window.scrollY > 350);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function fetchTripData() {
      try {
        const resortSlug = searchParams.get('resort');
        const startLat = searchParams.get('startLat');
        const startLng = searchParams.get('startLng');
        const startAddress = searchParams.get('startAddress') || '';
        const destLat = searchParams.get('destLat');
        const destLng = searchParams.get('destLng');
        const destAddress = searchParams.get('destAddress') || '';
        const departureDate = searchParams.get('departureDate') || '';
        const departureTime = searchParams.get('departureTime') || '';
        const departureType = (searchParams.get('departureType') || 'leave') as 'leave' | 'arrive';
        const skiStartDate = searchParams.get('skiStartDate') || '';
        const skiEndDate = searchParams.get('skiEndDate') || '';

        if (!resortSlug || !startLat || !startLng || !destLat || !destLng) {
          throw new Error('Missing required trip parameters');
        }

        const resort = getResortBySlug(resortSlug);
        if (!resort) {
          throw new Error('Resort not found');
        }

        // Get nearby towns for this resort
        const nearbyTowns = getTownsForResort(resortSlug);

        // Fetch all data in parallel with timeouts
        const [weatherRes, conditionsRes, routeRes, eventsRes] = await Promise.all([
          fetchWithTimeout(
            `/api/weather?lat=${resort.location.lat}&lng=${resort.location.lng}&baseElevation=${resort.elevation.base}&summitElevation=${resort.elevation.summit}`,
            15000
          ),
          fetchWithTimeout(
            `/api/conditions?startLat=${startLat}&startLng=${startLng}&endLat=${destLat}&endLng=${destLng}&resort=${resortSlug}&includeAlternatives=true`,
            15000
          ),
          fetchWithTimeout(
            `/api/route?startLat=${startLat}&startLng=${startLng}&endLat=${destLat}&endLng=${destLng}`,
            15000
          ),
          fetchWithTimeout(
            `/api/events?resort=${resortSlug}&startDate=${skiStartDate}&endDate=${skiEndDate}`,
            15000
          ),
        ]);

        const weatherData = await weatherRes.json();
        const conditionsData = await conditionsRes.json();
        const routeData = await routeRes.json();
        const eventsData = await eventsRes.json();

        // Debug logging
        console.log('[Results] Route data:', {
          hasRouteWaypoints: !!routeData.waypoints,
          routeWaypointsCount: routeData.waypoints?.length || 0,
          conditionsWaypointsCount: conditionsData.drive?.waypoints?.length || 0,
        });

        // Merge route data into drive conditions
        const drive: DriveConditionsType = {
          ...conditionsData.drive,
          distance: routeData.distance || conditionsData.drive.distance,
          duration: routeData.duration || conditionsData.drive.duration,
          waypoints: routeData.waypoints || conditionsData.drive.waypoints,
        };

        console.log('[Results] Final drive waypoints count:', drive.waypoints?.length || 0);

        const allWeather: WeatherForecast[] = weatherData.forecasts || [];
        const snow = conditionsData.snow;
        const resortStatus = conditionsData.resort;

        // Separate travel day weather from ski day weather
        const travelWeather = allWeather.find(f => f.date === departureDate) || null;

        // Filter ski day weather (only dates within ski date range)
        const skiWeather = allWeather.filter(f => {
          const forecastDate = f.date;
          return forecastDate >= skiStartDate && forecastDate <= skiEndDate;
        });

        // Get return day weather (for multi-day trips, the last ski day is typically return day)
        const returnWeather = allWeather.find(f => f.date === skiEndDate) || null;

        // Generate trip recommendation with both travel and ski weather
        const recommendation = generateTripRecommendation(
          skiWeather,
          snow,
          drive,
          travelWeather,
          {
            date: departureDate,
            time: departureTime,
            region: resort.region,
          }
        );

        // Get route comparison if available
        const routeComparison = conditionsData.routeComparison as RouteComparison | undefined;

        setTripData({
          resort,
          startAddress,
          destAddress,
          departureDate,
          departureTime,
          departureType,
          skiStartDate,
          skiEndDate,
          allWeather,
          travelWeather,
          returnWeather,
          skiWeather,
          snow,
          drive,
          resortStatus,
          recommendation,
          localEvents: eventsData.events || [],
          nearbyTowns,
          routeComparison,
          roadConditions: conditionsData.roadConditions || [],
        });

        // Auto-select recommended route if available
        if (routeComparison?.selectedRouteId) {
          setSelectedRouteId(routeComparison.selectedRouteId);
          // Note: We don't pre-populate waypoints here since drive.waypoints
          // might not match the selected route. The handleRouteSelect function
          // will fetch proper waypoints when needed.
        }
      } catch (err) {
        console.error('Error fetching trip data:', err);
        // Provide helpful error messages for common issues
        let errorMessage = 'Failed to load trip data';
        if (err instanceof Error) {
          if (err.name === 'AbortError') {
            errorMessage = 'Request timed out. Please check your connection and try again.';
          } else {
            errorMessage = err.message;
          }
        }
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    }

    fetchTripData();
  }, [searchParams]);

  if (loading) {
    return <LoadingSpinner message="Planning your ski trip..." />;
  }

  if (error || !tripData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <h2 className="text-lg font-semibold text-red-800 mb-2">
            Unable to Load Trip Data
          </h2>
          <p className="text-red-600 mb-4">{error || 'Unknown error occurred'}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-powder-600 hover:text-powder-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Trip Planner
          </Link>
        </div>
      </div>
    );
  }

  const showGettingHome = isMultiDayTrip(tripData.skiStartDate, tripData.skiEndDate);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-slate-700 hover:text-powder-600 mb-6 frosted-glass px-4 py-2 rounded-full border border-white/30 shadow-sm transition-all hover:shadow-md"
      >
        <ArrowLeft className="w-4 h-4" />
        Plan Another Trip
      </Link>

      {/* Trip summary hero */}
      <TripSummaryHero
        resort={tripData.resort}
        startDate={tripData.skiStartDate}
        endDate={tripData.skiEndDate}
        recommendation={tripData.recommendation}
      />

      {/* Trip summary bar - sticky on scroll */}
      <div className={`mt-6 ${isSticky ? 'mb-24' : 'mb-8'}`}>
        <TripSummaryBar tripData={tripData} isSticky={isSticky} />
      </div>

      {/* SECTION 1: Getting There */}
      <GettingThere
        departureDate={tripData.departureDate}
        departureTime={tripData.departureTime}
        drive={tripData.drive}
        travelWeather={tripData.travelWeather}
        startAddress={tripData.startAddress}
        destAddress={tripData.destAddress}
        routeComparison={tripData.routeComparison}
        selectedRouteId={selectedRouteId}
        onRouteSelect={handleRouteSelect}
        alternativeWaypoints={routeWaypoints}
        roadConditions={tripData.roadConditions}
      />

      {/* SECTION 2: On the Mountain */}
      <OnTheMountain
        resort={tripData.resort}
        skiStartDate={tripData.skiStartDate}
        skiEndDate={tripData.skiEndDate}
        skiWeather={tripData.skiWeather}
        snow={tripData.snow}
        resortStatus={tripData.resortStatus}
        recommendations={tripData.recommendation}
      />

      {/* SECTION 3: While You're There */}
      <WhileYoureThere
        events={tripData.localEvents}
        towns={tripData.nearbyTowns}
        primaryTownName={tripData.nearbyTowns[0]?.name || tripData.resort.nearbyTown || 'the area'}
        primaryTownSlug={tripData.nearbyTowns[0]?.slug || tripData.resort.slug}
        resortSlug={tripData.resort.slug}
        resortName={tripData.resort.name}
        tourismUrl={tripData.nearbyTowns[0]?.tourismUrl}
      />

      {/* SECTION 4: Getting Home (only for multi-day trips) */}
      {showGettingHome && (
        <GettingHome
          returnDate={tripData.skiEndDate}
          returnWeather={tripData.returnWeather}
          region={tripData.resort.region}
        />
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-snow-50 to-white relative">
      <ResultsBackground />
      <div className="relative z-10">
        <Header />
        <main>
          <Suspense fallback={<LoadingSpinner message="Loading..." />}>
            <ResultsContent />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
