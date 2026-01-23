'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { GeocodingResult } from '@/types';

interface AddressInputProps {
  value: string;
  onChange: (address: string, location: { lat: number; lng: number } | null) => void;
  placeholder?: string;
}

// Format address to remove county and simplify display
function formatDisplayAddress(fullAddress: string): string {
  const parts = fullAddress.split(', ');

  // Filter out county (usually ends with "County") and country
  const filtered = parts.filter((part, index) => {
    const lower = part.toLowerCase();
    // Skip county names
    if (lower.includes(' county')) return false;
    // Skip "United States" or "USA"
    if (lower === 'united states' || lower === 'usa') return false;
    return true;
  });

  return filtered.join(', ');
}

export default function AddressInput({ value, onChange, placeholder = "Enter address" }: AddressInputProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Sync query with parent value
  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 3) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/geocode?q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();
      setSuggestions(data.results || []);
      setIsOpen(true);
    } catch (error) {
      console.error('Geocoding error:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setQuery(newValue);
    onChange(newValue, null);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      fetchSuggestions(newValue);
    }, 300);
  };

  const handleSelectSuggestion = (suggestion: GeocodingResult) => {
    const displayAddress = formatDisplayAddress(suggestion.displayName);
    setQuery(displayAddress);
    onChange(displayAddress, { lat: suggestion.lat, lng: suggestion.lng });
    setIsOpen(false);
    setSuggestions([]);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-11 pr-10 py-3 bg-white border border-gray-200 rounded-lg shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-colors"
        />
        {isLoading && (
          <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 animate-spin" />
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-[100] w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelectSuggestion(suggestion)}
              className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-powder-50 transition-colors border-b border-gray-50 last:border-b-0"
            >
              <MapPin className="w-4 h-4 text-powder-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-slate-700 line-clamp-2">
                {formatDisplayAddress(suggestion.displayName)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
