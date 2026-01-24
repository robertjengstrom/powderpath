'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Mountain,
  Snowflake,
  MapPin,
  Calendar,
  Car,
  ArrowRight,
  Thermometer,
  Route,
  CloudSnow,
} from 'lucide-react';
import Header from '@/components/Header';
import HeroBackground from '@/components/HeroBackground';
import ConditionsTicker from '@/components/ConditionsTicker';
import AddressInput from '@/components/AddressInput';
import QuickResortPicker from '@/components/QuickResortPicker';
import DatePicker from '@/components/DatePicker';
import FunTimePicker from '@/components/FunTimePicker';
import { Resort } from '@/types';
import { formatDate, getNextSaturday } from '@/lib/utils';

export default function Home() {
  const router = useRouter();

  // Drive section state
  const [startAddress, setStartAddress] = useState('');
  const [startLocation, setStartLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [destinationAddress, setDestinationAddress] = useState('');
  const [destinationLocation, setDestinationLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [departureDate, setDepartureDate] = useState(() => {
    const saturday = getNextSaturday();
    const friday = new Date(saturday);
    friday.setDate(friday.getDate() - 1);
    return formatDate(friday);
  });
  const [departureTime, setDepartureTime] = useState('17:00');
  const [departureType, setDepartureType] = useState<'leave' | 'arrive'>('leave');

  // Ski section state
  const [selectedResort, setSelectedResort] = useState<Resort | null>(null);
  const [skiStartDate, setSkiStartDate] = useState(() => formatDate(getNextSaturday()));
  const [skiEndDate, setSkiEndDate] = useState(() => formatDate(getNextSaturday()));

  const [error, setError] = useState<string | null>(null);

  const handleStartAddressChange = (
    address: string,
    location: { lat: number; lng: number } | null
  ) => {
    setStartAddress(address);
    setStartLocation(location);
    setError(null);
  };

  const handleDestinationAddressChange = (
    address: string,
    location: { lat: number; lng: number } | null
  ) => {
    setDestinationAddress(address);
    setDestinationLocation(location);
    setError(null);
  };

  const handleSkiDateChange = (start: string, end: string) => {
    setSkiStartDate(start);
    setSkiEndDate(end);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!startLocation) {
      setError('Please select a valid starting address from the suggestions');
      return;
    }

    if (!destinationLocation) {
      setError('Please select a valid destination/lodging address from the suggestions');
      return;
    }

    if (!selectedResort) {
      setError('Please select a ski resort');
      return;
    }

    // Build query params and navigate to results
    const params = new URLSearchParams({
      startLat: startLocation.lat.toString(),
      startLng: startLocation.lng.toString(),
      startAddress: startAddress,
      destLat: destinationLocation.lat.toString(),
      destLng: destinationLocation.lng.toString(),
      destAddress: destinationAddress,
      departureDate,
      departureTime,
      departureType,
      resort: selectedResort.slug,
      skiStartDate,
      skiEndDate,
    });

    router.push(`/results?${params.toString()}`);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background with mountains and snow */}
      <HeroBackground />

      {/* Content overlay */}
      <div className="relative z-10">
        {/* Conditions ticker */}
        <ConditionsTicker />

        <Header />

        <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">
          {/* Hero section */}
          <div className="text-center mb-8 md:mb-12">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="relative animate-float">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-mountain-600 to-cyan-500 rounded-2xl flex items-center justify-center shadow-xl">
                  <Mountain className="w-10 h-10 md:w-12 md:h-12 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <Snowflake className="w-5 h-5 text-cyan-500" />
                </div>
              </div>
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-800 mb-4 tracking-tight">
              Plan Your{' '}
              <span className="bg-gradient-to-r from-mountain-600 to-cyan-500 bg-clip-text text-transparent">
                Perfect
              </span>{' '}
              Ski Trip
            </h1>

            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Real-time conditions so you can{' '}
              <span className="font-semibold text-mountain-700">send it</span> with confidence
            </p>
          </div>

          {/* Trip planner form - glass card */}
          <form onSubmit={handleSubmit} className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-white/80 to-white/95 rounded-3xl backdrop-blur-sm" />

            <div className="relative bg-gradient-to-b from-white to-powder-50/50 rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
              {/* Section 1: Drive Details */}
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-sunset-400 to-sunset-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Car className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">The Drive</h2>
                    <p className="text-sm text-gray-500">Where are you coming from?</p>
                  </div>
                </div>

                <div className="space-y-5">
                  {/* Starting address */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                      <MapPin className="w-4 h-4 text-sunset-500" />
                      Starting Point
                    </label>
                    <AddressInput
                      value={startAddress}
                      onChange={handleStartAddressChange}
                      placeholder="Where are you starting from?"
                    />
                  </div>

                  {/* Destination/Lodging address */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                      <MapPin className="w-4 h-4 text-sunset-500" />
                      Destination / Lodging
                    </label>
                    <AddressInput
                      value={destinationAddress}
                      onChange={handleDestinationAddressChange}
                      placeholder="Where are you staying?"
                    />
                  </div>

                  {/* Departure date and time */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                      <Calendar className="w-4 h-4 text-sunset-500" />
                      When are you hitting the road?
                    </label>
                    <FunTimePicker
                      date={departureDate}
                      time={departureTime}
                      departureType={departureType}
                      onDateChange={setDepartureDate}
                      onTimeChange={setDepartureTime}
                      onDepartureTypeChange={setDepartureType}
                    />
                  </div>
                </div>
              </div>

              {/* Divider with decorative elements */}
              <div className="relative px-6 md:px-8">
                <div className="border-t-2 border-dashed border-powder-200" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4">
                  <Snowflake className="w-5 h-5 text-powder-300" />
                </div>
              </div>

              {/* Section 2: Ski Details */}
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-mountain-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Snowflake className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">The Mountain</h2>
                    <p className="text-sm text-gray-500">Where and when are you skiing?</p>
                  </div>
                </div>

                <div className="space-y-5">
                  {/* Resort selector */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                      <Mountain className="w-4 h-4 text-mountain-600" />
                      Which mountain is calling?
                    </label>
                    <QuickResortPicker
                      value={selectedResort}
                      onChange={(resort) => {
                        setSelectedResort(resort);
                        setError(null);
                      }}
                    />
                  </div>

                  {/* Ski date picker */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                      <Calendar className="w-4 h-4 text-mountain-600" />
                      Ski Date(s)
                    </label>
                    <DatePicker
                      startDate={skiStartDate}
                      endDate={skiEndDate}
                      onChange={handleSkiDateChange}
                    />
                  </div>
                </div>
              </div>

              {/* Error message */}
              {error && (
                <div className="mx-6 md:mx-8 mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 text-sm font-medium">
                  {error}
                </div>
              )}

              {/* Submit button */}
              <div className="p-6 md:p-8 pt-0">
                <button
                  type="submit"
                  className="group w-full py-5 px-6 bg-gradient-to-r from-mountain-700 via-mountain-600 to-cyan-500 hover:from-mountain-800 hover:via-mountain-700 hover:to-cyan-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 text-lg animate-cta-pulse hover:animate-none"
                >
                  Plan My Trip
                  <ArrowRight className="w-6 h-6 animate-arrow" />
                </button>
              </div>
            </div>
          </form>

          {/* Feature highlights */}
          <div className="mt-12 grid md:grid-cols-3 gap-4 md:gap-6">
            <FeatureCard
              icon={<Route className="w-7 h-7" />}
              title="Is the pass sketch?"
              description="Real-time I-70 traffic, closures, and chain law status"
              color="sunset"
            />
            <FeatureCard
              icon={<CloudSnow className="w-7 h-7" />}
              title="How deep is it?"
              description="Latest snowfall, base depth, and powder forecasts"
              color="cyan"
            />
            <FeatureCard
              icon={<Thermometer className="w-7 h-7" />}
              title="What to wear?"
              description="Base and summit forecasts with wind chill"
              color="mountain"
            />
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 max-w-4xl mx-auto px-4 py-8 pb-24 md:pb-8 text-center text-sm text-slate-500">
          <p>
            Data from National Weather Service, CDOT, and resort websites.
            <br className="md:hidden" />
            <span className="hidden md:inline"> </span>
            Always verify conditions before traveling.
          </p>
        </footer>

        {/* Mobile sticky CTA */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent z-50">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-4 px-6 bg-gradient-to-r from-mountain-700 to-cyan-500 text-white font-bold rounded-xl shadow-xl flex items-center justify-center gap-2"
          >
            Plan My Trip
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: 'sunset' | 'cyan' | 'mountain';
}

function FeatureCard({ icon, title, description, color }: FeatureCardProps) {
  const colorClasses = {
    sunset: 'from-sunset-400 to-sunset-600 group-hover:from-sunset-500 group-hover:to-sunset-700',
    cyan: 'from-cyan-400 to-cyan-600 group-hover:from-cyan-500 group-hover:to-cyan-700',
    mountain: 'from-mountain-500 to-mountain-700 group-hover:from-mountain-600 group-hover:to-mountain-800',
  };

  return (
    <div className="group bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-white/50">
      <div
        className={`w-14 h-14 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
      >
        <div className="text-white">{icon}</div>
      </div>
      <h3 className="font-bold text-slate-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}
