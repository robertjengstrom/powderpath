'use client';

import { useState, useRef, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { formatTime } from '@/lib/utils';

interface TimePickerProps {
  value: string;
  onChange: (time: string) => void;
  departureType: 'leave' | 'arrive';
  onDepartureTypeChange: (type: 'leave' | 'arrive') => void;
}

const TIMES = [
  '04:00', '04:30', '05:00', '05:30', '06:00', '06:30',
  '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
];

export default function TimePicker({
  value,
  onChange,
  departureType,
  onDepartureTypeChange,
}: TimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex bg-gray-100 rounded-lg p-1">
        <button
          type="button"
          onClick={() => onDepartureTypeChange('leave')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            departureType === 'leave'
              ? 'bg-white text-powder-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Leave at
        </button>
        <button
          type="button"
          onClick={() => onDepartureTypeChange('arrive')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            departureType === 'arrive'
              ? 'bg-white text-powder-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Arrive by
        </button>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-colors"
        >
          <span className={value ? 'text-slate-800' : 'text-gray-400'}>
            {value ? formatTime(value) : 'Select time'}
          </span>
          <Clock className="w-5 h-5 text-gray-400" />
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {TIMES.map((time) => (
              <button
                key={time}
                type="button"
                onClick={() => {
                  onChange(time);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left hover:bg-powder-50 transition-colors ${
                  value === time ? 'bg-powder-100 text-powder-600' : 'text-slate-800'
                }`}
              >
                {formatTime(time)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
