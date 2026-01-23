'use client';

import { useState, useRef, useEffect } from 'react';
import { Clock, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, formatTime } from '@/lib/utils';

interface DeparturePickerProps {
  date: string;
  time: string;
  departureType: 'leave' | 'arrive';
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
  onDepartureTypeChange: (type: 'leave' | 'arrive') => void;
}

const TIMES = [
  '04:00', '04:30', '05:00', '05:30', '06:00', '06:30',
  '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00',
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function DeparturePicker({
  date,
  time,
  departureType,
  onDateChange,
  onTimeChange,
  onDepartureTypeChange,
}: DeparturePickerProps) {
  const [isTimeOpen, setIsTimeOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = date ? new Date(date + 'T00:00:00') : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const timeRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (timeRef.current && !timeRef.current.contains(event.target as Node)) {
        setIsTimeOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(event.target as Node)) {
        setIsDateOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (d: Date) => {
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (d: Date) => {
    return new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const selectedDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    onDateChange(formatDate(selectedDate));
    setIsDateOpen(false);
  };

  const isDateDisabled = (day: number) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
  };

  const isDateSelected = (day: number) => {
    const dateStr = formatDate(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    );
    return dateStr === date;
  };

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const displayDate = () => {
    if (!date) return 'Select date';
    const d = new Date(date + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);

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

      <div className="grid grid-cols-2 gap-3">
        {/* Date picker */}
        <div className="relative" ref={dateRef}>
          <button
            type="button"
            onClick={() => {
              setIsDateOpen(!isDateOpen);
              setIsTimeOpen(false);
            }}
            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-colors"
          >
            <span className={date ? 'text-slate-800' : 'text-gray-400'}>
              {displayDate()}
            </span>
            <Calendar className="w-5 h-5 text-gray-400" />
          </button>

          {isDateOpen && (
            <div className="absolute z-50 w-72 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <span className="font-semibold text-slate-800">
                  {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </span>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-medium text-gray-500 py-1"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="p-2" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const disabled = isDateDisabled(day);
                  const selected = isDateSelected(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleDateClick(day)}
                      className={`p-2 text-sm text-center rounded-lg transition-colors ${
                        disabled
                          ? 'text-gray-300 cursor-not-allowed'
                          : selected
                          ? 'bg-powder-500 text-white'
                          : 'hover:bg-powder-100'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Time picker */}
        <div className="relative" ref={timeRef}>
          <button
            type="button"
            onClick={() => {
              setIsTimeOpen(!isTimeOpen);
              setIsDateOpen(false);
            }}
            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-colors"
          >
            <span className={time ? 'text-slate-800' : 'text-gray-400'}>
              {time ? formatTime(time) : 'Select time'}
            </span>
            <Clock className="w-5 h-5 text-gray-400" />
          </button>

          {isTimeOpen && (
            <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {TIMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    onTimeChange(t);
                    setIsTimeOpen(false);
                  }}
                  className={`w-full px-4 py-3 text-left hover:bg-powder-50 transition-colors ${
                    time === t ? 'bg-powder-100 text-powder-600' : 'text-slate-800'
                  }`}
                >
                  {formatTime(t)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
