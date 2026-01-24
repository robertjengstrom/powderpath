'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, MapPin, Mountain } from 'lucide-react';
import Header from '@/components/Header';
import LoadingSpinner from '@/components/LoadingSpinner';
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
} from '@/types';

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
}

function TripSummaryBar({ tripData }: { tripData: TripData }) {
  const isMultiDay = isMultiDayTrip(tripData.skiStartDate, tripData.skiEndDate);
  const skiDays = calculateSkiDays(tripData.skiStartDate, tripData.skiEndDate);

  return (
    <div className="bg-slate-50 rounded-xl p-4 mb-8 flex flex-wrap items-center gap-4 text-sm">
      <div className="flex items-center gap-2 text-slate-600">
        <Calendar className="w-4 h-4" />
        <span>
          {isMultiDay ? `${skiDays}-day trip` : 'Day trip'}
        </span>
      </div>
      <div className="w-px h-4 bg-slate-300 hidden sm:block" />
      <div className="flex items-center gap-2 text-slate-600">
        <Mountain className="w-4 h-4" />
        <span>
          {skiDays} ski {skiDays === 1 ? 'day' : 'days'}
        </span>
      </div>
      {tripData.resort.nearbyTown && (
        <>
          <div className="w-px h-4 bg-slate-300 hidden sm:block" />
          <div className="flex items-center gap-2 text-slate-600">
            <MapPin className="w-4 h-4" />
            <span>Near {tripData.resort.nearbyTown}</span>
          </div>
        </>
      )}
    </div>
  );
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

        // Fetch all data in parallel
        const [weatherRes, conditionsRes, routeRes, eventsRes] = await Promise.all([
          fetch(
            `/api/weather?lat=${resort.location.lat}&lng=${resort.location.lng}&baseElevation=${resort.elevation.base}&summitElevation=${resort.elevation.summit}`
          ),
          fetch(
            `/api/conditions?startLat=${startLat}&startLng=${startLng}&endLat=${destLat}&endLng=${destLng}`
          ),
          fetch(
            `/api/route?startLat=${startLat}&startLng=${startLng}&endLat=${destLat}&endLng=${destLng}`
          ),
          fetch(
            `/api/events?resort=${resortSlug}&startDate=${skiStartDate}&endDate=${skiEndDate}`
          ),
        ]);

        const weatherData = await weatherRes.json();
        const conditionsData = await conditionsRes.json();
        const routeData = await routeRes.json();
        const eventsData = await eventsRes.json();

        // Merge route data into drive conditions
        const drive: DriveConditionsType = {
          ...conditionsData.drive,
          distance: routeData.distance || conditionsData.drive.distance,
          duration: routeData.duration || conditionsData.drive.duration,
          waypoints: routeData.waypoints || conditionsData.drive.waypoints,
        };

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
        });
      } catch (err) {
        console.error('Error fetching trip data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load trip data');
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
        className="inline-flex items-center gap-2 text-gray-600 hover:text-powder-600 mb-6"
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

      {/* Trip summary bar */}
      <div className="mt-6">
        <TripSummaryBar tripData={tripData} />
      </div>

      {/* SECTION 1: Getting There */}
      <GettingThere
        departureDate={tripData.departureDate}
        departureTime={tripData.departureTime}
        drive={tripData.drive}
        travelWeather={tripData.travelWeather}
        startAddress={tripData.startAddress}
        destAddress={tripData.destAddress}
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
    <div className="min-h-screen bg-gradient-to-b from-snow-50 to-white">
      <Header />
      <main>
        <Suspense fallback={<LoadingSpinner message="Loading..." />}>
          <ResultsContent />
        </Suspense>
      </main>
    </div>
  );
}
