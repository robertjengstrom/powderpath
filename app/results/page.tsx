'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Header from '@/components/Header';
import LoadingSpinner from '@/components/LoadingSpinner';
import TripSummaryHero from '@/components/TripSummaryHero';
import TripOverview from '@/components/TripOverview';
import DriveConditions from '@/components/DriveConditions';
import DriveWeatherCard from '@/components/DriveWeatherCard';
import ReturnConditions from '@/components/ReturnConditions';
import RouteMap from '@/components/RouteMap';
import WeatherCard from '@/components/WeatherCard';
import SnowConditionsCard from '@/components/SnowConditions';
import ResortStatusCard from '@/components/ResortStatus';
import TripRecommendationsCard from '@/components/TripRecommendations';
import { getResortBySlug } from '@/lib/resorts';
import { generateTripRecommendation, isMultiDayTrip } from '@/lib/utils';
import {
  Resort,
  WeatherForecast,
  SnowConditions,
  DriveConditions as DriveConditionsType,
  ResortStatus,
  TripRecommendation,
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

        // Fetch all data in parallel
        const [weatherRes, conditionsRes, routeRes] = await Promise.all([
          fetch(
            `/api/weather?lat=${resort.location.lat}&lng=${resort.location.lng}&baseElevation=${resort.elevation.base}&summitElevation=${resort.elevation.summit}`
          ),
          fetch(
            `/api/conditions?startLat=${startLat}&startLng=${startLng}&endLat=${destLat}&endLng=${destLng}`
          ),
          fetch(
            `/api/route?startLat=${startLat}&startLng=${startLng}&endLat=${destLat}&endLng=${destLng}`
          ),
        ]);

        const weatherData = await weatherRes.json();
        const conditionsData = await conditionsRes.json();
        const routeData = await routeRes.json();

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

      {/* Trip overview */}
      <div className="mt-6">
        <TripOverview
          resort={tripData.resort}
          startAddress={tripData.startAddress}
          destAddress={tripData.destAddress}
          departureDate={tripData.departureDate}
          departureTime={tripData.departureTime}
          skiStartDate={tripData.skiStartDate}
          skiEndDate={tripData.skiEndDate}
          returnWeather={tripData.returnWeather}
        />
      </div>

      {/* Main content grid */}
      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        {/* Left column - Drive conditions and map */}
        <div className="lg:col-span-2 space-y-6">
          <RouteMap
            waypoints={tripData.drive.waypoints}
            startLabel={tripData.startAddress}
            endLabel={tripData.destAddress}
          />
          <DriveConditions conditions={tripData.drive} />
          <DriveWeatherCard
            forecast={tripData.travelWeather}
            departureDate={tripData.departureDate}
            departureTime={tripData.departureTime}
          />
          {/* Return conditions for multi-day trips */}
          {isMultiDayTrip(tripData.skiStartDate, tripData.skiEndDate) && (
            <ReturnConditions
              returnDate={tripData.skiEndDate}
              returnWeather={tripData.returnWeather}
              region={tripData.resort.region}
            />
          )}
        </div>

        {/* Right column - Weather and recommendations */}
        <div className="space-y-6">
          <TripRecommendationsCard recommendations={tripData.recommendation} />
          <WeatherCard
            forecasts={tripData.skiWeather}
            title="Mountain Weather (Ski Days)"
          />
          <SnowConditionsCard conditions={tripData.snow} />
          <ResortStatusCard
            status={tripData.resortStatus}
            resort={tripData.resort}
          />
        </div>
      </div>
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
