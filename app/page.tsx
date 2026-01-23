'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mountain, Snowflake, MapPin, Calendar, Car, ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import AddressInput from '@/components/AddressInput';
import ResortSelector from '@/components/ResortSelector';
import DatePicker from '@/components/DatePicker';
import DeparturePicker from '@/components/DeparturePicker';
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
    <div className="min-h-screen bg-gradient-to-b from-snow-50 to-white">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <Mountain className="w-16 h-16 text-powder-600" />
              <Snowflake className="w-6 h-6 text-powder-400 absolute -top-1 -right-1" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Plan Your <span className="text-powder-500">Perfect</span> Ski Trip
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Check real-time drive conditions, mountain weather, and snow reports
            before heading to Colorado&apos;s best ski resorts.
          </p>
        </div>

        {/* Trip planner form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Drive Details */}
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-powder-100 rounded-full flex items-center justify-center">
                <Car className="w-5 h-5 text-powder-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Drive Details</h2>
                <p className="text-sm text-gray-500">Where are you coming from and staying?</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Starting address */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <MapPin className="w-4 h-4 text-powder-500" />
                  Starting Address
                </label>
                <AddressInput
                  value={startAddress}
                  onChange={handleStartAddressChange}
                  placeholder="Enter your starting address"
                />
              </div>

              {/* Destination/Lodging address */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <MapPin className="w-4 h-4 text-powder-500" />
                  Destination / Lodging Address
                </label>
                <AddressInput
                  value={destinationAddress}
                  onChange={handleDestinationAddressChange}
                  placeholder="Where are you staying? (e.g., Frisco, CO)"
                />
              </div>

              {/* Departure date and time */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <Calendar className="w-4 h-4 text-powder-500" />
                  Departure
                </label>
                <DeparturePicker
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

          {/* Section 2: Ski Details */}
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-powder-100 rounded-full flex items-center justify-center">
                <Snowflake className="w-5 h-5 text-powder-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-800">Ski Details</h2>
                <p className="text-sm text-gray-500">Where and when are you skiing?</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Resort selector */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <Mountain className="w-4 h-4 text-powder-500" />
                  Ski Resort
                </label>
                <ResortSelector
                  value={selectedResort}
                  onChange={(resort) => {
                    setSelectedResort(resort);
                    setError(null);
                  }}
                />
              </div>

              {/* Ski date picker */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <Calendar className="w-4 h-4 text-powder-500" />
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
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="w-full py-4 px-6 bg-powder-500 hover:bg-powder-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 text-lg"
          >
            Plan My Trip
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        {/* Feature highlights */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-powder-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <MapPin className="w-6 h-6 text-powder-600" />
            </div>
            <h3 className="font-semibold text-slate-800 mb-1">Road Conditions</h3>
            <p className="text-sm text-gray-600">
              Real-time I-70 traffic, closures, and chain law status
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-powder-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Snowflake className="w-6 h-6 text-powder-600" />
            </div>
            <h3 className="font-semibold text-slate-800 mb-1">Snow Reports</h3>
            <p className="text-sm text-gray-600">
              Latest snowfall, base depth, and powder forecasts
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-powder-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Mountain className="w-6 h-6 text-powder-600" />
            </div>
            <h3 className="font-semibold text-slate-800 mb-1">Mountain Weather</h3>
            <p className="text-sm text-gray-600">
              Base and summit forecasts with wind chill
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
        <p>
          Data from National Weather Service, CDOT, and resort websites.
          Always verify conditions before traveling.
        </p>
      </footer>
    </div>
  );
}
